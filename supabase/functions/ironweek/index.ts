// Iron Week API + reminder sender. One edge function, JWT off, authenticated by a private access code.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import webpush from "npm:web-push@3.6.7";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const ORIGIN = "https://alexx-sir.github.io";
const CORS = {
  "Access-Control-Allow-Origin": ORIGIN,
  "Access-Control-Allow-Headers": "content-type, x-iw-code",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

/* ---- plan data (mirrors the app) ---- */
const R: Record<number, { s: string; how: string }> = {
  1: { s: "Mulberry bircher", how: "Cold, grab and go" },
  2: { s: "Spinach tofu scramble", how: "Microwave 60 sec with steamed broccoli" },
  3: { s: "Potato chickpea hash", how: "Microwave 90 sec" },
  4: { s: "Cashew prune bowl", how: "Blend a freezer pack, 60 sec" },
  5: { s: "Sesame almond porridge", how: "Add a splash of water, microwave" },
  6: { s: "Frittata cups", how: "Microwave 45 sec" },
  7: { s: "Prune granola", how: "Eat cold or with warm milk" },
  8: { s: "Stuffed baked potato", how: "Microwave 2 min, add cashew cream" },
  9: { s: "Sesame tofu stir-fry", how: "Microwave 2 min" },
  10: { s: "Spinach pesto pasta", how: "Microwave 2 min" },
  11: { s: "Chickpea prune tagine", how: "Microwave 2 min" },
  14: { s: "Chickpea spinach skillet", how: "Microwave 2 min" },
  16: { s: "Cashew chickpea curry", how: "Microwave 90 sec" },
  17: { s: "Chickpea veggie burger", how: "Microwave 60 sec, top with cashew cream" },
  23: { s: "Chickpea mulberry mix", how: "Grab a handful, no heating" },
  26: { s: "Ricotta potato skins", how: "Microwave 90 sec" },
  27: { s: "Mulberry chocolate bark", how: "Grab a square, no heating" },
  28: { s: "Oat flax bites", how: "Grab two, no heating" },
  30: { s: "Chocolate tofu mousse", how: "Grab a jar, no heating" },
};
const WEEKS: { b: number[]; m: number[]; s: number }[] = [
  { b: [6, 1], m: [8, 16], s: 28 },
  { b: [3, 5], m: [9, 14], s: 23 },
  { b: [2, 7], m: [10, 26], s: 27 },
  { b: [4, 1], m: [11, 17], s: 30 },
];
const LABEL: Record<string, string> = { b: "Breakfast", m: "Main", s: "Afternoon snack" };
const TONES: Record<string, { msg: (l: string, r: { s: string; how: string }) => string; again: string; delay: number }> = {
  gentle: { msg: (l, r) => `Whenever you are ready: ${l.toLowerCase()} is ${r.s}.`, again: "Your meal is still waiting. No rush, but try to fit it in.", delay: 45 },
  firm: { msg: (l, r) => `${l}. ${r.s}. ${r.how}. Eat it now.`, again: "20 minutes. Still not checked off. Eat it, then tap Done.", delay: 20 },
  hard: { msg: (l, r) => `${l}: ${r.s}. It is already made. Go eat.`, again: "10 minutes. Still not done. The meal is ready, no more waiting.", delay: 10 },
};

function planFor(date: string, planStart: string) {
  const d = Date.parse(date + "T00:00:00Z"), s = Date.parse(planStart + "T00:00:00Z");
  const days = Math.round((d - s) / 86400000);
  if (days < 0) return null;
  return { week: Math.floor(days / 7) % 4, dow: new Date(d).getUTCDay() };
}
function recipeFor(date: string, planStart: string, k: string, swaps: Record<string, number> | null) {
  const p = planFor(date, planStart);
  if (!p) return null;
  if (k === "s") return R[WEEKS[p.week].s];
  const opts = WEEKS[p.week][k as "b" | "m"];
  const sw = swaps?.[k];
  const i = sw === 0 || sw === 1 ? sw : k === "b" ? p.dow % 2 : (p.dow + 1) % 2;
  return R[opts[i]];
}
function localNow(tz: string) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const g = (t: string) => p.find((x) => x.type === t)!.value;
  return { date: `${g("year")}-${g("month")}-${g("day")}`, min: +g("hour") * 60 + +g("minute") };
}
const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/* ---- config + push ---- */
let cfg: Record<string, string> | null = null;
async function config() {
  if (cfg) return cfg;
  const { data } = await sb.from("iw_config").select("key,value");
  cfg = Object.fromEntries((data ?? []).map((r: { key: string; value: string }) => [r.key, r.value]));
  webpush.setVapidDetails("https://alexx-sir.github.io/ironweek/", cfg.vapid_public, cfg.vapid_private);
  return cfg;
}
async function sha256(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
async function sendToUser(userId: string, payload: Record<string, unknown>) {
  await config();
  const { data: subs } = await sb.from("iw_push_subs").select("*").eq("user_id", userId);
  let sent = 0; const errors: string[] = [];
  for (const s of subs ?? []) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 3600, urgency: "high" });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      errors.push(String(code ?? (e as Error).message));
      if (code === 404 || code === 410) await sb.from("iw_push_subs").delete().eq("id", s.id);
    }
  }
  return { sent, errors };
}

/* ---- reminder tick (called every minute by pg_cron) ---- */
async function tick() {
  const { data: users } = await sb.from("iw_users").select("*");
  let fired = 0;
  for (const u of users ?? []) {
    const now = localNow(u.tz);
    if (now.date < u.plan_start) continue;
    const { data: row } = await sb.from("iw_logs").select("*").eq("user_id", u.id).eq("log_date", now.date).maybeSingle();
    const tone = TONES[u.tone] ?? TONES.firm;
    const trySend = async (kind: string, body: string) => {
      const { data: ins } = await sb.from("iw_sent").upsert({ user_id: u.id, log_date: now.date, kind }, { onConflict: "user_id,log_date,kind", ignoreDuplicates: true }).select();
      if (ins && ins.length) { await sendToUser(u.id, { title: "Iron Week", body, tag: kind, url: "./" }); fired++; }
    };
    for (const k of ["b", "m", "s"]) {
      const t = u.times?.[k]; if (!t) continue;
      const diff = now.min - toMin(t);
      const logged = row?.[k];
      if (logged) continue;
      const r = recipeFor(now.date, u.plan_start, k, row?.swaps ?? null);
      if (!r) continue;
      if (diff >= 0 && diff < 10) await trySend(k, tone.msg(LABEL[k], r));
      else if (u.escalate && diff >= tone.delay && diff < tone.delay + 10) await trySend(k + "2", tone.again);
    }
    const et = u.times?.e;
    if (et && row && (row.b || row.m || row.s) && !row.energy) {
      const diff = now.min - toMin(et);
      if (diff >= 0 && diff < 10) await trySend("e", "How is your energy today? Rate it 1 to 5 in the app.");
    }
  }
  return { fired };
}

/* ---- handler ---- */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  let body: Record<string, any>;
  try { body = await req.json(); } catch { return json({ error: "Bad JSON" }, 400); }
  const c = await config();

  if (body.action === "tick") {
    if (req.headers.get("x-cron-secret") !== c.cron_secret) return json({ error: "Forbidden" }, 403);
    return json(await tick());
  }

  const code = (req.headers.get("x-iw-code") ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (code.length < 12) return json({ error: "Missing access code" }, 401);
  const { data: user } = await sb.from("iw_users").select("*").eq("token_hash", await sha256(code)).maybeSingle();
  if (!user) return json({ error: "That code was not recognized" }, 401);

  switch (body.action) {
    case "state": {
      const since = new Date(Date.now() - 150 * 86400000).toISOString().slice(0, 10);
      const [{ data: logs }, { data: checks }, { count }] = await Promise.all([
        sb.from("iw_logs").select("log_date,b,m,s,energy,swaps").eq("user_id", user.id).gte("log_date", since),
        sb.from("iw_checks").select("key,on_").eq("user_id", user.id),
        sb.from("iw_push_subs").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      ]);
      const { token_hash: _t, ...settings } = user;
      return json({ settings, logs: logs ?? [], checks: Object.fromEntries((checks ?? []).map((x: any) => [x.key, x.on_])), vapid: c.vapid_public, pushDevices: count ?? 0 });
    }
    case "log": {
      if (!DATE.test(body.date ?? "")) return json({ error: "Bad date" }, 400);
      const { data: cur } = await sb.from("iw_logs").select("*").eq("user_id", user.id).eq("log_date", body.date).maybeSingle();
      const p = body.patch ?? {};
      const next = { user_id: user.id, log_date: body.date, b: !!cur?.b, m: !!cur?.m, s: !!cur?.s, energy: cur?.energy ?? null, swaps: cur?.swaps ?? {}, updated_at: new Date().toISOString() } as any;
      for (const k of ["b", "m", "s"]) if (typeof p[k] === "boolean") next[k] = p[k];
      if (p.energy === null || (Number.isInteger(p.energy) && p.energy >= 1 && p.energy <= 5)) next.energy = p.energy;
      if (p.swaps && typeof p.swaps === "object") for (const k of ["b", "m"]) if (p.swaps[k] === 0 || p.swaps[k] === 1) next.swaps[k] = p.swaps[k];
      const { error } = await sb.from("iw_logs").upsert(next);
      return error ? json({ error: error.message }, 500) : json({ ok: true });
    }
    case "settings": {
      const u: Record<string, unknown> = {};
      if (["gentle", "firm", "hard"].includes(body.tone)) u.tone = body.tone;
      if (typeof body.escalate === "boolean") u.escalate = body.escalate;
      if (typeof body.tz === "string" && body.tz.length < 60) { try { new Intl.DateTimeFormat("en", { timeZone: body.tz }); u.tz = body.tz; } catch { /* ignore */ } }
      if (body.cue && typeof body.cue === "object") u.cue = { ...user.cue, ...Object.fromEntries(["b", "m", "s"].filter((k) => typeof body.cue[k] === "string").map((k) => [k, body.cue[k].slice(0, 80)])) };
      if (body.times && typeof body.times === "object") u.times = { ...user.times, ...Object.fromEntries(["b", "m", "s", "e"].filter((k) => HHMM.test(body.times[k] ?? "")).map((k) => [k, body.times[k]])) };
      const { error } = await sb.from("iw_users").update(u).eq("id", user.id);
      return error ? json({ error: error.message }, 500) : json({ ok: true });
    }
    case "check": {
      if (typeof body.key !== "string" || body.key.length > 120) return json({ error: "Bad key" }, 400);
      const { error } = await sb.from("iw_checks").upsert({ user_id: user.id, key: body.key, on_: !!body.on });
      return error ? json({ error: error.message }, 500) : json({ ok: true });
    }
    case "subscribe": {
      const s = body.sub;
      if (!s?.endpoint || !s?.keys?.p256dh || !s?.keys?.auth) return json({ error: "Bad subscription" }, 400);
      const { error } = await sb.from("iw_push_subs").upsert({ user_id: user.id, endpoint: s.endpoint, p256dh: s.keys.p256dh, auth: s.keys.auth }, { onConflict: "endpoint" });
      return error ? json({ error: error.message }, 500) : json({ ok: true });
    }
    case "unsubscribe": {
      await sb.from("iw_push_subs").delete().eq("user_id", user.id).eq("endpoint", body.endpoint ?? "");
      return json({ ok: true });
    }
    case "test": {
      const now = localNow(user.tz);
      const k = ["b", "m", "s"].includes(body.meal) ? body.meal : "b";
      const date = now.date < user.plan_start ? user.plan_start : now.date;
      const r = recipeFor(date, user.plan_start, k, null) ?? R[6];
      const tone = TONES[user.tone] ?? TONES.firm;
      const out = await sendToUser(user.id, { title: "Iron Week", body: tone.msg(LABEL[k], r), tag: "test", url: "./" });
      return json(out);
    }
    default:
      return json({ error: "Unknown action" }, 400);
  }
});
