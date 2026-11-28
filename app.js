'use strict';
/* Iron Week app. Talks to the ironweek edge function; works offline from a local cache and syncs when back online. */
var API = 'https://uglzydrvtiyfbntksyqe.supabase.co/functions/v1/ironweek';
var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
var VC_SAVORY = 'Squeeze lemon or add raw bell pepper on the side. Vitamin C helps your body absorb iron from plants.';
var VC_SWEET = 'Add strawberries or orange segments. Vitamin C helps your body absorb iron from plants.';
var R = {
  1: { n: 'Overnight toasted oat & mulberry bircher', s: 'Mulberry bircher', how: 'Cold, grab and go', tip: VC_SWEET, g: ['Rolled oats|Pantry', 'Dried mulberries|Pantry', 'Plant milk or yogurt|Fridge', 'Apples|Produce'], p: 'Toast the oats, soak overnight in jars, stir in mulberries.', st: 'Fridge' },
  2: { n: 'Savory spinach & tofu scramble', s: 'Spinach tofu scramble', how: 'Microwave 60 sec with steamed broccoli', tip: VC_SAVORY, g: ['Firm tofu|Fridge', 'Spinach|Produce', 'Broccoli|Produce', 'Turmeric|Pantry'], p: 'Scramble tofu with spinach and spices. Steam broccoli to go alongside.', st: 'Fridge' },
  3: { n: 'Crispy potato & chickpea breakfast hash', s: 'Potato chickpea hash', how: 'Microwave 90 sec', tip: VC_SAVORY, g: ['Potatoes|Produce', 'Canned chickpeas|Pantry', 'Onion|Produce', 'Smoked paprika|Pantry'], p: 'Roast cubed potatoes and chickpeas until crisp, portion into boxes.', st: 'Fridge' },
  4: { n: 'Creamy cashew & prune smoothie bowl', s: 'Cashew prune bowl', how: 'Blend a freezer pack, 60 sec', tip: VC_SWEET, g: ['Raw cashews|Pantry', 'Prunes|Pantry', 'Bananas|Produce', 'Plant milk|Fridge'], p: 'Build 7 freezer smoothie packs in bags or jars.', st: 'Freezer' },
  5: { n: 'Toasted sesame & almond oat porridge', s: 'Sesame almond porridge', how: 'Add a splash of water, microwave', tip: VC_SWEET, g: ['Rolled oats|Pantry', 'Sesame seeds|Pantry', 'Almonds|Pantry'], p: 'Toast sesame and almonds, mix with oats, portion into jars.', st: 'Fridge' },
  6: { n: 'Broccoli & tofu frittata cups', s: 'Frittata cups', how: 'Microwave 45 sec', tip: VC_SAVORY, g: ['Firm tofu|Fridge', 'Broccoli|Produce', 'Onion|Produce'], p: 'Bake the frittata cups in a muffin tin, cool, and bag in pairs.', st: 'Freezer' },
  7: { n: 'Warm prune-glazed oat & seed granola', s: 'Prune granola', how: 'Eat cold or with warm milk', tip: VC_SWEET, g: ['Rolled oats|Pantry', 'Prunes|Pantry', 'Pumpkin seeds|Pantry', 'Sunflower seeds|Pantry'], p: 'Bake the granola, let it cool fully, store in a jar.', st: 'Pantry jar' },
  8: { n: 'Broccoli-stuffed baked potatoes with cashew cream', s: 'Stuffed baked potato', how: 'Microwave 2 min, add cashew cream', tip: VC_SAVORY, g: ['Large potatoes|Produce', 'Broccoli|Produce', 'Raw cashews|Pantry'], p: 'Bake potatoes, stuff with broccoli, make a jar of cashew cream.', st: 'Fridge' },
  9: { n: 'Crispy sesame tofu & broccoli stir-fry', s: 'Sesame tofu stir-fry', how: 'Microwave 2 min', tip: VC_SAVORY, g: ['Firm tofu|Fridge', 'Broccoli|Produce', 'Sesame seeds|Pantry', 'Soy sauce|Pantry'], p: 'Crisp the tofu, stir-fry with broccoli, portion into boxes.', st: 'Fridge' },
  10: { n: 'Spinach & pine nut pesto pasta with roasted chickpeas', s: 'Spinach pesto pasta', how: 'Microwave 2 min', tip: VC_SAVORY, g: ['Pasta or zucchini|Pantry', 'Spinach|Produce', 'Pine nuts|Pantry', 'Canned chickpeas|Pantry', 'Broccoli|Produce', 'Lemons|Produce', 'Garlic|Produce'], p: 'Blend the pesto, roast chickpeas and broccoli, toss with pasta or zoodles.', st: 'Fridge' },
  11: { n: 'Moroccan spiced chickpea & prune tagine', s: 'Chickpea prune tagine', how: 'Microwave 2 min', tip: VC_SAVORY, g: ['Canned chickpeas|Pantry', 'Prunes|Pantry', 'Onion|Produce', 'Canned tomatoes|Pantry', 'Moroccan spice blend|Pantry'], p: 'Simmer one big pot, portion into boxes.', st: 'Freezer' },
  14: { n: 'Mediterranean chickpea & spinach skillet with roasted potato wedges', s: 'Chickpea spinach skillet', how: 'Microwave 2 min', tip: VC_SAVORY, g: ['Canned chickpeas|Pantry', 'Spinach|Produce', 'Potatoes|Produce', 'Canned tomatoes|Pantry', 'Garlic|Produce'], p: 'Cook the skillet, roast the wedges on a separate tray.', st: 'Fridge' },
  16: { n: 'Creamy spinach & cashew chickpea curry', s: 'Cashew chickpea curry', how: 'Microwave 90 sec', tip: VC_SAVORY, g: ['Canned chickpeas|Pantry', 'Spinach|Produce', 'Raw cashews|Pantry', 'Curry spices|Pantry', 'Onion|Produce', 'Garlic|Produce'], p: 'Blend the cashew sauce, simmer with chickpeas and spinach, portion.', st: 'Freezer' },
  17: { n: 'Savory oat & chickpea veggie burgers', s: 'Chickpea veggie burger', how: 'Microwave 60 sec, top with cashew cream', tip: VC_SAVORY, g: ['Rolled oats|Pantry', 'Canned chickpeas|Pantry', 'Onion|Produce', 'Raw cashews|Pantry'], p: 'Form and bake the patties, cool, freeze with paper between them.', st: 'Freezer' },
  23: { n: 'Crispy spiced chickpea & mulberry trail mix', s: 'Chickpea mulberry mix', how: 'Grab a handful, no heating', tip: 'Pair with an orange or a few strawberries. Vitamin C helps your body absorb iron from plants.', g: ['Canned chickpeas|Pantry', 'Dried mulberries|Pantry', 'Spice mix|Pantry'], p: 'Roast chickpeas until crunchy, mix with mulberries.', st: 'Room temperature' },
  26: { n: 'Tofu & spinach ricotta stuffed potato skins', s: 'Ricotta potato skins', how: 'Microwave 90 sec', tip: VC_SAVORY, g: ['Potatoes|Produce', 'Firm tofu|Fridge', 'Spinach|Produce', 'Lemons|Produce'], p: 'Bake potatoes, scoop, fill with tofu ricotta, bake again.', st: 'Fridge' },
  27: { n: 'Dark chocolate & mulberry bark', s: 'Mulberry chocolate bark', how: 'Grab a square, no heating', tip: 'Eat it with a clementine or strawberries. Vitamin C helps your body absorb iron from plants.', g: ['Dark chocolate|Pantry', 'Dried mulberries|Pantry'], p: 'Melt chocolate, spread, scatter mulberries, chill, break into pieces.', st: 'Fridge' },
  28: { n: 'No-bake oat, flax & dark chocolate energy bites', s: 'Oat flax bites', how: 'Grab two, no heating', tip: 'Eat them with a piece of fruit. Vitamin C helps your body absorb iron from plants.', g: ['Rolled oats|Pantry', 'Ground flax|Pantry', 'Dark chocolate|Pantry', 'Nut butter|Pantry'], p: 'Mix, roll into balls, chill.', st: 'Fridge' },
  30: { n: 'Silken tofu & dark chocolate mousse', s: 'Chocolate tofu mousse', how: 'Grab a jar, no heating', tip: 'Top with raspberries. Vitamin C helps your body absorb iron from plants.', g: ['Silken tofu|Fridge', 'Dark chocolate|Pantry'], p: 'Blend, portion into 4 small jars, chill.', st: 'Fridge' }
};
var WEEKS = [
  { theme: 'Creamy & comforting', b: [6, 1], m: [8, 16], s: 28 },
  { theme: 'Crispy & savory', b: [3, 5], m: [9, 14], s: 23 },
  { theme: 'Mediterranean & pesto', b: [2, 7], m: [10, 26], s: 27 },
  { theme: 'Spiced & hearty', b: [4, 1], m: [11, 17], s: 30 }
];
var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
var MEALS = [{ k: 'b', label: 'Breakfast' }, { k: 'm', label: 'Main' }, { k: 's', label: 'Afternoon snack' }];
var TONES = {
  gentle: { name: 'Gentle', desc: 'A soft nudge. Second reminder after 45 minutes.', eg: 'Whenever you are ready: breakfast is Frittata cups.' },
  firm: { name: 'Firm', desc: 'Short and direct. Second reminder after 20 minutes.', eg: 'Breakfast. Frittata cups. Microwave 45 sec. Eat it now.' },
  hard: { name: 'No excuses', desc: 'Blunt. Second reminder after 10 minutes.', eg: 'Breakfast: Frittata cups. It is already made. Go eat.' }
};

/* ---------- state ---------- */
var LS = 'iw-v2';
var S = { code: null, tab: 'today', settings: null, logs: {}, checks: {}, vapid: null, pushDevices: 0, prepMode: null, weekBack: 0, pending: [], subOn: false, status: '', error: '' };
function persist() { try { localStorage.setItem(LS, JSON.stringify({ code: S.code, tab: S.tab, settings: S.settings, logs: S.logs, checks: S.checks, vapid: S.vapid, pending: S.pending, prepMode: S.prepMode })); } catch (e) {} }
try { var raw = JSON.parse(localStorage.getItem(LS) || 'null'); if (raw) for (var k0 in raw) S[k0] = raw[k0]; } catch (e) {}
var hm = location.hash.match(/c=([A-Za-z0-9-]+)/);
if (hm) { S.code = hm[1].toUpperCase(); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} persist(); }

/* ---------- dates ---------- */
function pad(n) { return (n < 10 ? '0' : '') + n; }
function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function today() { return ymd(new Date()); }
function utc(s) { var p = s.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
function addDaysSafe(s, n) { var d = new Date(utc(s) + n * 864e5); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
function diff(a, b) { return Math.round((utc(a) - utc(b)) / 864e5); }
function dow(s) { return new Date(utc(s)).getUTCDay(); }
function pretty(s, o) { return new Date(utc(s)).toLocaleDateString('en-US', Object.assign({ timeZone: 'UTC' }, o)); }
function info(date) {
  var days = diff(date, S.settings.plan_start);
  if (days < 0) return null;
  return { week: Math.floor(days / 7) % 4, n: Math.floor(days / 7) + 1, dow: dow(date) };
}
function entry(date) { return S.logs[date] || { b: false, m: false, s: false, energy: null, swaps: {} }; }
function count(e) { return (e.b ? 1 : 0) + (e.m ? 1 : 0) + (e.s ? 1 : 0); }
function recipeId(date, k) {
  var p = info(date) || info(S.settings.plan_start);
  if (k === 's') return WEEKS[p.week].s;
  var sw = entry(date).swaps[k];
  var i = (sw === 0 || sw === 1) ? sw : (k === 'b' ? p.dow % 2 : (p.dow + 1) % 2);
  return WEEKS[p.week][k][i];
}
function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
function fmt(t) { var p = t.split(':'), h = +p[0], ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + p[1] + ' ' + ap; }
var toastT;
function toast(m) { var t = document.getElementById('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2200); }

/* ---------- server sync ---------- */
function api(action, data) {
  return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-iw-code': S.code || '' }, body: JSON.stringify(Object.assign({ action: action }, data || {})) })
    .then(function (res) { return res.json().then(function (j) { return { status: res.status, j: j }; }); });
}
var flushing = false;
function flush() {
  if (flushing || !S.pending.length || !S.code || !navigator.onLine) return Promise.resolve();
  flushing = true;
  function next() {
    if (!S.pending.length) { flushing = false; persist(); return Promise.resolve(); }
    var op = S.pending[0];
    return api(op.action, op).then(function (r) {
      if (r.status === 401) { S.code = null; S.error = 'That code was not recognized. Check it and try again.'; S.pending = []; flushing = false; persist(); render(); return; }
      S.pending.shift(); persist(); return next();
    }).catch(function () { flushing = false; });
  }
  return next();
}
function queue(op) {
  if (op.action === 'settings') S.pending = S.pending.filter(function (o) { return o.action !== 'settings'; });
  S.pending.push(op); persist(); flush();
}
function load() {
  if (!S.code) { render(); return Promise.resolve(); }
  return flush().then(function () {
    if (S.pending.length) return;
    return api('state').then(function (r) {
      if (r.status === 401) { S.code = null; S.error = 'That code was not recognized. Check it and try again.'; persist(); render(); return; }
      if (r.status !== 200) return;
      var j = r.j;
      S.settings = j.settings; S.vapid = j.vapid; S.pushDevices = j.pushDevices; S.checks = j.checks;
      S.logs = {};
      j.logs.forEach(function (l) { S.logs[l.log_date] = { b: l.b, m: l.m, s: l.s, energy: l.energy, swaps: l.swaps || {} }; });
      if (!S.prepMode) S.prepMode = dow(today()) === 6 ? 'sat' : 'fri';
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz && tz !== j.settings.tz) { S.settings.tz = tz; queue({ action: 'settings', tz: tz }); }
      persist(); render(true);
    });
  }).catch(function () { render(true); });
}
function setLog(date, patch) {
  var e = JSON.parse(JSON.stringify(entry(date)));
  for (var k in patch) { if (k === 'swaps') { for (var j in patch.swaps) e.swaps[j] = patch.swaps[j]; } else e[k] = patch[k]; }
  S.logs[date] = e;
  queue({ action: 'log', date: date, patch: patch });
}
function saveSettings() {
  var s = S.settings;
  queue({ action: 'settings', tone: s.tone, escalate: s.escalate, cue: s.cue, times: s.times, tz: s.tz });
}

/* ---------- views ---------- */
function ring(e) {
  var r = 78, C = 2 * Math.PI * r, seg = C / 3, gap = 14, cols = ['#7E2A63', '#2E6B4E', '#C99A00'], keys = ['b', 'm', 's'], o = '';
  for (var i = 0; i < 3; i++) o += '<circle class="seg" cx="98" cy="98" r="' + r + '" stroke="' + (e[keys[i]] ? cols[i] : '#E4D8E8') + '" stroke-dasharray="' + (seg - gap) + ' ' + (C - seg + gap) + '" transform="rotate(' + (i * 120) + ' 98 98)"/>';
  return '<svg viewBox="0 0 196 196" role="img" aria-label="' + count(e) + ' of 3 iron meals done">' + o + '</svg>';
}
function isIOS() { return /iPhone|iPad|iPod/.test(navigator.userAgent); }
function standalone() { return window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches); }
function installCard() {
  if (standalone() || !isIOS()) return '';
  return '<div class="card" style="background:var(--lemon);border-color:var(--lemon)"><h3>Install this app first</h3><p class="small">Tap the Share button in Safari, choose Add to Home Screen, then open Iron Week from your home screen. iPhone only sends reminders to the installed app.</p></div>';
}
function viewSignin() {
  var h = '<div class="head" style="margin-top:30px"><h1>Iron Week</h1><p class="muted">Enter the access code you were sent.</p></div>';
  h += '<div class="card"><div class="field"><label for="code">Access code</label><input type="text" id="code" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX"></div>';
  if (S.error) h += '<p class="small" style="color:#9b1c1c;font-weight:600">' + esc(S.error) + '</p>';
  h += '<button class="btn primary" data-act="signin">Open my week</button></div>';
  h += installCard();
  return h;
}
function viewToday() {
  var t = today(), st = S.settings, p = info(t), h = '';
  h += installCard();
  if (!p) {
    h += '<div class="head"><h1>Starts ' + pretty(st.plan_start, { weekday: 'long' }) + '</h1><p class="muted">' + pretty(st.plan_start, { month: 'long', day: 'numeric' }) + ', week 1: ' + WEEKS[0].theme.toLowerCase() + '.</p></div>';
    h += '<div class="card"><h3>Before then</h3><p class="small">Buy the groceries and cook the batch. Your checklists are in Prep. Reminders begin on the first day.</p><button class="btn primary" data-act="tab" data-v="prep">Open Prep</button></div>';
    h += '<div class="card"><h3>First day</h3>';
    MEALS.forEach(function (m) { var r = R[recipeId(st.plan_start, m.k)]; h += '<div class="meal"><span class="grow"><span class="name">' + esc(r.s) + '</span><br><span class="small muted">' + m.label + ', ' + fmt(st.times[m.k]) + '</span></span></div>'; });
    return h + '</div>';
  }
  var e = entry(t), n = count(e), next = null, i;
  for (i = 0; i < 3; i++) { if (!e[MEALS[i].k]) { next = MEALS[i]; break; } }
  h += '<div class="head"><h1>' + pretty(t, { weekday: 'long' }) + '</h1><p class="muted">Week ' + p.n + ', ' + WEEKS[p.week].theme.toLowerCase() + '</p></div>';
  h += '<div class="card" style="align-items:stretch"><div class="ringwrap">' + ring(e) + '<div class="ringmid"><b>' + n + ' of 3</b><span>iron meals today</span></div></div>';
  h += '<div class="legend"><span><i style="background:#7E2A63"></i>Breakfast</span><span><i style="background:#2E6B4E"></i>Main</span><span><i style="background:#C99A00"></i>Snack</span></div></div>';
  if (next) {
    var rid = recipeId(t, next.k), r = R[rid];
    h += '<div class="card"><div class="row between"><span class="chip">Up next: ' + next.label.toLowerCase() + ' at ' + fmt(st.times[next.k]) + '</span><span class="small muted">#' + rid + '</span></div>';
    h += '<h2>' + esc(r.n) + '</h2><p class="small muted">' + esc(r.how) + '</p>';
    h += '<p class="small"><b>Your cue:</b> ' + esc(st.cue[next.k]) + '.</p><div class="tip">' + esc(r.tip) + '</div>';
    h += '<button class="btn primary" data-act="done" data-k="' + next.k + '">Done, I ate it</button>';
    if (next.k !== 's') h += '<button class="btn ghost small" data-act="swap" data-k="' + next.k + '">Swap for the other ' + next.label.toLowerCase() + ' this week</button>';
    h += '</div>';
  } else {
    var tm = addDaysSafe(t, 1);
    h += '<div class="card" style="background:var(--leaf-soft);border-color:var(--leaf-soft)"><h2>All three done.</h2><p class="small">That is today. Tomorrow starts with ' + esc(R[recipeId(tm, 'b')].s) + '.</p></div>';
  }
  h += '<div class="card"><h3>Today\'s plan</h3>';
  MEALS.forEach(function (m) {
    var r = R[recipeId(t, m.k)], isd = e[m.k];
    h += '<button class="meal' + (isd ? ' is-done' : '') + '" data-act="toggle" data-k="' + m.k + '" aria-pressed="' + (isd ? 'true' : 'false') + '"><span class="dot">' + CHECK + '</span><span class="grow"><span class="name">' + esc(r.s) + '</span><br><span class="small muted">' + m.label + ', ' + fmt(st.times[m.k]) + '</span></span></button>';
  });
  h += '</div>';
  if (n > 0) {
    h += '<div class="card"><h3>Evening check-in</h3><p class="small muted">How is your energy today?</p><div class="energy" role="group" aria-label="Energy from 1 to 5">';
    for (i = 1; i <= 5; i++) h += '<button data-act="energy" data-v="' + i + '" aria-pressed="' + (e.energy === i ? 'true' : 'false') + '">' + i + '</button>';
    h += '</div><div class="scale"><span>Weak</span><span>Strong</span></div></div>';
  }
  h += '<div class="card"><div class="row between"><h3>Days on plan</h3><span class="chip leaf">' + streak() + ' in a row</span></div><p class="small muted">A day counts when you eat at least 2 of 3 iron meals. Miss one day and your count keeps going. Miss two in a row and it restarts.</p></div>';
  return h;
}
function streak() {
  var t = today(), run = 0, miss = 0, start = S.settings.plan_start;
  for (var i = 0; i < 150; i++) {
    var d = addDaysSafe(t, -i);
    if (d < start) break;
    if (count(entry(d)) >= 2) { run++; miss = 0; }
    else if (i === 0) continue;
    else { miss++; if (miss >= 2) break; }
  }
  return run;
}
function viewWeek() {
  var t = today(), st = S.settings, base = diff(t, st.plan_start) < 0 ? st.plan_start : t;
  var curStart = addDaysSafe(base, -dow(base)), maxBack = Math.max(0, Math.round(diff(curStart, st.plan_start) / 7));
  if (S.weekBack > maxBack) S.weekBack = maxBack;
  var ws = addDaysSafe(curStart, -7 * S.weekBack), p = info(ws < st.plan_start ? st.plan_start : ws) || info(st.plan_start);
  var h = '<div class="head"><h1>Your week</h1><p class="muted">Week ' + p.n + ', ' + WEEKS[p.week].theme.toLowerCase() + '.</p></div>';
  h += '<div class="row between"><button class="btn ghost small" data-act="weekprev"' + (S.weekBack >= maxBack ? ' disabled style="opacity:.4"' : '') + '>Earlier</button><span class="small"><b>' + pretty(ws, { month: 'short', day: 'numeric' }) + ' to ' + pretty(addDaysSafe(ws, 6), { month: 'short', day: 'numeric' }) + '</b></span><button class="btn ghost small" data-act="weeknext"' + (S.weekBack <= 0 ? ' disabled style="opacity:.4"' : '') + '>Later</button></div>';
  h += '<p class="small"><b>' + WEEKS[p.week].theme + '.</b> Breakfasts #' + WEEKS[p.week].b.join(' and #') + ', mains #' + WEEKS[p.week].m.join(' and #') + ', snack #' + WEEKS[p.week].s + '.</p>';
  h += '<div class="card"><h3>Meals eaten</h3><div class="days">';
  var d, ds;
  for (d = 0; d < 7; d++) { ds = addDaysSafe(ws, d); var e = entry(ds); h += '<div class="day' + (ds === t ? ' now' : '') + '"><span>' + DAYS[d].charAt(0) + '</span><span class="d' + (e.b ? ' on' : '') + '"></span><span class="d' + (e.m ? ' on' : '') + '"></span><span class="d' + (e.s ? ' on' : '') + '"></span></div>'; }
  h += '</div></div><div class="card"><h3>Energy by day</h3><div class="bars" style="margin-top:14px">';
  for (d = 0; d < 7; d++) { var v = entry(addDaysSafe(ws, d)).energy; h += v ? '<div class="bar" style="height:' + (v * 20) + '%"><span>' + v + '</span></div>' : '<div class="bar none" style="height:4%"></div>'; }
  h += '</div><div class="barlabels">';
  for (d = 0; d < 7; d++) h += '<span>' + DAYS[d].charAt(0) + '</span>';
  h += '</div></div>';
  var full = [], part = [];
  Object.keys(S.logs).forEach(function (k) { var x = S.logs[k]; if (x.energy) (count(x) === 3 ? full : part).push(x.energy); });
  function avg(a) { var s = 0; a.forEach(function (v) { s += v; }); return (s / a.length).toFixed(1); }
  h += '<div class="card" style="background:var(--ink);color:#fff;border-color:var(--ink)">';
  if (full.length >= 3 && part.length >= 3) h += '<p class="insight">Your energy averages ' + avg(full) + ' on days you eat all three, and ' + avg(part) + ' on days you do not.</p><p class="small" style="opacity:.75">From ' + (full.length + part.length) + ' check-ins.</p>';
  else h += '<p class="insight">Rate your energy each evening. After about two weeks this card compares full days with partial days.</p><p class="small" style="opacity:.75">' + (full.length + part.length) + ' check-ins so far.</p>';
  return h + '</div>';
}
function viewPrep() {
  var t = today(), st = S.settings, before = diff(t, st.plan_start) < 0;
  var target = before ? st.plan_start : addDaysSafe(t, 7 - dow(t));
  var p = info(target), h = '<div class="head"><h1>Prep</h1><p class="muted">Week ' + p.n + ' starts ' + pretty(target, { weekday: 'long', month: 'short', day: 'numeric' }) + ': ' + WEEKS[p.week].theme.toLowerCase() + '.</p></div>';
  h += '<div class="seg2" role="group" aria-label="Prep day"><button data-act="prepmode" data-v="fri" aria-pressed="' + (S.prepMode === 'fri' ? 'true' : 'false') + '">Friday groceries</button><button data-act="prepmode" data-v="sat" aria-pressed="' + (S.prepMode === 'sat' ? 'true' : 'false') + '">Saturday cooking</button></div>';
  var ids = [].concat(WEEKS[p.week].b, WEEKS[p.week].m, [WEEKS[p.week].s]);
  if (S.prepMode === 'fri') {
    var cats = { Produce: [], Fridge: [], Pantry: [] }, seen = {};
    ids.forEach(function (id) { R[id].g.forEach(function (g) { var q = g.split('|'); if (!seen[q[0]]) { seen[q[0]] = 1; cats[q[1]].push(q[0]); } }); });
    Object.keys(cats).forEach(function (c) {
      if (!cats[c].length) return;
      h += '<div class="card"><span class="group-title">' + c + '</span><div>';
      cats[c].forEach(function (it) { var key = 'g' + target + it, on = S.checks[key]; h += '<button class="check" role="checkbox" aria-checked="' + (on ? 'true' : 'false') + '" data-act="check" data-key="' + esc(key) + '"><span class="box">' + CHECK + '</span><span class="txt">' + esc(it) + '</span></button>'; });
      h += '</div></div>';
    });
    h += '<p class="small muted">Starter list built from the recipe names. Add quantities once each recipe is final.</p>';
  } else {
    h += '<div class="tip">Anything for Wednesday and later goes in the freezer. Move it to the fridge the night before.</div>';
    ids.forEach(function (id) {
      var r = R[id], key = 'p' + target + id, on = S.checks[key];
      h += '<div class="card"><button class="check" role="checkbox" aria-checked="' + (on ? 'true' : 'false') + '" data-act="check" data-key="' + key + '" style="border:0;padding:0"><span class="box">' + CHECK + '</span><span class="txt"><b>#' + id + ' ' + esc(r.s) + '</b><br><span class="small">' + esc(r.p) + '</span><br><span class="small muted">Store: ' + r.st.toLowerCase() + '</span></span></button></div>';
    });
  }
  return h;
}
function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
function viewSettings() {
  var st = S.settings, h = '<div class="head"><h1>Reminders</h1><p class="muted">You decide how they sound.</p></div>';
  h += '<div class="row" style="flex-direction:column;align-items:stretch;gap:10px">';
  Object.keys(TONES).forEach(function (k) { h += '<button class="tone" data-act="tone" data-v="' + k + '" aria-pressed="' + (st.tone === k ? 'true' : 'false') + '"><b>' + TONES[k].name + '</b><span class="small muted">' + TONES[k].desc + '</span><span class="small" style="font-style:italic">"' + TONES[k].eg + '"</span></button>'; });
  h += '</div>';
  h += '<div class="card"><h3>Notifications on this phone</h3>';
  if (!pushSupported()) h += '<p class="small">' + (isIOS() && !standalone() ? 'Add Iron Week to your Home Screen first (Share, then Add to Home Screen), then open it from the icon and come back here.' : 'This browser cannot receive reminders.') + '</p>';
  else if (S.subOn && Notification.permission === 'granted') h += '<span class="chip leaf">Reminders are on</span><button class="btn ghost" data-act="testpush">Send me a test reminder</button>';
  else h += '<p class="small">Turn these on so reminders reach you when the app is closed.</p><button class="btn primary" data-act="enablepush">Turn on reminders</button>' + (S.status ? '<p class="small" style="color:#9b1c1c;font-weight:600">' + esc(S.status) + '</p>' : '');
  h += '</div>';
  h += '<div class="card"><button class="toggle" data-act="escalate" aria-pressed="' + (st.escalate ? 'true' : 'false') + '"><span><b>Nudge again if not checked off</b><br><span class="small muted">A second reminder comes if you have not tapped Done.</span></span><span class="sw"></span></button></div>';
  h += '<div class="card"><h3>When and what triggers it</h3>';
  MEALS.forEach(function (m) {
    h += '<div class="field"><label for="cue-' + m.k + '">' + m.label + ' cue</label><input type="text" id="cue-' + m.k + '" data-act="cue" data-k="' + m.k + '" value="' + esc(st.cue[m.k]) + '"><label for="time-' + m.k + '">' + m.label + ' time</label><input type="time" id="time-' + m.k + '" data-act="time" data-k="' + m.k + '" value="' + st.times[m.k] + '"></div>';
  });
  h += '<div class="field"><label for="time-e">Evening energy check-in time</label><input type="time" id="time-e" data-act="time" data-k="e" value="' + st.times.e + '"></div></div>';
  h += '<div class="card"><h3>Access</h3><p class="small muted">Signed in with a private code ending in ' + esc((S.code || '').slice(-4)) + '. Anyone with the full code can see your week.</p><button class="btn ghost small" data-act="signout">Sign out on this phone</button></div>';
  return h;
}

var ICON = {
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/></svg>',
  prep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9h14l-1 10H6L5 9z"/><path d="M9 9a3 3 0 016 0"/></svg>',
  week: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 20V10M12 20V5M19 20v-7"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0112 0c0 6 2 7 2 7H4s2-1 2-7z"/><path d="M10 19a2 2 0 004 0"/></svg>'
};
var TABS = [['today', 'Today'], ['prep', 'Prep'], ['week', 'Week'], ['settings', 'Reminders']];
function render(keep) {
  var sc = document.getElementById('screen'), y = sc.scrollTop, tabs = document.getElementById('tabs');
  if (!S.code) { sc.innerHTML = viewSignin(); tabs.style.display = 'none'; return; }
  if (!S.settings) { sc.innerHTML = '<div class="head" style="margin-top:30px"><h1>Loading</h1><p class="muted">Getting your week.</p></div>'; tabs.style.display = 'none'; return; }
  tabs.style.display = '';
  var v = { today: viewToday, prep: viewPrep, week: viewWeek, settings: viewSettings }[S.tab]();
  sc.innerHTML = v; sc.scrollTop = keep ? y : 0;
  tabs.innerHTML = TABS.map(function (t) { return '<button class="tab" data-act="tab" data-v="' + t[0] + '"' + (S.tab === t[0] ? ' aria-current="page"' : '') + '>' + ICON[t[0]] + t[1] + '</button>'; }).join('');
  persist();
}

/* ---------- push ---------- */
function u8(b64) { var p = '='.repeat((4 - b64.length % 4) % 4), s = atob((b64 + p).replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
function checkSub() {
  if (!pushSupported()) return Promise.resolve();
  return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) { S.subOn = !!sub; }).catch(function () {});
}
function enablePush() {
  S.status = '';
  if (!pushSupported()) { render(true); return; }
  Notification.requestPermission().then(function (perm) {
    if (perm !== 'granted') { S.status = 'Notifications are blocked. Turn them on for Iron Week in iPhone Settings, then try again.'; render(true); return; }
    return navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (sub) { return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(S.vapid) }); });
    }).then(function (sub) { return api('subscribe', { sub: sub.toJSON() }); }).then(function (r) {
      if (r.status !== 200) throw new Error('Could not save this phone.');
      S.subOn = true; toast('Reminders are on.'); render(true);
    });
  }).catch(function (e) { S.status = 'Could not turn on reminders: ' + (e && e.message ? e.message : 'try again'); render(true); });
}

/* ---------- events ---------- */
var tmr;
function debounceSave() { clearTimeout(tmr); tmr = setTimeout(saveSettings, 600); }
document.addEventListener('click', function (ev) {
  var el = ev.target.closest('[data-act]'); if (!el || el.tagName === 'INPUT') return;
  var a = el.getAttribute('data-act'), k = el.getAttribute('data-k'), v = el.getAttribute('data-v'), t = today();
  if (a === 'signin') {
    var val = (document.getElementById('code').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (val.length < 12) { S.error = 'The code has 16 letters and numbers.'; render(); return; }
    S.code = val; S.error = ''; S.settings = null; render(); load().then(checkSub).then(function () { render(true); });
  }
  else if (a === 'signout') { S.code = null; S.settings = null; S.logs = {}; S.checks = {}; S.pending = []; persist(); render(); }
  else if (a === 'tab') { S.tab = v; render(); }
  else if (a === 'done') { setLog(t, (function () { var o = {}; o[k] = true; return o; })()); toast(count(entry(t)) === 3 ? 'Done. All three, nice work.' : 'Done. ' + count(entry(t)) + ' of 3 today.'); render(true); }
  else if (a === 'toggle') { var cur = entry(t)[k], o2 = {}; o2[k] = !cur; setLog(t, o2); toast(cur ? 'Unchecked.' : 'Done.'); render(true); }
  else if (a === 'swap') { var sw = entry(t).swaps[k], p = info(t), c = (sw === 0 || sw === 1) ? sw : (k === 'b' ? p.dow % 2 : (p.dow + 1) % 2), sp = {}; sp[k] = c ? 0 : 1; setLog(t, { swaps: sp }); toast('Swapped.'); render(true); }
  else if (a === 'energy') { setLog(t, { energy: +v }); toast('Energy logged: ' + v + ' of 5.'); render(true); }
  else if (a === 'weekprev') { S.weekBack++; render(true); }
  else if (a === 'weeknext') { S.weekBack = Math.max(0, S.weekBack - 1); render(true); }
  else if (a === 'prepmode') { S.prepMode = v; render(); }
  else if (a === 'check') { var key = el.getAttribute('data-key'); S.checks[key] = !S.checks[key]; queue({ action: 'check', key: key, on: !!S.checks[key] }); render(true); }
  else if (a === 'tone') { S.settings.tone = v; saveSettings(); render(true); }
  else if (a === 'escalate') { S.settings.escalate = !S.settings.escalate; saveSettings(); render(true); }
  else if (a === 'enablepush') enablePush();
  else if (a === 'testpush') { api('test', { meal: 'b' }).then(function (r) { toast(r.j && r.j.sent ? 'Test reminder sent.' : 'Could not send. Turn reminders off and on again.'); }).catch(function () { toast('No connection.'); }); }
});
document.addEventListener('input', function (ev) {
  var el = ev.target, a = el.getAttribute('data-act');
  if (a === 'cue') { S.settings.cue[el.getAttribute('data-k')] = el.value; persist(); debounceSave(); }
  else if (a === 'time' && el.value) { S.settings.times[el.getAttribute('data-k')] = el.value; persist(); debounceSave(); }
});
document.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.id === 'code') { var b = document.querySelector('[data-act="signin"]'); if (b) b.click(); } });
document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
window.addEventListener('online', function () { flush(); });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
render();
load().then(checkSub).then(function () { if (S.settings) render(true); });
