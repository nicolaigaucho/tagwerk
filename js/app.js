(() => {
/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseISO = s => { const [y,m,d] = String(s).split('-').map(Number); return new Date(y, (m||1)-1, d||1); };
const today = () => iso(new Date());
const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate()+n); return iso(d); };
const diffDays = (a, b) => Math.round((parseISO(a) - parseISO(b)) / 864e5);
const dn = s => { const [y,m,d] = String(s).split('-').map(Number); return Math.round(Date.UTC(y, m-1, d) / 864e5); };
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
const rnd = (v, d = 0) => Math.round(v * 10**d) / 10**d;
const fmt = (n, d = 0) => Number(n || 0).toLocaleString('de-DE', {minimumFractionDigits: d, maximumFractionDigits: d});
const fDate = s => parseISO(s).toLocaleDateString('de-DE', {weekday:'short', day:'numeric', month:'short'});
const fDateLong = s => parseISO(s).toLocaleDateString('de-DE', {weekday:'long', day:'numeric', month:'long'});
const WD = ['so','mo','di','mi','do','fr','sa'];
const ORDER = ['mo','di','mi','do','fr','sa','so'];
const WDN = {mo:'Montag',di:'Dienstag',mi:'Mittwoch',do:'Donnerstag',fr:'Freitag',sa:'Samstag',so:'Sonntag'};
const wdOf = s => WD[parseISO(s).getDay()];
const mondayOf = s => { const d = parseISO(s); d.setDate(d.getDate() - (d.getDay()+6)%7); return iso(d); };
const fDur = s => { s = Math.round(s||0); const h = Math.floor(s/3600), m = Math.floor(s%3600/60), x = s%60; return h ? `${h}:${pad(m)}:${pad(x)}` : `${m}:${pad(x)}`; };
const pace = (sec, km) => km > 0 ? fDur(sec/km) : '0:00';
const isoWeek = s => { const d = parseISO(s); d.setDate(d.getDate() + 3 - (d.getDay()+6)%7); const w1 = new Date(d.getFullYear(), 0, 4); return 1 + Math.round(((d - w1)/864e5 - 3 + (w1.getDay()+6)%7)/7); };
const sum = (a, f) => a.reduce((t, x) => t + (f(x) || 0), 0);
const arr = v => Array.isArray(v) ? v : [];
const store = { get(k, d) { try { const v = localStorage.getItem('tw.'+k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('tw.'+k, JSON.stringify(v)); } catch {} } };

const ICON = {
  heute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  shop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.2L21 8H6.2"/><circle cx="9.5" cy="20" r="1.2"/><circle cx="17.5" cy="20" r="1.2"/></svg>',
  train:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>',
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg>',
  food:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10"/><path d="M17 21V3c-2.2 1.2-3.5 3.6-3.5 7v3H17"/></svg>',
  car:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/><circle cx="7.5" cy="13" r=".8"/><circle cx="16.5" cy="13" r=".8"/></svg>',
  watch:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="3.5"/><path d="M9 6l1-3h4l1 3M9 18l1 3h4l1-3M12 9.5V12l1.5 1"/></svg>',
  scale:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="4"/><path d="M8.5 9.5a5 5 0 0 1 7 0M12 9.5l1.2-1.6"/></svg>',
  drop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"/></svg>',
  fuel:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v15M3 20h12M4 10h10M14 8l3 2v7a1.5 1.5 0 0 0 3 0V9l-3-3"/></svg>',
  gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>'
};
const CAR_ON = false; // Auto-Reiter vorerst ausgeblendet (Daten bleiben gespeichert)
const TABS = [
  {id:'heute', label:'Heute', c:'--today'}, {id:'shop', label:'Einkauf', c:'--shop'}, {id:'train', label:'Fitness', c:'--train'},
  {id:'home', label:'Haushalt', c:'--home'}, {id:'food', label:'Essen', c:'--food'}, {id:'car', label:'Auto', c:'--car'}
].filter(t => CAR_ON || t.id !== 'car');
const greet = () => { const h = new Date().getHours(); return h < 5 ? 'Gute Nacht' : h < 11 ? 'Guten Morgen' : h < 18 ? 'Guten Tag' : 'Guten Abend'; };
const TITLES = {heute:'Heute', shop:'Einkaufsliste', train:'Fitness', home:'Haushalt', food:'Essen', car:'Fahrtenbuch'};
const OLD_TRAIN = [['plan','Wochenplan'],['kraft','Kraft'],['lauf','Läufe'],['analyse','Analyse']];
const FIT_TRAIN = [['ueber','Start'],['schlaf','Schlaf'],['erholung','Erholung'],['training','Training'],['essen','Ernährung'],['plan','Plan'],['aktiv','Aktivitäten']];
const SUBS = {
  get train() { return (window.TW?.isMain?.() ?? true) ? FIT_TRAIN : OLD_TRAIN; },
  home:[['putz','Putzplan'],['waesche','Wäsche']],
  food:[['tag','Ernährung'],['koch','Kochplan']],
  shop:[['liste','Einkaufen'],['vorrat','Zuhause']],
  car:[['fahrten','Fahrten'],['tanken','Tanken']]
};
const DEF_SET = {kcal:2600, p:140, c:320, f:80, water:3000};
const DEF_ROT = [5, 8, 10];
const PLAN_TYPES = {kraft:'Kraft', lauf:'Lauf', ruhe:'Ruhe', sonst:'Sonstiges'};
const DEF_SHOP = ['Milch','Butter','Öl','Kaffee','Toilettenpapier','Küchenrolle','Spülmittel','Müllbeutel'];
const foodNames = () => [...S.foods].sort((a,b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name, 'de')).map(f => f.name);
const PURPOSES = ['Arbeit','Einkauf','Sport','Freizeit','Besuch','Urlaub','Sonstiges'];

/* ---------- state ---------- */
const S = {
  tab: store.get('tab', 'heute'),
  sub: Object.assign({train:'ueber', home:'putz', food:'tag', car:'fahrten', shop:'liste'}, store.get('sub', {})),
  daysRecent:{}, weekreview:{},
  shop:[], lifts:[], runs:[], weights:[], aimeals:[], workout:null, wDraft:null, garminsync:{}, aiusage:{}, hasSettings:false, ob:null, gState:'idle', gErr:'', anaEx: store.get('anaEx', ''), chores:[], foods:[], trips:[], fuel:[], pantry:[], recipes:[], dishes:[], meals:{},
  settings:{...DEF_SET}, plan:{}, shopstats:{counts:{}}, autoshop:{}, gotAutoshop:false,
  recipe:null, rState:'idle', rErr:'', rOpt:{meal:'Abendessen', time:'30', servings:'1', wish:''},
  day:{entries:[], water:0}, dayDate: today(), dayDirty:false,
  weekStart: mondayOf(today()),
  status:'loading', got:new Set()
};
if (!TABS.some(t => t.id === S.tab)) S.tab = 'heute';
for (const m of Object.keys(SUBS)) { const list = m === 'train' ? [...FIT_TRAIN, ...OLD_TRAIN] : SUBS[m]; if (!list.some(([k]) => k === S.sub[m])) S.sub[m] = list[0][0]; }

let db = null, base = null, downloads = null, sampleFn = null, rCtl = null, unsubDay = null;
const col = n => db.doc(`${base}/${n}`).collection('items');
const one = n => db.doc(`${base}/${n}`);

/* ---------- toast ---------- */
let toastT, toastCtx = null;
function toast(msg, {undo, edit} = {}) {
  let el = $('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role','status'); document.body.appendChild(el); }
  toastCtx = {undo, edit};
  el.innerHTML = `<span>${esc(msg)}</span>${edit ? '<button class="tbtn" data-act="toast-edit">Ändern</button>' : ''}${undo ? '<button class="tbtn" data-act="toast-undo">Rückgängig</button>' : ''}`;
  el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; toastCtx = null; }, undo || edit ? 5000 : 2600);
}
function hideToast() { const el = $('.toast'); if (el) el.hidden = true; toastCtx = null; }
const errMsg = e => e?.code === 'quota_exceeded' ? 'Speicher ist voll. Lösche alte Einträge und versuche es erneut.'
  : e?.code === 'revoked' ? 'Zugriff wurde beendet. Lade die Seite neu.'
  : 'Speichern hat nicht geklappt. Prüfe die Verbindung und versuche es erneut.';
async function save(p) { try { await p; return true; } catch (e) { toast(errMsg(e)); return false; } }
function needDb() { if (!db) { toast('Nicht angemeldet.'); return false; } return true; }
const addItem = (n, data) => needDb() && save(col(n).doc().set({...data, ts: Date.now()}));
const updItem = (n, id, data) => needDb() && save(col(n).doc(id).update(data));
const delItem = (n, id) => needDb() && save(col(n).doc(id).delete());
function addNow(n, data) { if (!needDb()) return null; const ref = col(n).doc(); save(ref.set({...data, ts: Date.now()})); return ref.id; }
function delUndo(n, id, label) {
  const it = S[n]?.find(x => x.id === id); if (!it || !needDb()) return;
  const {id: _, ...data} = it; save(col(n).doc(id).delete());
  toast(`${label || it.name || 'Eintrag'} gelöscht`, {undo: () => save(col(n).doc(id).set(data))});
}
let statsQ = Promise.resolve();
function bumpShop(name) {
  if (!db) return;
  const k = name.trim(); if (!k) return;
  const counts = {...(S.shopstats.counts || {})}; counts[k] = (counts[k] || 0) + 1;
  S.shopstats = {counts};
  statsQ = statsQ.then(() => one('shopstats').set({counts})).catch(() => {});
}

/* ---------- data boot ---------- */
async function boot() {
  render();
  const slow = setTimeout(() => { if (S.status === 'loading') { S.status = 'slow'; render(); } }, 10000);
  if (window.TW_READY) await window.TW_READY;
  if (!window.claude?.use) { clearTimeout(slow); S.status = 'offline'; render(); return; }
  const [d, u, dl, sm] = await Promise.all(['db','user','downloads','sample'].map(n => window.claude.use(n)));
  clearTimeout(slow);
  downloads = dl; sampleFn = sm;
  const id = u ? await u.id() : null;
  if (!d || !id) { clearTimeout(slow); S.status = 'offline'; render(); return; }
  db = d; base = `data/users/${id}`;
  const got = n => { S.got.add(n); if (S.got.size >= 3 && S.status !== 'ready') { S.status = 'ready'; clearTimeout(slow); } render(); scheduleSync(); };
  const onErr = e => { clearTimeout(slow); if (e?.code === 'revoked') S.status = 'offline'; toast(errMsg(e)); render(); };
  ['shop','lifts','runs','chores','foods','trips','fuel','pantry','recipes','dishes','weights','aimeals'].forEach(n =>
    col(n).onSnapshot(s => { S[n] = s.docs.map(x => ({id:x.id, ...x.data()})); got(n); }, onErr));
  col('meals').where('date', '>=', addDays(today(), -60)).onSnapshot(s => {
    const m = {}; s.docs.forEach(x => m[x.id] = x.data()); S.meals = m; got('meals'); }, onErr);
  one('settings').onSnapshot(s => { S.hasSettings = s.exists; S.settings = {...DEF_SET, ...(s.exists ? s.data() : {})}; got('settings'); }, onErr);
  one('aiusage').onSnapshot(s => { S.aiusage = s.exists ? {...s.data()} : {}; render(); }, onErr);
  one('plan').onSnapshot(s => { S.plan = s.exists ? {...s.data()} : {}; got('plan'); }, onErr);
  one('autoshop').onSnapshot(s => { S.autoshop = s.exists ? {...s.data()} : {}; S.gotAutoshop = true; scheduleSync(); render(); }, onErr);
  col('days').where('date', '>=', addDays(today(), -14)).onSnapshot(s => { const m = {}; s.docs.forEach(x => m[x.id] = x.data()); S.daysRecent = m; render(); }, onErr);
  one('garminsync').onSnapshot(s => { S.garminsync = s.exists ? {...s.data()} : {}; render(); }, onErr);
  one('garmindash').onSnapshot(s => { S.gdash = s.exists ? s.data() : null; S.gdashLoaded = true; render(); }, onErr);
  one('workout').onSnapshot(s => { const w = s.exists ? s.data() : null; if (JSON.stringify(w) !== JSON.stringify(S.workout)) { S.workout = w && arr(w.ex).length ? JSON.parse(JSON.stringify(w)) : null; woTicker(); render(); } }, onErr);
  one('weekreview').onSnapshot(s => { S.weekreview = s.exists ? {...s.data()} : {}; render(); }, onErr);
  one('shopstats').onSnapshot(s => { S.shopstats = s.exists ? {counts:{...(s.data().counts || {})}} : {counts:{}}; got('shopstats'); }, onErr);
  subDay(S.dayDate);
}
function subDay(date) {
  if (unsubDay) unsubDay();
  S.dayDate = date; S.day = {entries:[], water:0};
  if (!db) return;
  unsubDay = col('days').doc(date).onSnapshot(s => {
    if (S.dayDate !== date || S.dayDirty) return;
    const d = s.exists ? s.data() : {};
    S.day = {entries:[...(d.entries || [])], water: d.water || 0};
    render();
  }, () => {});
}
let dayT;
function touchDay() {
  if (!needDb()) return;
  S.dayDirty = true; clearTimeout(dayT);
  const date = S.dayDate, body = {date, entries:S.day.entries, water:S.day.water};
  dayT = setTimeout(async () => { await save(col('days').doc(date).set(body)); S.dayDirty = false; }, 500);
  render();
}
function ensureToday() { if (S.dayDate !== today()) subDay(today()); }

/* ---------- derived: laundry rotation ---------- */
let LC = null;
function laundry() {
  if (LC) return LC;
  const rot = S.chores.filter(c => c.kind === 'waesche' && c.every > 0).sort((a,b) => (a.order ?? 99) - (b.order ?? 99) || (a.ts||0) - (b.ts||0));
  const due = {}; if (!rot.length) return LC = {rot, due, nextId:null};
  const every = rot[0].every || 7, key = c => (c.last || '') + '|' + String(c.doneAt || 0).padStart(15, '0');
  let li = -1; rot.forEach((c, i) => { if (c.last && (li < 0 || key(c) > key(rot[li]))) li = i; });
  let si, start;
  if (li >= 0) { si = (li + 1) % rot.length; start = addDays(rot[li].last, every); }
  else { si = 0; start = rot.map(c => c.next).filter(Boolean).sort()[0] || today(); }
  for (let k = 0; k < rot.length; k++) due[rot[(si + k) % rot.length].id] = addDays(start, every * k);
  return LC = {rot, due, nextId: rot[si].id, every, si};
}
const dueIn = c => {
  if (!(c.every > 0)) return Infinity;
  if (c.kind === 'waesche') { const d = laundry().due[c.id]; return d ? diffDays(d, today()) : Infinity; }
  return c.last ? diffDays(addDays(c.last, c.every), today()) : c.next ? diffDays(c.next, today()) : 0;
};
const dueDate = c => c.kind === 'waesche' ? laundry().due[c.id] : (c.last ? addDays(c.last, c.every) : c.next || today());
function duePill(d) {
  if (d === Infinity) return `<span class="pill">bei Bedarf</span>`;
  if (d < 0) return `<span class="pill bad">${-d} T überfällig</span>`;
  if (d === 0) return `<span class="pill solid">heute</span>`;
  if (d === 1) return `<span class="pill">morgen</span>`;
  return `<span class="pill">in ${d} T</span>`;
}

/* ---------- derived: dish rotation ---------- */
const dishList = () => [...S.dishes].sort((a,b) => (a.order ?? 999) - (b.order ?? 999) || (a.ts||0) - (b.ts||0));
function dishFor(date) {
  const L = dishList(); if (!L.length) return null;
  const ids = new Set(L.map(d => d.id));
  const ex = Object.values(S.meals).filter(m => m.dish && ids.has(m.dish) && m.date <= date).sort((a,b) => b.date.localeCompare(a.date))[0];
  if (ex) { const i = L.findIndex(x => x.id === ex.dish); return {dish: L[(i + diffDays(date, ex.date)) % L.length], fixed: ex.date === date && !ex.anchor}; }
  return {dish: L[((dn(date) % L.length) + L.length) % L.length], fixed:false};
}

/* ---------- derived: other ---------- */
const dayTotals = () => ({kcal: sum(S.day.entries, e => e.kcal), p: sum(S.day.entries, e => e.p), c: sum(S.day.entries, e => e.c), f: sum(S.day.entries, e => e.f)});
const byDateDesc = (a, b) => (b.date || '').localeCompare(a.date || '') || (b.ts||0) - (a.ts||0);
const inMonth = (d, ref = today()) => (d || '').slice(0,7) === ref.slice(0,7);
function fuelStats() {
  const f = [...S.fuel].sort((a,b) => a.odo - b.odo), cons = {};
  for (let i = 1; i < f.length; i++) { const dist = f[i].odo - f[i-1].odo; if (dist > 0 && f[i].full !== false && f[i-1].full !== false) cons[f[i].id] = f[i].liters / dist * 100; }
  let avg = 0; if (f.length > 1) { const dist = f[f.length-1].odo - f[0].odo; const l = sum(f.slice(1), x => x.liters); if (dist > 0) avg = l / dist * 100; }
  return {cons, avg};
}
const rotation = () => (arr(S.plan.rotation).length ? S.plan.rotation : DEF_ROT);
function nextRunIdx() {
  const rot = rotation(), last = [...S.runs].sort(byDateDesc)[0];
  if (!last) return 0;
  let bi = 0; rot.forEach((k, i) => { if (Math.abs(k - last.km) < Math.abs(rot[bi] - last.km)) bi = i; });
  return (bi + 1) % rot.length;
}
function runPlan() {
  const rot = rotation(), ws = mondayOf(today()), t = today(), out = {}; let k = nextRunIdx();
  ORDER.forEach((d, i) => {
    const date = addDays(ws, i); if (S.plan[d]?.type !== 'lauf') return;
    const r = S.runs.find(x => x.date === date);
    if (r) out[d] = {km: r.km, done: true};
    else if (date >= t) { out[d] = {km: rot[k % rot.length]}; k++; }
    else out[d] = {km: null};
  });
  return out;
}
const planTitle = (d, p, rp) => p.type === 'lauf' ? (rp?.[d]?.km ? `Lauf · ${fmt(rp[d].km, rp[d].done ? 1 : 0)} km` : 'Lauf') : (p.text || (p.type ? PLAN_TYPES[p.type] : 'frei'));
const lastOdo = () => Math.max(0, ...S.trips.map(t => t.endKm || 0), ...S.fuel.map(f => f.odo || 0));
const avgPace = () => { const r = [...S.runs].sort(byDateDesc).slice(0, 10); const km = sum(r, x => x.km); return km > 0 ? sum(r, x => x.sec) / km : 360; };
function shopSuggest(exclude) {
  const c = S.shopstats.counts || {}, ex = new Set(exclude.map(x => x.toLowerCase()));
  const names = [...new Set([...foodNames(), ...Object.keys(c).sort((a,b) => c[b] - c[a]), ...DEF_SHOP])];
  return names.filter(n => !ex.has(n.toLowerCase()));
}

/* ---------- auto shopping every 2 days ---------- */
const AUTO_ANCHOR = () => S.autoshop.anchor || '2026-11-04';
const shopWindow = (d = today()) => addDays(d, -(((diffDays(d, AUTO_ANCHOR()) % 2) + 2) % 2));
const slug = x => x.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0, 60) || 'x';
const splitIngr = x => { const m = String(x).match(/^(.*?)\s*(\d.*)?$/); return {name: (m?.[1] || String(x)).trim(), amt: (m?.[2] || '').trim()}; };
let syncing = false, syncT;
function scheduleSync() { clearTimeout(syncT); syncT = setTimeout(syncAutoShop, 1200); }
async function syncAutoShop() {
  if (!db || syncing || S.status !== 'ready' || !S.gotAutoshop || S.autoshop.off || !S.dishes.length) return;
  const ws = shopWindow(), t = today(); if (ws < AUTO_ANCHOR()) return;
  syncing = true;
  try {
    const days = [ws, addDays(ws, 1)].filter(d => d >= t), pantry = S.pantry.map(x => x.name.toLowerCase()), want = {};
    days.forEach(d => { const r = dishFor(d); if (!r) return; arr(r.dish.ingr).forEach(x => {
      const {name, amt} = splitIngr(x); if (!name || pantry.includes(name.toLowerCase())) return;
      const w = (want[name.toLowerCase()] ||= {name, amts:[], days:new Set()}); if (amt) w.amts.push(amt); w.days.add(d); }); });
    const created = new Set(S.autoshop.win === ws ? arr(S.autoshop.created) : []); let changed = S.autoshop.win !== ws;
    const existing = S.shop.filter(i => i.auto && i.win === ws), wantIds = new Set();
    for (const [key, w] of Object.entries(want)) {
      const id = `auto-${ws}-${slug(key)}`; wantIds.add(id);
      const label = w.amts.length ? `${w.name} (${w.amts.join(' + ')})` : w.days.size > 1 ? `${w.name} (2×)` : w.name, ex = existing.find(i => i.id === id);
      if (ex) { if (!ex.done && ex.name !== label) await save(col('shop').doc(id).update({name: label, days: [...w.days]})); }
      else if (!created.has(id)) { await save(col('shop').doc(id).set({name: label, done:false, auto:true, win: ws, days: [...w.days], ts: Date.now()})); created.add(id); changed = true; }
    }
    for (const i of existing) if (!i.done && !wantIds.has(i.id)) { await save(col('shop').doc(i.id).delete()); created.delete(i.id); changed = true; }
    if (changed) { S.autoshop = {...S.autoshop, win: ws, created: [...created]}; await save(one('autoshop').set(S.autoshop)); }
  } finally { syncing = false; }
}
function autoShopCard() {
  const t = today(), ws = shopWindow(), a = AUTO_ANCHOR(), dshort = d => parseISO(d).toLocaleDateString('de-DE', {weekday:'short'}).replace('.', '');
  let txt;
  if (S.autoshop.off) txt = 'Automatik ist aus. Zutaten aus dem Kochplan kommen nicht von selbst auf die Liste.';
  else if (t < a) txt = `Ab ${fDate(a)} kommen alle 2 Tage die Zutaten aus dem Kochplan automatisch auf die Liste, immer für 2 Tage.`;
  else if (ws === t) { const ds = [t, addDays(t, 1)].map(d => dishFor(d)?.dish.name).filter(Boolean); txt = `<b>Heute ist Einkaufstag</b> für ${dshort(t)} und ${dshort(addDays(t,1))}: ${ds.map(esc).join(' und ')}. Die Zutaten stehen unten auf der Liste.`; }
  else txt = `Einkauf für heute ist erledigt. <b>Nächster Einkaufstag: morgen</b> (${fDate(addDays(t,1))}).`;
  return `<section class="card"><div class="card-h"><span class="tag"><span class="ti" style="--m:var(--food)">${ICON.food}</span>Aus dem Kochplan</span><button class="link" data-act="auto-toggle">${S.autoshop.off ? 'Einschalten' : 'Ausschalten'}</button></div><p class="small" style="margin:0">${txt}</p></section>`;
}

/* ---------- render ---------- */
let raf = 0;
function render() { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; draw(); }); }
function draw() {
  LC = null;
  document.body.dataset.mod = S.tab;
  const a = document.activeElement, keep = a && a.id && $('#app').contains(a) ? {id:a.id, v:a.value, s:a.selectionStart} : null;
  $('#tabs').innerHTML = TABS.map(t => `<button data-act="tab" data-v="${t.id}" style="--c:var(${t.c})" ${t.id === S.tab ? 'aria-current="page"' : ''}>${ICON[t.id]}<span>${t.label}</span></button>`).join('');
  const sub = SUBS[S.tab] ? `<div class="seg ${SUBS[S.tab].length > 4 ? 'scroll' : SUBS[S.tab].length > 3 ? 'four' : ''}" role="tablist">${SUBS[S.tab].map(([k,l]) => `<button role="tab" data-act="sub" data-v="${k}" aria-pressed="${S.sub[S.tab] === k}">${l}</button>`).join('')}</div>` : '';
  const views = {heute:vToday, shop:vShop, train:vTrain, home:vHome, food:vFood, car:vCar};
  const setup = S.ob || needsSetup();
  $('#tabs').parentElement.style.display = setup ? 'none' : '';
  if (setup) { $('#app').innerHTML = vSetup(); return; }
  $('#app').innerHTML = `
    <header class="top">
      <div><div class="eyebrow"><i></i>${esc(fDateLong(today()))}</div><h1>${S.tab === 'heute' ? greet() : TITLES[S.tab]}</h1></div>
      <button class="iconbtn" data-act="settings" aria-label="Einstellungen">${ICON.gear}</button>
    </header>
    ${statusNote()}${sub}${views[S.tab]()}
    <button class="fab" data-act="quick" aria-label="Schnell eintragen">+</button>`;
  const segOn = $('#app').querySelector('.seg.scroll [aria-pressed="true"]');
  if (segOn) { const sg = segOn.parentElement; sg.scrollLeft = segOn.offsetLeft - (sg.clientWidth - segOn.offsetWidth) / 2; }
  if (S.workout) woTicker();
  garminAuto();
  syncWake();
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.value = keep.v; el.focus(); try { el.setSelectionRange(keep.s, keep.s); } catch {} } }
}
let wake = null;
async function syncWake() {
  const want = S.tab === 'shop' && S.sub.shop === 'liste' && document.visibilityState === 'visible';
  try { if (want && !wake && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } else if (!want && wake) { const w = wake; wake = null; await w.release(); } } catch {}
}
document.addEventListener('visibilitychange', syncWake);
function statusNote() {
  if (S.status === 'offline') return `<p class="note" style="margin-bottom:14px">Keine Verbindung. Du siehst den zuletzt geladenen Stand, Änderungen werden gespeichert, sobald du wieder online bist.</p>`;
  if (S.status === 'slow') return `<p class="note" style="margin-bottom:14px">Deine Daten sind noch nicht erreichbar. Prüfe die Internetverbindung.</p>`;
  if (S.status === 'loading') return `<p class="note" style="margin-bottom:14px">Lade deine Daten …</p>`;
  return '';
}
const card = (mod, label, body, go) => `<section class="card m-${mod}" style="--m:var(--${mod})"><div class="card-h"><span class="tag"><span class="ti" style="--m:var(--${mod})">${ICON[mod]}</span>${label}</span>${go ? `<button class="link" data-act="go" data-v="${go}">Öffnen</button>` : ''}</div>${body}</section>`;
const ring = (label, val, goal, col) => { const r = 24, C = 2*Math.PI*r, pct = goal > 0 ? Math.min(1, val/goal) : 0; return `<div class="ring"><svg viewBox="0 0 58 58" aria-hidden="true"><circle cx="29" cy="29" r="${r}" fill="none" stroke-width="7" style="stroke:var(--soft)"/><circle cx="29" cy="29" r="${r}" fill="none" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct)}" style="stroke:var(${col})"/></svg><div style="min-width:0"><div class="rv">${fmt(val)}</div><div class="rk">${label}</div><div class="rk">Ziel ${fmt(goal)}</div></div></div>`; };
const empty = (title, text, btn) => `<div class="empty"><b>${title}</b><span class="small">${text}</span>${btn || ''}</div>`;
const meter = (label, val, goal, unit) => { const pct = goal > 0 ? Math.min(100, val/goal*100) : 0; return `<div class="meter"><div class="l"><span>${label}</span><span>${fmt(val)} / ${fmt(goal)} ${unit}</span></div><div class="bar ${val > goal*1.05 ? 'over':''}"><span style="width:${pct}%"></span></div></div>`; };
const waterBtns = () => `<div class="row-actions"><button class="btn sm ghost" data-act="water" data-v="250">+250 ml</button><button class="btn sm ghost" data-act="water" data-v="500">+500 ml</button><button class="btn sm ghost" data-act="water" data-v="750">+750 ml</button><button class="btn sm ghost" data-act="water" data-v="-250">−250</button></div>`;
const quickFoods = (n = 12) => {
  const f = [...S.foods].sort((a,b) => (b.uses||0) - (a.uses||0) || a.name.localeCompare(b.name, 'de')).slice(0, n);
  return f.length ? `<div class="qchips">${f.map(x => `<button class="qc" data-act="food-quick" data-id="${x.id}">${esc(x.name)}<small>${esc(x.plabel || fmt(x.portion || 100) + ' g')}</small></button>`).join('')}</div>` : '';
};

/* --- Heute --- */
function vToday() {
  const t = today(), wd = WD[new Date().getDay()], p = S.plan[wd] || {};
  ensureToday();
  const trained = S.runs.some(r => r.date === t) || S.lifts.some(l => l.date === t);
  const due = S.chores.filter(c => dueIn(c) <= 0).sort((a,b) => dueIn(a) - dueIn(b));
  const tot = dayTotals(), st = S.settings, df = dishFor(t);
  const open = S.shop.filter(i => !i.done), rp = runPlan();
  const kmMonth = sum(S.trips.filter(x => inMonth(x.date)), x => x.endKm - x.startKm);
  const costMonth = sum(S.fuel.filter(x => inMonth(x.date)), x => x.cost);
  const eatenDish = df && S.day.entries.some(e => e.dish === df.dish.id);

  const gp = isMain() ? gPlanToday() : null;
  if (gp) gPrep();
  const trainBody = gp ? gTodayBody(gp) : p.type || p.text
    ? `<div class="item" style="padding-top:0"><div class="main"><div class="t" style="font-size:18px">${esc(planTitle(wd, p, rp))}</div><div class="s">${p.type === 'lauf' ? 'Rotation '+rotation().join(' · ')+' km' : PLAN_TYPES[p.type] || ''}</div></div>${trained ? '<span class="pill solid">erledigt</span>' : p.type === 'ruhe' ? '<span class="pill">Ruhetag</span>' : ''}</div>${!trained && p.type === 'lauf' ? `<div class="row-actions"><button class="btn sm acc" style="--accent:var(--train);flex:1" data-act="run-quick" data-v="${rotation()[nextRunIdx()]}">✓ ${fmt(rotation()[nextRunIdx()])} km gelaufen</button><button class="btn sm ghost" style="--accent:var(--train)" data-act="run-new">Details</button></div>` : !trained && p.type === 'kraft' ? `<div class="row-actions"><button class="btn sm acc" style="--accent:var(--train);flex:1" data-act="wo-start" data-v="${esc(p.text || '')}">▶ Training starten</button><button class="btn sm ghost" style="--accent:var(--train)" data-act="lift-quick">✓ Geschafft</button></div>` : ''}`
    : `<p class="muted small" style="margin:0">Für heute ist nichts geplant.</p>`;
  const homeBody = due.length
    ? `<div class="list">${due.slice(0,6).map(c => `<div class="item" data-sr="chore-done" data-id="${c.id}"><div class="main"><div class="t">${esc(c.name)}</div><div class="s">${c.kind === 'waesche' ? 'Wäsche' : 'Putzen'}${c.info ? ' · '+esc(c.info) : ''}</div></div>${duePill(dueIn(c))}<button class="check" data-act="chore-done" data-id="${c.id}" aria-label="${esc(c.name)} erledigt">${ICON.check}</button></div>`).join('')}</div>`
    : `<p class="muted small" style="margin:0">Heute ist nichts fällig.</p>`;
  const foodBody = `<div class="stack" style="gap:12px">
      ${df ? `<div class="item" style="padding:0;border:0"><div class="main"><div class="s">Gericht des Tages</div><div class="t" style="font-size:17px">${esc(df.dish.name)}</div><div class="s">${fmt(df.dish.kcal)} kcal · ${fmt(df.dish.p)} g Eiweiß</div></div>${eatenDish ? '<span class="pill solid" style="--accent:var(--food)">gegessen</span>' : `<button class="btn sm acc" style="--accent:var(--food)" data-act="eat-today">✓ Gegessen</button>`}</div>` : ''}
      <div class="rings">${ring('kcal', tot.kcal, st.kcal, '--food')}${ring('ml Wasser', S.day.water, st.water, '--home')}</div>
      ${meter('Eiweiß', tot.p, st.p, 'g')}
      ${waterBtns()}
      <button class="btn sm ghost" style="--accent:var(--food);align-self:flex-start" data-act="photo">📷 Essen fotografieren</button>
    </div>`;
  const shopBody = open.length
    ? `<div class="list">${open.slice(0,4).map(i => `<div class="item"><button class="check" data-act="shop-toggle" data-id="${i.id}" aria-label="${esc(i.name)} abhaken">${ICON.check}</button><div class="main"><div class="t">${esc(i.name)}</div></div></div>`).join('')}</div>${open.length > 4 ? `<p class="muted small" style="margin:8px 0 0">und ${open.length-4} weitere</p>` : ''}`
    : `<p class="muted small" style="margin:0">Die Einkaufsliste ist leer.</p>`;
  const h = new Date().getHours();
  const base = h < 11 ? ['train','home','food','shop','car'] : h < 15 ? ['food','shop','train','home','car'] : h < 19 ? ['train','shop','food','home','car'] : ['home','food','train','shop','car'];
  const settled = {train: trained || p.type === 'ruhe' || !(p.type || p.text), home: !due.length, food: !!eatenDish, shop: !open.length, car: true};
  const order = [...base.filter(k => !settled[k]), ...base.filter(k => settled[k])];
  const rw = reviewWeek();
  const cards = {
    train: card('train', 'Training · ' + WDN[wd], trainBody, 'train'),
    home: card('home', `Haushalt · ${due.length} fällig`, homeBody, 'home'),
    food: card('food', 'Essen', foodBody, 'food'),
    shop: card('shop', `Einkauf · ${open.length} offen`, shopBody, 'shop'),
    car: card('car', 'Auto · ' + new Date().toLocaleDateString('de-DE',{month:'long'}), `<div class="stats" style="grid-template-columns:1fr 1fr"><div class="stat"><div class="k">Gefahren</div><div class="v">${fmt(kmMonth)} <small>km</small></div></div><div class="stat"><div class="k">Tankkosten</div><div class="v">${fmt(costMonth,2)} <small>€</small></div></div></div><div class="row-actions" style="margin-top:10px"><button class="btn sm ghost" data-act="trip-new">Fahrt eintragen</button><button class="btn sm ghost" data-act="fuel-new">Tanken</button></div>`, 'car')
  };
  const woCard = S.workout ? `<section class="card"><div class="hero"><span class="ti" style="--m:var(--train)">${ICON.train}</span><div style="flex:1;min-width:0"><div class="t" style="font-weight:600">${esc(S.workout.title.replace(/ · .*/, ''))} läuft</div><div class="muted small">${sum(S.workout.ex, workSets)} Sätze · <span data-tick="start">${clock(Date.now() - S.workout.startedAt)}</span></div></div><button class="btn sm acc" style="--accent:var(--train)" data-act="wo-resume">Fortsetzen</button></div></section>` : '';
  return `<div class="stack">${woCard}${rw ? vReview(rw) : ''}${weighDue() ? weighCard() : ''}${order.filter(k => CAR_ON || k !== 'car').map(k => cards[k]).join('')}</div>`;
}
function reviewWeek() {
  const t = today(), d = new Date().getDay();
  const ws = d === 0 ? mondayOf(t) : d === 1 ? addDays(mondayOf(t), -7) : null;
  return ws && S.weekreview.last !== ws ? ws : null;
}
function vReview(ws) {
  const we = addDays(ws, 6), inW = x => x.date >= ws && x.date <= we;
  const runs = S.runs.filter(inW), lifts = S.lifts.filter(inW), km = sum(runs, r => r.km);
  const planR = ORDER.filter(k => S.plan[k]?.type === 'lauf').length, planL = ORDER.filter(k => S.plan[k]?.type === 'kraft').length;
  const chores = sum(S.chores, c => arr(c.hist).filter(x => x >= ws && x <= we).length);
  const days = Object.values(S.daysRecent).filter(x => x.date >= ws && x.date <= we && arr(x.entries).length);
  const avgK = days.length ? Math.round(sum(days, x => sum(arr(x.entries), e => e.kcal)) / days.length) : 0;
  const avgP = days.length ? Math.round(sum(days, x => sum(arr(x.entries), e => e.p)) / days.length) : 0;
  const goodRuns = runs.length >= planR, goodLifts = lifts.length >= planL;
  return `<section class="card review"><div class="card-h"><span class="tag"><span class="ti" style="--m:var(--today)">${ICON.heute}</span>Deine Woche · KW ${isoWeek(ws)}</span></div>
    <p style="margin:0 0 10px;font-size:17px;font-weight:600">${goodRuns && goodLifts ? 'Starke Woche, alle Trainings geschafft! 💪' : runs.length + lifts.length ? 'Gute Woche. Da geht nächste Woche noch was.' : 'Neue Woche, neuer Anlauf.'}</p>
    <div class="stats" style="grid-template-columns:1fr 1fr">
      <div class="stat"><div class="k">Läufe</div><div class="v">${runs.length}/${planR} <small>${fmt(km, 1)} km</small></div></div>
      <div class="stat"><div class="k">Krafttraining</div><div class="v">${lifts.length}/${planL}</div></div>
      <div class="stat"><div class="k">Haushalt erledigt</div><div class="v">${chores} <small>Aufgaben</small></div></div>
      <div class="stat"><div class="k">Ø pro Tag</div><div class="v">${fmt(avgK)} <small>kcal · ${fmt(avgP)} g E</small></div></div>
    </div>
    <button class="btn wide" style="margin-top:12px" data-act="review-done" data-v="${ws}">Woche abschließen</button></section>`;
}

/* --- Einkauf --- */
function vShop() {
  if (S.sub.shop === 'vorrat') return vPantry();
  const open = S.shop.filter(i => !i.done).sort((a,b) => (a.ts||0) - (b.ts||0));
  const done = S.shop.filter(i => i.done).sort((a,b) => (b.doneAt||0) - (a.doneAt||0));
  const sug = shopSuggest(S.shop.map(i => i.name)).slice(0, 16);
  const row = i => `<div class="item ${i.done ? 'done':''}" data-sr="shop-toggle" data-srl="${i.done ? 'Zurück' : 'Im Wagen'}" data-sl="shop-del" data-id="${i.id}"><button class="check ${i.done ? 'on':''}" data-act="shop-toggle" data-id="${i.id}" aria-label="${esc(i.name)} ${i.done ? 'wieder offen' : 'abhaken'}">${ICON.check}</button><button class="main" data-act="shop-toggle" data-id="${i.id}"><div class="t">${esc(i.name)}</div>${i.auto ? `<div class="s">Kochplan · für ${arr(i.days).map(d => esc(parseISO(d).toLocaleDateString('de-DE', {weekday:'short'}))).join(' und ')}</div>` : ''}</button><button class="x" data-act="shop-del" data-id="${i.id}" aria-label="${esc(i.name)} löschen">×</button></div>`;
  return `<div class="stack">
    ${autoShopCard()}
    <section class="card"><div class="card-h"><h2>Schnell hinzufügen</h2></div><div class="qchips">${sug.map(n => `<button class="qc" data-act="shop-quick" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div>
      <details class="more" style="margin-top:12px"><summary>Etwas anderes eintippen</summary><form class="addbar" data-form="shop"><input id="shop-in" name="item" placeholder="z. B. Backpapier" autocomplete="off" enterkeyhint="done"><button class="btn acc" type="submit">Hinzufügen</button></form></details></section>
    ${open.length ? `<section class="card"><div class="card-h"><h2>Auf der Liste · ${open.length}</h2></div><div class="list">${open.map(row).join('')}</div></section>` : empty('Alles eingekauft', 'Tippe oben auf Artikel. Was du oft kaufst, rutscht automatisch nach vorne.')}
    ${done.length ? `<section class="card"><div class="card-h"><h2>Im Wagen · ${done.length}</h2><button class="link" data-act="shop-clear">Entfernen</button></div><div class="list">${done.map(row).join('')}</div><button class="btn sm acc wide" style="margin-top:10px" data-act="shop-to-pantry">Gekauftes in den Vorrat legen</button></section>` : ''}
  </div>`;
}

/* --- Training --- */
/* ---------- Garmin: Training ---------- */
const GPLAN = [
  ['2026-12-07','kraft','Kraft · Ganzkörper 45 min','Kniebeuge, Kreuzheben, Rudern, Liegestütz, Rumpf. 3 Sätze à 8 bis 10.'],
  ['2026-12-08','lauf','Intervalle · 6 × 400 m','2 km einlaufen, 6 × 400 m in 1:42 bis 1:46, je 200 m Trabpause, 1,5 km auslaufen. Ca. 6,5 km.'],
  ['2026-12-09','ruhe','Ruhetag','Spazieren oder 15 min Mobility.'],
  ['2026-12-10','lauf','Locker · 6 km','Komplett in Zone 2. Lieber langsamer, auch wenn es sich zu leicht anfühlt.'],
  ['2026-12-11','kraft','Kraft · Beine und Rumpf 40 min','Ausfallschritte, Step-ups, Wadenheben, Hüftheben, Seitstütz.'],
  ['2026-12-12','ruhe','Ruhetag',''],
  ['2026-12-13','lauf','Langer Lauf · 9 km','Zone 2, ruhig und gleichmäßig.'],
  ['2026-12-14','kraft','Kraft · Ganzkörper 45 min','Wie letzte Woche, Gewicht leicht steigern.'],
  ['2026-12-15','lauf','Tempo · 3 × 8 min','2 km einlaufen, 3 × 8 min im Tempobereich (Zone 4), je 2 min Trab, 1,5 km auslaufen. Ca. 8 km.'],
  ['2026-12-16','ruhe','Ruhetag','Spazieren oder Mobility.'],
  ['2026-12-17','lauf','Locker · 7 km + Steigerungen','Zone 2, am Ende 4 × 20 s locker schneller werden.'],
  ['2026-12-18','kraft','Kraft · Beine und Rumpf 40 min','Wie letzte Woche, eine Wiederholung mehr.'],
  ['2026-12-19','ruhe','Ruhetag',''],
  ['2026-12-20','lauf','Langer Lauf · 11 km','Zone 2. Die letzten 2 km dürfen etwas flotter sein.'],
  ['2026-12-21','kraft','Kraft · Ganzkörper 30 min','Leichter als sonst, 2 Sätze.'],
  ['2026-12-22','lauf','Fahrtspiel · 6 km','Locker laufen, darin 6 × 1 min zügig nach Gefühl, je 1 min locker.'],
  ['2026-12-23','ruhe','Ruhetag',''],
  ['2026-12-24','lauf','Locker · 5 km','Heiligabend-Runde, ganz entspannt in Zone 2.'],
  ['2026-12-25','ruhe','Ruhetag','Weihnachten genießen.'],
  ['2026-12-26','ruhe','Ruhetag','Gern ein langer Spaziergang.'],
  ['2026-12-27','lauf','Langer Lauf · 8 km','Zone 2, locker.'],
  ['2026-12-28','kraft','Kraft · Ganzkörper 45 min','Zurück auf 3 Sätze.'],
  ['2026-12-29','lauf','Intervalle · 5 × 1000 m','2 km einlaufen, 5 × 1 km in 4:15 bis 4:20 min/km, je 2 min Trab, 1,5 km auslaufen. Ca. 9 km.'],
  ['2026-12-30','ruhe','Ruhetag',''],
  ['2026-12-31','lauf','Locker · 6 km','Silvesterlauf in Zone 2.'],
  ['2027-01-01','kraft','Kraft · Rumpf 30 min','Leicht, nur Rumpf und Mobility.'],
  ['2027-01-02','ruhe','Ruhetag','Frisch werden für den Test.'],
  ['2027-01-03','lauf','5-km-Test','2 km einlaufen, 5 km so schnell wie gleichmäßig möglich, 1,5 km auslaufen. Ziel: schneller als deine Garmin-Prognose (zuletzt 21:26).']
];
const GWEEKS = [['Woche 1 · 07. bis 13.12.','Aufbau · ca. 22 km'],['Woche 2 · 14. bis 20.12.','Aufbau · ca. 26 km'],['Woche 3 · 21. bis 27.12.','Entlastung · ca. 19 km'],['Woche 4 · 28.12. bis 03.01.','Leistung · ca. 24 km']];
const G = {status:'loading', acts:[], at:0, d:{}, tips:{}};
let gTipEl = null;
const gKind = t => /running/.test(t) ? 'run' : /strength/.test(t) ? 'str' : 'oth';
const G_ART = {running:'Laufen', treadmill_running:'Laufband', trail_running:'Trail', strength_training:'Krafttraining', indoor_cycling:'Indoor-Rad', cycling:'Radfahren', walking:'Gehen', hiking:'Wandern', lap_swimming:'Schwimmen'};
const gArt = t => G_ART[t] || String(t || 'Aktivität').replace(/_/g, ' ');
const gByDay = () => { const m = {}; G.acts.forEach(a => (m[a.date] ||= []).push(a)); Object.values(m).forEach(l => l.sort((a, b) => a.time.localeCompare(b.time))); return m; };
const gDur = s => { const m = Math.round((s || 0) / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
const gLine = a => [gDur(a.sec), a.km ? fmt(a.km, 1) + ' km' : '', a.km && a.sec ? pace(a.sec, a.km) + ' min/km' : '', a.hr ? 'Ø ' + a.hr + ' bpm' : ''].filter(Boolean).join(' · ');
function gStatus(p, by) {
  const t = today(), acts = by[p[0]] || [];
  if (p[1] === 'ruhe') return {k:'ruhe', l: p[0] === t ? 'Ruhetag' : ''};
  const done = acts.some(a => gKind(a.type) === (p[1] === 'lauf' ? 'run' : 'str'));
  if (done) return {k:'done', l:'erledigt'};
  if (G.status !== 'ok') return {k:'', l:''};
  if (p[0] === t) return {k:'now', l:'noch offen'};
  if (p[0] < t) return {k:'miss', l:'ausgelassen'};
  return {k:'', l:'geplant'};
}
const gPlanToday = () => GPLAN.find(p => p[0] === today()) || null;
function gTodayBody(p) {
  const s = gStatus(p, gByDay());
  const pill = s.k === 'done' ? '<span class="pill solid">erledigt</span>' : s.k === 'ruhe' ? '<span class="pill">Ruhetag</span>' : s.k === 'now' ? '<span class="pill acc">noch offen</span>' : '';
  return `<div class="item" style="padding-top:0;border:0"><div class="main"><div class="t" style="font-size:18px">${esc(p[2])}</div>${p[3] ? `<div class="s">${esc(p[3])}</div>` : ''}</div>${pill}</div>`;
}
function gDayHtml(d) {
  return (gByDay()[d] || []).map(a => `<div class="gsum"><span class="gdot ${gKind(a.type)}"></span><div style="min-width:0"><div class="t">${esc(gArt(a.type))} · ${esc(a.name)}</div><div class="s">${esc(a.time)} Uhr · ${esc(gLine(a))}${a.kcal ? ' · ' + fmt(a.kcal) + ' kcal' : ''}</div></div></div>`).join('');
}
function gStats() {
  if (G.status !== 'ok') return '';
  const t = today(), ws = mondayOf(t), wk = G.acts.filter(a => a.date >= ws && a.date <= t);
  const km = sum(wk.filter(a => gKind(a.type) === 'run'), a => a.km);
  const by = gByDay(), due = GPLAN.filter(p => p[0] >= ws && p[0] <= t && p[1] !== 'ruhe'), done = due.filter(p => gStatus(p, by).k === 'done').length;
  return `<div class="stats">
    <div class="stat"><div class="k">Einheiten · Woche</div><div class="v">${wk.length}</div></div>
    <div class="stat"><div class="k">Gelaufen · Woche</div><div class="v">${fmt(km, 1)} <small>km</small></div></div>
    <div class="stat"><div class="k">Plan diese Woche</div><div class="v">${done} <small>von ${due.length}</small></div></div>
    <div class="stat"><div class="k">Einheiten · 4 Wochen</div><div class="v">${G.acts.filter(a => a.date >= addDays(t, -27)).length}</div></div></div>`;
}
function gCalView() {
  if (G.status !== 'ok') return '';
  const t = today(), first = addDays(t, -27), start = mondayOf(first), stop = addDays(mondayOf(t), 6), by = gByDay();
  let cells = '';
  for (let d = start; d <= stop; d = addDays(d, 1)) {
    const acts = by[d] || [], kinds = [...new Set(acts.map(a => gKind(a.type)))];
    const cls = ['gday', d === t ? 'gtoday' : '', d > t ? 'gfut' : '', d < first ? 'gout' : '', ...kinds.map(k => 'g-' + k)].filter(Boolean).join(' ');
    const dt = parseISO(d), lab = dt.getDate() + '.' + (dt.getDate() === 1 || d === start ? (dt.getMonth() + 1) + '.' : '');
    const chips = acts.map(a => `<span class="gchip ${gKind(a.type)}">${a.km ? fmt(a.km, 0) + ' km' : gKind(a.type) === 'str' ? 'Kraft' : esc(gArt(a.type))}</span>`).join('');
    cells += acts.length
      ? `<button type="button" class="${cls}" data-act="g-day" data-v="${d}" data-gday="${d}" aria-label="${esc(fDateLong(d))}, ${acts.length} ${acts.length > 1 ? 'Einheiten' : 'Einheit'}"><span class="gnum">${lab}</span>${chips}</button>`
      : `<div class="${cls}"><span class="gnum">${lab}</span></div>`;
  }
  return `<section class="card"><div class="card-h"><h2>Trainingskalender · 4 Wochen</h2></div>
    <div class="glegend"><span><i class="gdot run"></i>Laufen</span><span><i class="gdot str"></i>Kraft</span><span><i class="gdot oth"></i>Sonstiges</span></div>
    <div class="gcal"><span>Mo</span><span>Di</span><span>Mi</span><span>Do</span><span>Fr</span><span>Sa</span><span>So</span>${cells}</div>
    <p class="muted small" style="margin:10px 0 0">Fahre über einen Trainingstag oder tippe ihn an, dann siehst du die Zusammenfassung.</p></section>`;
}
function gPlanView() {
  const t = today(), by = gByDay(), end = GPLAN[GPLAN.length - 1][0];
  const intro = `<section class="card"><div class="card-h"><h2>Ziel: 10 km schneller</h2></div><p class="small" style="margin:0">4 Wochen nach der Faustregel <b>80 % locker, 20 % hart</b>. Locker heißt Zone 2 (116 bis 135 bpm), Tempo heißt Zone 4 (155 bis 174 bpm). Erledigte Einheiten hakt Tagwerk automatisch ab, sobald sie in Garmin stehen.</p>${t > end ? '<p class="note" style="margin:10px 0 0">Dieser Plan ist abgeschlossen. Sag Claude Bescheid, dann kommt der nächste Block.</p>' : ''}</section>`;
  return intro + GWEEKS.map((w, i) => `<section class="card"><div class="card-h"><h2>${esc(w[0])}</h2><span class="pill">${esc(w[1])}</span></div><div class="list">${GPLAN.slice(i * 7, i * 7 + 7).map(p => {
    const s = gStatus(p, by), pc = s.k === 'done' ? 'solid' : s.k === 'now' ? 'acc' : '';
    return `<div class="item gp gp-${p[1]} ${p[0] === t ? 'gp-today' : ''}"><span class="daylabel">${WD[parseISO(p[0]).getDay()]}</span><div class="main"><div class="t">${esc(p[2])}</div><div class="s">${esc(fDate(p[0]))}${p[3] ? ' · ' + esc(p[3]) : ''}</div></div>${s.l ? `<span class="pill ${pc}">${s.l}</span>` : ''}</div>`;
  }).join('')}</div></section>`).join('');
}
function gListView() {
  if (G.status !== 'ok') return '';
  if (!G.acts.length) return empty('Keine Einheiten', 'In den letzten Wochen steht nichts in Garmin.');
  return `<section class="card"><div class="card-h"><h2>Aus Garmin · letzte Wochen</h2></div><div class="list">${G.acts.map(a => `<div class="item"><span class="gdot ${gKind(a.type)}" style="margin-top:0"></span><button class="main" data-act="g-day" data-v="${esc(a.date)}"><div class="t">${esc(a.name || gArt(a.type))}</div><div class="s">${esc(fDate(a.date))}, ${esc(a.time)} Uhr · ${esc(gLine(a))}</div></button><span class="muted">›</span></div>`).join('')}</div></section>`;
}
function gDaySheet(d) {
  if (gTipEl) gTipEl.hidden = true;
  const p = GPLAN.find(x => x[0] === d);
  sheet(fDateLong(d), `<div class="stack" style="gap:12px">${gDayHtml(d) || '<p class="muted small" style="margin:0">An diesem Tag steht keine Einheit in Garmin.</p>'}${p ? `<p class="note" style="margin:0">Im Plan: <b>${esc(p[2])}</b></p>` : ''}</div>`, {mod:'train', submit:''});
}
document.addEventListener('pointerover', e => {
  const c = e.target.closest?.('[data-gday]');
  if (!c || e.pointerType !== 'mouse') return;
  if (!gTipEl) { gTipEl = document.createElement('div'); gTipEl.className = 'gtip'; gTipEl.setAttribute('role', 'tooltip'); document.body.appendChild(gTipEl); }
  gTipEl.innerHTML = `<b>${esc(fDateLong(c.dataset.gday))}</b>${gDayHtml(c.dataset.gday)}`;
  gTipEl.hidden = false;
  const r = c.getBoundingClientRect(), w = gTipEl.offsetWidth, h = gTipEl.offsetHeight;
  const x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  let y = r.top - h - 8; if (y < 8) y = r.bottom + 8;
  gTipEl.style.left = x + 'px'; gTipEl.style.top = y + 'px';
});
document.addEventListener('pointerout', e => { const c = e.target.closest?.('[data-gday]'); if (c && gTipEl && !c.contains(e.relatedTarget)) gTipEl.hidden = true; });


/* ---------- Garmin-Dashboard komplett ---------- */
const GSTUFE = {PRIME:'optimal', HIGH:'hoch', MODERATE:'mittel', LOW:'niedrig', POOR:'gering'};
const GSTAT = {PRODUCTIVE:'Produktiv', MAINTAINING:'Erhaltend', RECOVERY:'Erholung', UNPRODUCTIVE:'Unproduktiv', DETRAINING:'Leistungsabbau', PEAKING:'Höchstform', OVERREACHING:'Überlastung', STRAINED:'Angespannt', NO_STATUS:'Kein Status'};
const GHRV = {BALANCED:'ausgeglichen', UNBALANCED:'unausgeglichen', LOW:'niedrig', POOR:'schwach', NONE:'wird kalibriert'};
const GC = {c0:'#339af0', c1:'#845ef7', c2:'#20c997', c3:'#f06595', ok:'#2fa84f', warn:'#f2a100', bad:'#e8453c', mute:'#b8b4c0'};
const byD = (a, b) => String(a.datum).localeCompare(String(b.datum));
const arrOf = a => Array.isArray(a) ? a : (a ? [a] : []);
const gNum = v => v == null || v === '' || !isFinite(+v) ? null : +v;
const gv = k => G.d[k]?.status === 'ok' ? G.d[k].v : null;
function gBox(k, fn) {
  const sl = G.d[k];
  if (sl?.status === 'ok' && sl.v) return fn(sl.v);
  if (!sl || sl.status === 'loading') return '<div class="gload"></div>';
  return '<p class="muted small" style="margin:0">Konnte nicht aus Garmin geladen werden.</p>';
}

/* --- Tooltip --- */
let gTipN = 0;
function gTip(title, lines) { const k = 't' + (++gTipN); G.tips[k] = {title, lines}; return k; }
function gTipBox() { if (!gTipEl) { gTipEl = document.createElement('div'); gTipEl.className = 'gtip'; gTipEl.setAttribute('role', 'tooltip'); document.body.appendChild(gTipEl); } return gTipEl; }
function gShowTip(el, html) {
  const tip = gTipBox(); tip.innerHTML = html; tip.hidden = false;
  const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
  const x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  let y = r.top - h - 8; if (y < 8) y = r.bottom + 8;
  tip.style.left = x + 'px'; tip.style.top = y + 'px';
}
const gTipHtml = t => `<b>${esc(t.title)}</b>${t.lines.filter(Boolean).map(l => `<span>${esc(l)}</span>`).join('')}`;
document.addEventListener('pointerover', e => { const c = e.target.closest?.('[data-tipk]'); if (!c || e.pointerType !== 'mouse') return; const t = G.tips[c.dataset.tipk]; if (t) gShowTip(c, gTipHtml(t)); });
document.addEventListener('pointerout', e => { const c = e.target.closest?.('[data-tipk]'); if (c && gTipEl && !c.contains(e.relatedTarget)) gTipEl.hidden = true; });
document.addEventListener('click', e => {
  const c = e.target.closest?.('[data-tipk]');
  if (c) { const t = G.tips[c.dataset.tipk]; if (t) { gShowTip(c, gTipHtml(t)); clearTimeout(G.tipT); G.tipT = setTimeout(() => { if (gTipEl) gTipEl.hidden = true; }, 3500); } }
  else if (gTipEl && !e.target.closest?.('[data-gday]')) gTipEl.hidden = true;
});

/* --- Diagramme (SVG) --- */
const gShort = d => { const x = parseISO(d); return x.getDate() + '.' + (x.getMonth() + 1) + '.'; };
const gDay = d => parseISO(d).toLocaleDateString('de-DE', {weekday:'short', day:'numeric', month:'short'});
function gNice(lo, hi, n = 4) {
  if (!(hi > lo)) hi = lo + 1;
  const st0 = (hi - lo) / n, mag = 10 ** Math.floor(Math.log10(st0)), r = st0 / mag, step = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * mag;
  return {lo: Math.floor(lo / step + 1e-9) * step, hi: Math.ceil(hi / step - 1e-9) * step, step};
}
function gPath(pts) {
  const n = pts.length; if (!n) return ''; if (n === 1) return `M${pts[0][0]},${pts[0][1]}`;
  const dx = [], s = [], m = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; s[i] = (pts[i + 1][1] - pts[i][1]) / dx[i]; }
  m[0] = s[0]; m[n - 1] = s[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = s[i - 1] * s[i] <= 0 ? 0 : 3 * (dx[i - 1] + dx[i]) / ((2 * dx[i] + dx[i - 1]) / s[i - 1] + (dx[i] + 2 * dx[i - 1]) / s[i]);
  const f = v => v.toFixed(1);
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) { const h = dx[i] / 3; d += `C${f(pts[i][0] + h)},${f(pts[i][1] + m[i] * h)} ${f(pts[i + 1][0] - h)},${f(pts[i + 1][1] - m[i + 1] * h)} ${f(pts[i + 1][0])},${f(pts[i + 1][1])}`; }
  return d;
}
let gGrad = 0;
function gChart(o) {
  const rows = o.rows || [];
  if (!rows.length) return '<p class="muted small" style="margin:0">Noch keine Daten.</p>';
  const W = 340, H = o.h || 170, L = o.L || 34, R = o.R || 12, T = 12, B = 22, n = rows.length, bw = (W - L - R) / n;
  const cx = i => L + bw * (i + .5);
  let lo = o.yMin, hi = o.yMax;
  if (lo == null || hi == null) {
    const vals = [];
    o.layers.forEach(ly => rows.forEach(r => {
      if (ly.type === 'stack') vals.push(sum(ly.keys, k => num(r[k.key])));
      else if (ly.type === 'range') vals.push(r[ly.a], r[ly.b]);
      else { const v = r[ly.key]; if (v != null) vals.push(ly.neg ? -num(v) : num(v)); }
    }));
    (o.refs || []).forEach(rf => vals.push(rf.v));
    const fv = vals.filter(v => v != null && isFinite(v)); if (!fv.length) return '<p class="muted small" style="margin:0">Noch keine Daten.</p>';
    const a = Math.min(...fv), b = Math.max(...fv), pad = (b - a) * .12 || 1;
    if (lo == null) lo = o.zero ? Math.min(0, a) : a - pad;
    if (hi == null) hi = o.zero && b <= 0 ? 0 : b + pad;
  }
  const nice = gNice(lo, hi); if (o.yMin == null) lo = nice.lo; if (o.yMax == null) hi = nice.hi;
  const y = v => o.invert ? T + (H - T - B) * (v - lo) / (hi - lo) : T + (H - T - B) * (1 - (v - lo) / (hi - lo));
  const yf = o.yFmt || (v => fmt(v));
  let defs = '', g = '';
  (o.bands || []).forEach(b => { g += `<rect x="${L}" width="${W - L - R}" y="${Math.min(y(b.from), y(b.to)).toFixed(1)}" height="${Math.abs(y(b.from) - y(b.to)).toFixed(1)}" fill="${b.color}" opacity="${b.op || .1}" rx="4"/>`; });
  for (let v = nice.lo; v <= nice.hi + 1e-9; v += nice.step) { if (v < lo - 1e-9 || v > hi + 1e-9) continue; const yy = y(v).toFixed(1); g += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" class="ggrid"/><text x="${L - 6}" y="${(+yy + 3.2).toFixed(1)}" text-anchor="end" class="gax">${esc(yf(v))}</text>`; }
  const every = Math.max(1, Math.ceil(n / 6));
  rows.forEach((r, i) => { if ((n - 1 - i) % every === 0) g += `<text x="${cx(i).toFixed(1)}" y="${H - 6}" text-anchor="middle" class="gax">${esc((o.xFmt || gShort)(r[o.x]))}</text>`; });
  const base = y(Math.max(lo, Math.min(hi, 0)));
  o.layers.forEach(ly => {
    if (ly.type === 'bar') {
      const w = bw * (ly.w || .62);
      rows.forEach((r, i) => { const v = r[ly.key]; if (v == null) return; const vv = ly.neg ? -num(v) : num(v), y1 = y(vv), top = Math.min(y1, base), h = Math.max(1.5, Math.abs(y1 - base));
        g += `<rect x="${(cx(i) - w / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(4, w / 2).toFixed(1)}" fill="${ly.colorFn ? ly.colorFn(r) : ly.color}" opacity="${ly.op || 1}"/>`; });
    } else if (ly.type === 'stack') {
      const w = bw * (ly.w || .62);
      rows.forEach((r, i) => { let acc = 0; ly.keys.forEach((k, j) => { const v = num(r[k.key]); if (v <= 0) return; const y0 = y(acc), y1 = y(acc + v); acc += v;
        g += `<rect x="${(cx(i) - w / 2).toFixed(1)}" y="${Math.min(y0, y1).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(1, Math.abs(y0 - y1) - 1).toFixed(1)}" rx="2.5" fill="${k.color}"/>`; }); });
    } else if (ly.type === 'range') {
      const w = bw * (ly.w || .5);
      rows.forEach((r, i) => { if (r[ly.a] == null || r[ly.b] == null) return; const y0 = y(r[ly.a]), y1 = y(r[ly.b]);
        g += `<rect x="${(cx(i) - w / 2).toFixed(1)}" y="${Math.min(y0, y1).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(w, Math.abs(y1 - y0)).toFixed(1)}" rx="${(w / 2).toFixed(1)}" fill="url(#gg${gGrad + 1})"/>`; });
      gGrad++; defs += `<linearGradient id="gg${gGrad}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${ly.c1}"/><stop offset="1" stop-color="${ly.c2}"/></linearGradient>`;
    } else {
      const segs = []; let cur = [];
      rows.forEach((r, i) => { const v = r[ly.key]; if (v == null) { if (cur.length) segs.push(cur); cur = []; } else cur.push([cx(i), y(num(v)), r]); });
      if (cur.length) segs.push(cur);
      if (ly.area) { gGrad++; defs += `<linearGradient id="gg${gGrad}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${ly.color}" stop-opacity=".32"/><stop offset="1" stop-color="${ly.color}" stop-opacity="0"/></linearGradient>`; }
      segs.forEach(sg => {
        const p = gPath(sg.map(q => [q[0], q[1]]));
        if (ly.area && sg.length > 1) g += `<path d="${p}L${sg[sg.length - 1][0].toFixed(1)},${(H - B).toFixed(1)}L${sg[0][0].toFixed(1)},${(H - B).toFixed(1)}Z" fill="url(#gg${gGrad})"/>`;
        g += `<path d="${p}" fill="none" stroke="${ly.color}" stroke-width="${ly.width || 2.2}" stroke-linecap="round" stroke-linejoin="round" ${ly.dash ? `stroke-dasharray="${ly.dash}"` : ''} opacity="${ly.op || 1}"/>`;
        if (ly.dots) sg.forEach(q => { if (typeof ly.dots === 'function' && !ly.dots(q[2])) return; g += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${ly.r || 3}" fill="${ly.dotColor ? ly.dotColor(q[2]) : ly.color}" style="stroke:var(--dotline,#0e1218)" stroke-width="1.2"/>`; });
      });
    }
  });
  (o.refs || []).forEach(rf => { const yy = y(rf.v).toFixed(1); g += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" class="gref"/>${rf.label ? `<text x="${W - R}" y="${(+yy - 4).toFixed(1)}" text-anchor="end" class="gax gref-l">${esc(rf.label)}</text>` : ''}`; });
  if (o.tip) rows.forEach((r, i) => { const t = o.tip(r); g += `<rect class="gcol" x="${(L + bw * i).toFixed(1)}" y="${T}" width="${bw.toFixed(1)}" height="${H - T - B}" data-tipk="${gTip(t[0], t[1])}"/>`; });
  const leg = o.legend ? `<div class="gleg">${o.legend.map(l => `<span><i style="background:${l[1]}"></i>${esc(l[0])}</span>`).join('')}</div>` : '';
  return `<svg class="gsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || '')}"><defs>${defs}</defs>${g}</svg>${leg}`;
}
function gSpark(vals, color) {
  const v = vals.filter(x => x != null); if (v.length < 2) return '';
  const W = 120, H = 30, lo = Math.min(...v), hi = Math.max(...v), r = hi - lo || 1;
  const pts = v.map((x, i) => [2 + (W - 4) * i / (v.length - 1), H - 3 - (H - 6) * (x - lo) / r]);
  return `<svg class="gspark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${gPath(pts)}" fill="none" stroke="${color}" stroke-width="1.8" vector-effect="non-scaling-stroke"/></svg>`;
}
function gRing(score, color) {
  const r = 50, C = 2 * Math.PI * r, p = Math.max(0, Math.min(1, (score || 0) / 100));
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${r}" fill="none" stroke="rgba(148,163,184,.15)" stroke-width="11"/><circle cx="60" cy="60" r="${r}" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - p)).toFixed(1)}" class="gringarc"/></svg>`;
}
function gGauge(v) {
  const W = 240, r = 92, cxp = 120, cyp = 108, max = 2, a = x => Math.PI * (1 - Math.min(max, Math.max(0, x)) / max);
  const arc = (x0, x1, c) => { const p0 = [cxp + r * Math.cos(a(x0)), cyp - r * Math.sin(a(x0))], p1 = [cxp + r * Math.cos(a(x1)), cyp - r * Math.sin(a(x1))]; return `<path d="M${p0[0].toFixed(1)},${p0[1].toFixed(1)}A${r},${r} 0 0 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)}" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="round"/>`; };
  const na = a(v), nx = cxp + (r - 20) * Math.cos(na), ny = cyp - (r - 20) * Math.sin(na);
  return `<svg class="gsvg" viewBox="0 0 ${W} 128" style="max-width:300px;margin:0 auto" role="img" aria-label="Tacho: Belastungsverhältnis ${esc(fmt(v, 1))}">${arc(0.02, 0.78, '#339af0')}${arc(0.82, 1.48, '#2fa84f')}${arc(1.52, 1.98, '#e8453c')}<line x1="${cxp}" y1="${cyp}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="${cxp}" cy="${cyp}" r="6" fill="currentColor"/><text x="${cxp - r}" y="${cyp + 18}" text-anchor="middle" class="gax">0</text><text x="${cxp}" y="${cyp - r - 12}" text-anchor="middle" class="gax">1,0</text><text x="${cxp + r}" y="${cyp + 18}" text-anchor="middle" class="gax">2,0</text></svg>`;
}
const gCard = (title, note, body, wide) => `<section class="card${wide ? ' gwide' : ''}"><div class="card-h"><h2>${title}</h2></div>${note ? `<p class="gsub">${note}</p>` : ''}${body}</section>`;
const gHM = ms => { if (!ms) return null; const d = new Date(+ms); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); };
const scoreCol = s => s >= 80 ? GC.ok : s >= 60 ? GC.warn : GC.bad;

/* --- Kennzahlen --- */
function gKpi() {
  const avg = (a, k) => { const v = a.map(x => x[k]).filter(x => x != null && isFinite(x)); return v.length ? sum(v, x => x) / v.length : null; };
  const s = gv('schlaf') || [], s7 = s.slice(-7), sp = s.slice(-14, -7);
  const t = (gv('tage') || []).filter(d => d.voll), t7 = t.slice(-7), tp = t.slice(-14, -7);
  const h = (gv('hrv') || []).filter(x => x.woche != null), hl = h[h.length - 1];
  const hp = hl ? [...h].reverse().find(x => x.datum <= addDays(hl.datum, -7)) : null;
  const v = gv('vo2') || [];
  return {
    score: [avg(s7, 'score'), avg(sp, 'score')], std: [avg(s7, 'stunden'), avg(sp, 'stunden')], rhr: [avg(s7, 'rhr'), avg(sp, 'rhr')],
    steps: [avg(t7, 'schritte'), avg(tp, 'schritte')], hrv: [hl?.woche ?? null, hp?.woche ?? null], vo2: [v[v.length - 1]?.vo2 ?? null, v[0]?.vo2 ?? null]
  };
}
function gTile(label, cur, prev, dec, unit, upGood, spark, color, suffix) {
  let d = '<span class="d">&nbsp;</span>';
  if (cur != null && prev != null) { const diff = rnd(cur - prev, dec), cls = diff === 0 ? '' : (diff > 0) === upGood ? 'good' : 'bad'; d = `<span class="d ${cls}">${diff > 0 ? '▲ +' : diff < 0 ? '▼ ' : '± '}${fmt(diff, dec)}${unit ? ' ' + unit : ''} ${suffix || 'zur Vorwoche'}</span>`; }
  return `<div class="card gtile"><span class="k">${label}</span><span class="v">${cur == null ? '–' : fmt(cur, dec)}${unit && cur != null ? ` <small>${unit}</small>` : ''}</span>${d}${spark ? gSpark(spark, color) : ''}</div>`;
}

/* --- Bereiche --- */
function gUeber() {
  const k = gKpi(), s = gv('schlaf') || [], n = s[s.length - 1], h = (gv('hrv') || []).filter(x => x.nacht != null), hl = h[h.length - 1];
  const bb = gv('bb') || [], bl = bb[bb.length - 1], tg = gv('tage') || [], tl = tg[tg.length - 1], rd = gv('ready'), gp = gPlanToday();
  const sd = k.score[0] != null && k.score[1] != null ? k.score[0] - k.score[1] : null;
  const lead = k.std[0] != null ? `In den letzten 7 Nächten hast du im Schnitt <b>${fmt(k.std[0], 1)} Stunden</b> geschlafen, Schlaf-Score <b>${fmt(k.score[0])}</b>. ${sd == null ? '' : sd >= 3 ? 'Das ist <b>besser</b> als die Woche davor.' : sd <= -3 ? 'Das ist <b>schlechter</b> als die Woche davor.' : 'Das ist <b>etwa gleich</b> wie die Woche davor.'}` : 'Deine Garmin-Daten werden geladen …';
  const rs = rd?.score;
  const ring = `<div class="gring">${gRing(rs, rs >= 75 ? GC.ok : rs >= 50 ? GC.c0 : GC.warn)}<div class="in"><span class="big">${rs == null ? '–' : fmt(rs)}</span><span class="cap">Bereitschaft</span><span class="cap">${esc(GSTUFE[rd?.stufe] || '')}</span></div></div>`;
  const ph = n && n.stunden ? (() => { const parts = [[n.tief, GC.c0, 'Tief'], [n.rem, GC.c1, 'REM'], [n.leicht, GC.c2, 'Leicht'], [n.wach, GC.mute, 'Wach']].filter(p => p[0] > 0), tot = sum(parts, p => p[0]); return `<div class="gphbar">${parts.map(p => `<i style="width:${(100 * p[0] / tot).toFixed(1)}%;background:${p[1]}"></i>`).join('')}</div><div class="gleg">${parts.map(p => `<span><i style="background:${p[1]}"></i>${p[2]} ${fmt(p[0] / 3600, 1)} h</span>`).join('')}</div>`; })() : '';
  const bbw = bl?.auf != null ? Math.max(0, Math.min(100, bl.auf)) : 0;
  return `<section class="card ghero"><div style="min-width:0"><div class="eyebrow">Forerunner 265 · live aus Garmin</div><h2>Dein Tag auf einen Blick</h2><p class="glead">${lead}</p></div>${ring}</section>
  <div class="ggrid2">
    <section class="card"><div class="card-h"><h2>Letzte Nacht</h2></div><div class="gbig">${n?.stunden != null ? fmt(n.stunden, 1) : '–'}<small>Std.</small></div><div class="grow"><span>Score <b>${n?.score ?? '–'}</b></span><span><b>${gHM(n?.start) || '–'}</b> bis <b>${gHM(n?.ende) || '–'}</b></span></div>${ph}</section>
    <section class="card"><div class="card-h"><h2>Erholung</h2></div><div class="gbig">${hl?.nacht != null ? fmt(hl.nacht) : '–'}<small>ms HRV</small></div><div class="grow"><span>Status <b>${esc(GHRV[hl?.status] || hl?.status || '–')}</b></span><span>Ruhepuls <b>${n?.rhr ?? '–'}</b> bpm</span></div></section>
    <section class="card"><div class="card-h"><h2>Energie</h2></div><div class="gbig">${bl?.auf != null ? '+' + fmt(bl.auf) : '–'}<small>Body Battery geladen</small></div><div class="gbbar"><i style="width:${bbw}%"></i></div><div class="grow"><span>Schritte heute <b>${tl?.schritte != null ? fmt(tl.schritte) : '–'}</b></span></div></section>
    <section class="card"><div class="card-h"><h2>Heute im Plan</h2><button class="link" data-act="sub" data-v="plan">Zum Plan</button></div>${gp ? gTodayBody(gp) : '<p class="muted small" style="margin:0">Heute steht nichts im Plan.</p>'}</section>
  </div>
  <h2 style="margin:4px 2px -4px">Deine letzten 7 Tage</h2>
  <div class="gtiles">
    ${gTile('Schlaf-Score · Ø', k.score[0], k.score[1], 0, '', true, s.map(x => x.score), GC.c0)}
    ${gTile('Schlafdauer · Ø', k.std[0], k.std[1], 1, 'Std.', true, s.map(x => x.stunden), GC.c1)}
    ${gTile('HRV · 7-Tage-Schnitt', k.hrv[0], k.hrv[1], 0, 'ms', true, (gv('hrv') || []).map(x => x.woche), GC.c2)}
    ${gTile('Ruhepuls · Ø', k.rhr[0], k.rhr[1], 0, 'bpm', false, s.map(x => x.rhr), GC.c3)}
    ${gTile('Schritte · Ø', k.steps[0], k.steps[1], 0, '', true, (gv('tage') || []).filter(d => d.voll).map(x => x.schritte), GC.c0)}
    ${gTile('VO2max · Laufen', k.vo2[0], k.vo2[1], 1, '', true, (gv('vo2') || []).map(x => x.vo2), GC.ok, 'in 90 Tagen')}
  </div>`;
}
function gSchlaf() {
  return gCard('Schlaf-Score pro Nacht', 'Punktfarbe: grün ab 80, gelb 60 bis 79, rot unter 60.', gBox('schlaf', s => gChart({rows:s, x:'datum', yMin:0, yMax:100, h:190, bands:[{from:80, to:100, color:GC.ok, op:.08}, {from:0, to:60, color:GC.bad, op:.06}],
      layers:[{key:'score', color:GC.c0, area:true, dots:true, dotColor:r => scoreCol(r.score)}], tip:r => [gDay(r.datum), ['Score ' + (r.score ?? '–'), r.stunden != null ? fmt(r.stunden, 1) + ' h Schlaf' : '', r.wachphasen != null ? r.wachphasen + ' Wachphasen' : '']], aria:'Schlaf-Score pro Nacht'})))
  + gCard('Schlafphasen', 'Stunden pro Nacht, von unten: Tief, REM, Leicht, Wach.', gBox('schlaf', s => gChart({rows:s.map(r => ({datum:r.datum, tief:(r.tief || 0) / 3600, rem:(r.rem || 0) / 3600, leicht:(r.leicht || 0) / 3600, wach:(r.wach || 0) / 3600})), x:'datum', zero:true, h:180, yFmt:v => fmt(v) + ' h',
      layers:[{type:'stack', keys:[{key:'tief', color:GC.c0}, {key:'rem', color:GC.c1}, {key:'leicht', color:GC.c2}, {key:'wach', color:GC.mute}]}], legend:[['Tief', GC.c0], ['REM', GC.c1], ['Leicht', GC.c2], ['Wach', GC.mute]],
      tip:r => [gDay(r.datum), ['Tief ' + fmt(r.tief, 1) + ' h', 'REM ' + fmt(r.rem, 1) + ' h', 'Leicht ' + fmt(r.leicht, 1) + ' h', 'Wach ' + fmt(r.wach, 1) + ' h']], aria:'Schlafphasen pro Nacht'})))
  + gCard('Schlafrhythmus', 'Jeder Balken ist eine Nacht: oben Einschlafen, unten Aufwachen. Gestrichelt: deine typischen Zeiten.', gBox('schlaf', s => {
      const off = ms => { const d = new Date(+ms); let v = d.getUTCHours() + d.getUTCMinutes() / 60; if (v < 18) v += 24; return v - 18; };
      const lab = v => { const m = Math.round((v + 18) * 60) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
      const rows = s.filter(r => r.start && r.ende).map(r => ({datum:r.datum, a:off(r.start), b:off(r.ende), stunden:r.stunden}));
      if (!rows.length) return '<p class="muted small" style="margin:0">Noch keine Daten.</p>';
      const med = k => { const v = rows.map(r => r[k]).sort((x, y) => x - y); return v[Math.floor(v.length / 2)]; };
      const ma = med('a'), mb = med('b');
      return gChart({rows, x:'datum', invert:true, h:200, L:40, yMin:Math.floor(Math.min(...rows.map(r => r.a))) - .5, yMax:Math.ceil(Math.max(...rows.map(r => r.b))) + .5, yFmt:v => lab(v).slice(0, 2) + ':00',
        layers:[{type:'range', a:'a', b:'b', c1:GC.c1, c2:GC.c0}], refs:[{v:ma, label:'Ø ' + lab(ma)}, {v:mb, label:'Ø ' + lab(mb)}],
        tip:r => [gDay(r.datum), ['Eingeschlafen ' + lab(r.a), 'Aufgewacht ' + lab(r.b), r.stunden != null ? fmt(r.stunden, 1) + ' h Schlaf' : '']], aria:'Einschlaf- und Aufwachzeiten'});
    }));
}
function gErholung() {
  return gCard('Herzfrequenzvariabilität (HRV)', 'Der 7-Tage-Schnitt zählt mehr als einzelne Nächte. Höher heißt meist besser erholt.', gBox('hrv', h => gChart({rows:h, x:'datum', h:180,
      layers:[{key:'woche', color:GC.c0, area:true, width:2.8}, {key:'nacht', color:GC.c1, width:1.4, dash:'2 3', dots:true, r:2.6, op:.8}], legend:[['7-Tage-Schnitt', GC.c0], ['Einzelne Nacht', GC.c1]],
      tip:r => [gDay(r.datum), ['7-Tage-Schnitt ' + (r.woche ?? '–') + ' ms', 'Nacht ' + (r.nacht ?? '–') + ' ms']], aria:'HRV-Verlauf'})))
  + gCard('Ruhepuls in der Nacht', 'Ein sinkender Ruhepuls spricht für gute Form und Erholung.', gBox('schlaf', s => gChart({rows:s, x:'datum', h:160,
      layers:[{key:'rhr', color:GC.c3, area:true, dots:true, r:2.4}], tip:r => [gDay(r.datum), ['Ruhepuls ' + (r.rhr ?? '–') + ' bpm']], aria:'Ruhepuls pro Nacht'})))
  + gCard('Body Battery', 'Nach oben aufgeladen, nach unten verbraucht.', gBox('bb', b => gChart({rows:b, x:'datum', h:180, zero:true,
      layers:[{type:'bar', key:'auf', color:GC.c0}, {type:'bar', key:'ab', color:GC.mute, neg:true}], legend:[['Aufgeladen', GC.c0], ['Verbraucht', GC.mute]],
      tip:r => [gDay(r.datum), ['Aufgeladen +' + (r.auf ?? '–'), 'Verbraucht -' + (r.ab ?? '–')]], aria:'Body Battery pro Tag'})))
  + gCard('Stress pro Woche', 'Garmin-Skala 0 bis 100. Bis 25 gilt als entspannt, darüber gelb.', gBox('stress', st => gChart({rows:st, x:'datum', h:160, zero:true, refs:[{v:25, label:'entspannt bis 25'}],
      layers:[{type:'bar', key:'stress', w:.5, colorFn:r => r.stress > 25 ? GC.warn : GC.c0}], tip:r => ['Woche ab ' + gDay(r.datum), ['Ø Stress ' + (r.stress ?? '–')]], aria:'Stress pro Woche'})));
}
function gTraining() {
  const st = gv('status'), t = today(), a7 = G.acts.filter(a => a.date >= addDays(t, -6));
  const km7 = sum(a7.filter(a => gKind(a.type) === 'run'), a => a.km), h7 = sum(a7, a => a.sec) / 3600;
  const fb = st?.feedback ? (GSTAT[String(st.feedback).replace(/_[0-9]+$/, '')] || st.feedback) : '–';
  return gStats() + gCalView()
  + gCard('Trainingsbelastung', 'Verhältnis akute (7 Tage) zu chronischer Last (28 Tage). Grün ist der optimale Bereich.', gBox('status', s => `${s.ratio != null ? gGauge(s.ratio) : ''}<div class="gbig" style="text-align:center">${s.ratio != null ? fmt(s.ratio, 1) : '–'}</div><p class="muted small" style="text-align:center;margin:2px 0 12px">Status laut Garmin: <b style="color:var(--fg)">${esc(fb)}</b></p>
      <div class="stats"><div class="stat"><div class="k">Akute Last</div><div class="v">${s.akut != null ? fmt(s.akut) : '–'}</div></div><div class="stat"><div class="k">Chronische Last</div><div class="v">${s.chron != null ? fmt(s.chron) : '–'}</div></div><div class="stat"><div class="k">Gelaufen · 7 Tage</div><div class="v">${fmt(km7, 1)} <small>km</small></div></div><div class="stat"><div class="k">Trainingszeit · 7 Tage</div><div class="v">${fmt(h7, 1)} <small>Std.</small></div></div></div>`))
  + gCard('VO2max · 90 Tage', 'Punkte sind neue Messungen nach einem Lauf.', gBox('vo2', v => gChart({rows:v, x:'datum', h:160, yFmt:x => fmt(x, 1),
      layers:[{key:'vo2', color:GC.ok, area:true, dots:r => r.neu, r:3}], tip:r => [gDay(r.datum), ['VO2max ' + fmt(r.vo2, 1), r.neu ? 'neue Messung' : 'letzter Wert übernommen']], aria:'VO2max-Verlauf'})))
  + gCard('Schritte pro Tag', 'Farbig an Tagen mit mindestens 10.000 Schritten.', gBox('tage', d => gChart({rows:d.filter(x => x.voll), x:'datum', h:160, zero:true, yFmt:v => v >= 1000 ? fmt(v / 1000) + 'k' : fmt(v), refs:[{v:10000, label:'10.000'}],
      layers:[{type:'bar', key:'schritte', colorFn:r => r.schritte >= 10000 ? GC.c0 : GC.mute}], tip:r => [gDay(r.datum), [fmt(r.schritte) + ' Schritte', r.kcal != null ? fmt(r.kcal) + ' kcal aktiv' : '']], aria:'Schritte pro Tag'})));
}
function gZonen() {
  const z = gv('zonen'), p = gv('prog');
  const row = (t, s, v) => `<div class="gzone"><div><b>${t}</b><small>${s}</small></div><span>${v}</span></div>`;
  return `<section class="card"><div class="card-h"><h2>Deine Pulszonen</h2></div><div class="stack" style="gap:8px">
    ${row('Locker', 'Zone 2, für lockere und lange Läufe', z ? `${z.z2} bis ${z.z3 - 1} bpm` : '–')}
    ${row('Tempo', 'Zone 4, etwa 4:35 bis 4:45 min/km', z ? `${z.z4} bis ${z.z5 - 1} bpm` : '–')}
    ${row('Laktatschwelle', 'darüber wird es schnell hart', z?.schwelle ? `${z.schwelle} bpm` : '–')}
    ${p ? row('Prognose 5 km', 'laut Garmin', esc(p.k5 || '–')) + row('Prognose 10 km', 'laut Garmin', esc(p.k10 || '–')) : ''}</div></section>`;
}
function gAktiv() {
  const w = {};
  G.acts.forEach(a => { const k = mondayOf(a.date), r = w[k] ||= {datum:k, lauf:0, kraft:0, andere:0, km:0, n:0}, m = Math.round(a.sec / 60), kd = gKind(a.type); r.n++; if (kd === 'run') { r.lauf += m; r.km += a.km; } else if (kd === 'str') r.kraft += m; else r.andere += m; });
  const rows = Object.values(w).sort(byD);
  return (G.status === 'ok' ? gCard('Trainingsminuten pro Woche', 'Gestapelt nach Laufen, Kraft und Sonstigem.', gChart({rows, x:'datum', h:180, zero:true, yFmt:v => fmt(v) + ' min', xFmt:d => 'KW' + isoWeek(d),
      layers:[{type:'stack', w:.5, keys:[{key:'lauf', color:GC.c0}, {key:'kraft', color:GC.c1}, {key:'andere', color:GC.c2}]}], legend:[['Laufen', GC.c0], ['Kraft', GC.c1], ['Sonstiges', GC.c2]],
      tip:r => ['Woche ab ' + gDay(r.datum), ['Laufen ' + r.lauf + ' min (' + fmt(r.km, 1) + ' km)', 'Kraft ' + r.kraft + ' min', 'Sonstiges ' + r.andere + ' min', r.n + ' Einheiten']], aria:'Trainingsminuten pro Woche'})) : '') + gListView();
}

/* --- Garmin-Dashboard: Daten aus dem Dokument garmindash (Edge Function garmin-sync) --- */
let gPrepKey = '';
function gPrep() {
  const g = S.gdash, key = (g?.at || '') + '|' + S.runs.length + '|' + S.lifts.length + '|' + today();
  if (key === gPrepKey) return;
  gPrepKey = key;
  if (!g || !g.at) { G.status = S.gdashLoaded ? 'empty' : 'loading'; G.acts = []; G.d = {}; return; }
  const t = today(), ok = v => ({status:'ok', v}), err = {status:'err'};
  const has = a => Array.isArray(a) && a.length;
  const d = {};
  d.schlaf = has(g.sleep) ? ok(g.sleep.map(x => ({datum:x.d, score:x.score, stunden:x.h, tief:x.deep, leicht:x.light, rem:x.rem, wach:x.awake, start:x.start, ende:x.end, wachphasen:x.wake, rhr:x.rhr}))) : err;
  d.tage = has(g.steps) ? ok(g.steps.map(x => ({datum:x.d, schritte:x.n, voll:x.d < t}))) : err;
  d.hrv = has(g.hrv) ? ok(g.hrv.map(x => ({datum:x.d, nacht:x.n, woche:x.w, status:x.st}))) : err;
  d.bb = has(g.bb) ? ok(g.bb.map(x => ({datum:x.d, auf:x.up, ab:x.down}))) : err;
  if (has(g.stress)) {
    const w = {}; g.stress.forEach(x => { const k = mondayOf(x.d); (w[k] ||= []).push(x.v); });
    d.stress = ok(Object.keys(w).sort().map(k => ({datum:k, stress:Math.round(sum(w[k], v => v) / w[k].length)})));
  } else d.stress = err;
  d.vo2 = has(g.vo2) ? ok(g.vo2.map(x => ({datum:x.d, vo2:x.v, neu:true}))) : err;
  d.status = g.status && (g.status.ratio != null || g.status.acute != null) ? ok({ratio:g.status.ratio, akut:g.status.acute, chron:g.status.chronic, feedback:g.status.fb}) : err;
  d.ready = g.ready && g.ready.score != null ? ok({score:g.ready.score, stufe:g.ready.level}) : err;
  d.zonen = g.zones && g.zones.z2 ? ok({z2:g.zones.z2, z3:g.zones.z3, z4:g.zones.z4, z5:g.zones.z5, schwelle:g.zones.lt}) : err;
  G.d = d;
  // Einheiten: Uhr + von Hand eingetragene Läufe und Kraft
  const acts = (g.acts || []).map(a => ({id:a.id, date:String(a.start).slice(0, 10), time:String(a.start).slice(11, 16) || '00:00', type:a.type, name:a.name || gArt(a.type), km:num(a.km), sec:num(a.sec), hr:a.hr, kcal:a.kcal}));
  const from = addDays(t, -40), watchIds = new Set(acts.map(a => String(a.id)));
  S.runs.filter(r => r.date >= from && !(r.garminId && watchIds.has(String(r.garminId))) && r.source !== 'garmin')
    .forEach(r => acts.push({id:'r' + r.id, date:r.date, time:'00:00', type:'running', name:'Lauf (eingetragen)', km:num(r.km), sec:num(r.sec), hr:r.hr || null, kcal:null}));
  S.lifts.filter(l => l.date >= from && !acts.some(a => a.date === l.date && gKind(a.type) === 'str'))
    .forEach(l => acts.push({id:'l' + l.id, date:l.date, time:l.start ? new Date(l.start).toTimeString().slice(0, 5) : '00:00', type:'strength_training', name:(l.title || 'Krafttraining').replace(/ · .*/, ''), km:0, sec:Math.round(num(l.dur) / 1000), hr:null, kcal:null}));
  G.acts = acts.sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  G.status = 'ok';
}
/* --- Athlete OS (v27): große Kopfzeile je Bereich, Start, Ernährung, Phasenplan, dunkler Bergbild-Look --- */
const aDays = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 864e5);
const aPlanIdx = () => { const t = today(), i = GPLAN.findIndex(p => p[0] === t); return i >= 0 ? i : t < GPLAN[0][0] ? -1 : GPLAN.length; };
const aHM = h => h == null ? '–' : `${Math.floor(h)}h ${pad(Math.round((h % 1) * 60))}`;
function aHead(eb, a, b, meta) {
  return `<header class="ahead"><div class="aeb">${eb}</div><h2>${a}${b ? ` <span>${b}</span>` : ''}</h2>${meta && meta.length ? `<div class="ameta">${meta.filter(Boolean).map(m => `<span>${m}</span>`).join('')}</div>` : ''}</header>`;
}
function aNutDays(n) {
  const t = today(), out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = addDays(t, -i), e = d === t && S.dayDate === t ? S.day.entries : arr(S.daysRecent[d]?.entries);
    out.push({datum:d, p:Math.round(sum(e, x => num(x.p))), kcal:Math.round(sum(e, x => num(x.kcal))), n:e.length, entries:e});
  }
  return out;
}
function aPlanDone() {
  const t = today(), by = gByDay(), due = GPLAN.filter(p => p[0] <= t && p[1] !== 'ruhe');
  return {due:due.length, done:due.filter(p => gStatus(p, by).k === 'done').length};
}
function aHeadFor(s) {
  const t = today(), k = gKpi(), sl = gv('schlaf') || [], n = sl[sl.length - 1], hv = (gv('hrv') || []).filter(x => x.nacht != null), hl = hv[hv.length - 1];
  const rd = gv('ready'), rs = rd?.score, pi = aPlanIdx(), wk = pi >= 0 && pi < GPLAN.length ? Math.floor(pi / 7) + 1 : null;
  if (s === 'ueber') {
    const a = rs == null ? 'Schön, dass du da bist.' : rs >= 75 ? 'Du bist bereit.' : rs >= 50 ? 'Erholung im Plan.' : 'Heute lieber locker.';
    return aHead(`${esc(fDate(t))}${wk ? ` · Woche ${wk} von ${GWEEKS.length}` : ''}`, a, rs != null ? `Bereitschaft ${fmt(rs)}.` : '',
      [hl ? `HRV ${fmt(hl.nacht)} ms${hl.woche != null ? `, Schnitt ${fmt(hl.woche)}` : ''}` : '', n?.stunden != null ? `${aHM(n.stunden)} Schlaf` : '', n?.rhr ? `Ruhepuls ${n.rhr}` : '']);
  }
  if (s === 'schlaf') return aHead('Schlaf · letzte 4 Wochen', k.std[0] != null ? `Ø ${fmt(k.std[0], 1)} Std. Schlaf.` : 'Dein Schlaf.', k.score[0] != null ? `Score ${fmt(k.score[0])}.` : '',
    [n?.stunden != null ? `Letzte Nacht ${aHM(n.stunden)}` : '', n?.score != null ? `Score ${n.score}` : '', k.std[1] != null ? `Vorwoche Ø ${fmt(k.std[1], 1)} Std.` : '']);
  if (s === 'erholung') {
    const st = hl?.status, a = !st || st === 'NONE' ? 'Deine Erholung.' : st === 'BALANCED' ? 'Dein Körper passt sich an.' : 'Dein Körper braucht Ruhe.';
    const fb = gv('status')?.feedback;
    return aHead('Erholung · letzte 4 Wochen', a, hl ? `HRV ${fmt(hl.nacht)} ms.` : '',
      [k.vo2[0] != null ? `VO2max ${fmt(k.vo2[0], 0)}` : '', fb ? `Status ${esc(GSTAT[String(fb).replace(/_[0-9]+$/, '')] || fb)}` : '', k.rhr[0] != null ? `Ruhepuls Ø ${fmt(k.rhr[0])}` : '']);
  }
  if (s === 'training') {
    const a4 = G.acts.filter(a => a.date >= addDays(t, -27)), km = sum(a4.filter(a => gKind(a.type) === 'run'), a => a.km), h = sum(a4, a => a.sec) / 3600, pd = aPlanDone();
    return aHead('Training · letzte 4 Wochen', `${a4.length} Einheiten.`, 'Jede erfasst.', [`${fmt(km, 1)} km gelaufen`, `${fmt(h, 1)} Std. Training`, pd.due ? `Plan ${pd.done} von ${pd.due}` : '']);
  }
  if (s === 'essen') {
    const d = aNutDays(1)[0], g = num(S.settings.p) || 0, w = S.dayDate === t ? S.day.water : 0;
    const a = !d.n ? 'Noch nichts gegessen.' : d.p >= g ? 'Eiweiß geschafft.' : `Noch ${fmt(g - d.p)} g Eiweiß.`;
    return aHead('Ernährung · heute', a, `${fmt(d.p)} von ${fmt(g)} g.`, [`${fmt(d.kcal)} von ${fmt(S.settings.kcal)} kcal`, `${fmt(w)} ml Wasser`, `${d.n} ${d.n === 1 ? 'Eintrag' : 'Einträge'}`]);
  }
  if (s === 'plan') {
    const pd = aPlanDone(), end = GPLAN[GPLAN.length - 1][0], left = aDays(t, end);
    return aHead(`Trainingsplan · ${GWEEKS.length} Wochen`, 'Ziel: 10 km schneller.', wk ? `Woche ${wk} von ${GWEEKS.length}.` : t > end ? 'Block geschafft.' : 'Bald geht es los.',
      ['80 % locker, 20 % hart', `${pd.done} von ${pd.due} Einheiten erledigt`, left >= 0 ? `noch ${left} ${left === 1 ? 'Tag' : 'Tage'} bis zum Test` : '']);
  }
  if (s === 'aktiv') return aHead('Aktivitäten · letzte Wochen', `${G.acts.length} Einheiten.`, 'Eine Übersicht.', ['Uhr und Handeinträge zusammen']);
  return '';
}
function aStart() {
  const t = today(), rd = gv('ready'), rs = rd?.score, ws = mondayOf(t);
  const ring = `<div class="gring">${gRing(rs, rs >= 75 ? GC.ok : rs >= 50 ? GC.c0 : GC.warn)}<div class="in"><span class="big">${rs == null ? '–' : fmt(rs)}</span><span class="cap">${esc(GSTUFE[rd?.stufe] || 'Bereitschaft')}</span></div></div>`;
  const days = Array.from({length:7}, (_, i) => { const d = addDays(ws, i), a = G.acts.filter(x => x.date === d); return {d, min:Math.round(sum(a, x => x.sec) / 60), kind:a.length ? gKind(a[0].type) : ''}; });
  const wkActs = G.acts.filter(a => a.date >= ws && a.date <= t), hrs = sum(wkActs, a => a.sec) / 3600, km = sum(wkActs.filter(a => gKind(a.type) === 'run'), a => a.km);
  const mx = Math.max(60, ...days.map(x => x.min));
  const bars = `<div class="abars">${days.map((x, i) => `<div class="${x.d === t ? 'now' : ''}"><i class="${x.kind}" style="height:${x.min ? Math.max(8, 100 * x.min / mx) : 4}%"></i><span>${['M','D','M','D','F','S','S'][i]}</span></div>`).join('')}</div>`;
  const run = G.acts.find(a => gKind(a.type) === 'run' && a.km > 0);
  const end = GPLAN[GPLAN.length - 1], left = aDays(t, end[0]);
  return `<div class="agrid">
    <section class="card acard"><div class="alab">Bereitschaft</div><div class="arow">${ring}<p class="small muted" style="margin:0">${rs == null ? 'Noch kein Wert von heute früh.' : rs >= 75 ? 'Gute Voraussetzungen für eine harte Einheit.' : rs >= 50 ? 'Normales Training passt. Achte auf deinen Puls.' : 'Locker bewegen oder Ruhetag.'}</p></div></section>
    <section class="card acard"><div class="alab">Wochenumfang</div><div class="gbig">${fmt(hrs, 1)}<small>Std.</small></div><div class="grow"><span><b>${fmt(km, 1)}</b> km Laufen</span><span><b>${wkActs.length}</b> Einheiten</span></div>${bars}</section>
    <section class="card acard"><div class="alab">Letzter Lauf</div>${run ? `<div class="gbig">${fmt(run.km, 1)}<small>km</small></div><div class="grow"><span><b>${pace(run.sec, run.km)}</b> min/km</span>${run.hr ? `<span>Ø <b>${run.hr}</b> bpm</span>` : ''}<span><b>${gDur(run.sec)}</b></span></div><p class="small muted" style="margin:8px 0 0">${esc(fDate(run.date))} · ${esc(run.name)}</p>` : '<p class="muted small" style="margin:0">Noch kein Lauf.</p>'}</section>
    <section class="card acard"><div class="alab">Nächstes Ziel</div><div class="gbig">${left > 0 ? fmt(left) : left === 0 ? 'Heute' : '✓'}<small>${left > 0 ? (left === 1 ? 'Tag' : 'Tage') : ''}</small></div><div class="grow"><span><b>${esc(end[2])}</b></span><span>${esc(fDate(end[0]))}</span></div><p class="small muted" style="margin:8px 0 0">Schneller laufen als deine Garmin-Prognose.</p></section>
  </div>` + gUeber().replace(/<section class="card ghero">[\s\S]*?<\/section>\s*/, '');
}
function aEssen() {
  const st = S.settings, d14 = aNutDays(14), td = d14[d14.length - 1], g = num(st.p) || 0;
  const tot = S.dayDate === today() ? dayTotals() : {kcal:0, p:0, c:0, f:0};
  const pct = st.kcal ? Math.round(100 * tot.kcal / st.kcal) : 0;
  const bar = (l, v, z, c) => `<div class="amac"><div><span>${l}</span><b>${fmt(v)} <small>/ ${fmt(z)} g</small></b></div><div class="gbbar"><i style="width:${z ? Math.min(100, 100 * v / z) : 0}%;background:${c}"></i></div></div>`;
  const hit = d14.slice(-7).filter(x => x.n && x.p >= g).length;
  const list = td.entries.length ? `<div class="list">${td.entries.map(e => `<div class="item"><div class="main"><div class="t">${esc(e.name)}</div><div class="s num">${fmt(e.kcal)} kcal · E ${fmt(e.p)} g</div></div></div>`).join('')}</div>` : '<p class="muted small" style="margin:0">Heute noch nichts eingetragen.</p>';
  return `<div class="agrid">
    <section class="card acard"><div class="alab">Tagesbilanz</div><div class="arow"><div class="gring">${gRing(pct, pct > 110 ? GC.warn : GC.ok)}<div class="in"><span class="big">${fmt(tot.kcal)}</span><span class="cap">von ${fmt(st.kcal)} kcal</span></div></div>
      <div class="stack" style="gap:10px;flex:1;min-width:0">${bar('Eiweiß', tot.p, g, GC.c0)}${bar('Kohlenhydrate', tot.c, st.c, GC.c2)}${bar('Fett', tot.f, st.f, GC.c1)}</div></div>
      <button class="btn sm" style="margin-top:14px" data-act="tab" data-v="food">Essen eintragen</button></section>
    <section class="card acard"><div class="alab">Eiweiß · 14 Tage</div><p class="gsub">Ziel ${fmt(g)} g. In den letzten 7 Tagen <b>${hit} mal</b> geschafft.</p>${gChart({rows:d14, x:'datum', h:150, zero:true, refs:[{v:g, label:'Ziel'}],
      layers:[{type:'bar', key:'p', colorFn:r => r.p >= g ? GC.ok : GC.c0}], tip:r => [gDay(r.datum), [fmt(r.p) + ' g Eiweiß', fmt(r.kcal) + ' kcal']], aria:'Eiweiß pro Tag'})}</section>
  </div>
  <section class="card"><div class="card-h"><h2>Heute gegessen</h2></div>${list}</section>`;
}
function aPlan() {
  const t = today(), start = GPLAN[0][0], end = GPLAN[GPLAN.length - 1][0], tot = aDays(start, end) + 1;
  const pos = Math.max(0, Math.min(100, 100 * (aDays(start, t) + .5) / tot)), by = gByDay();
  const seg = GWEEKS.map((w, i) => { const ph = w[1].split(' · '); return `<div class="aph ph-${i}"><b>${esc(ph[0])}</b><span>${esc(ph[1] || '')}</span></div>`; }).join('');
  const ws = mondayOf(t), wk = Array.from({length:7}, (_, i) => addDays(ws, i)).map(d => {
    const p = GPLAN.find(x => x[0] === d), s = p ? gStatus(p, by) : {k:''}, ti = '';
    return `<div class="awd ${d === t ? 'now' : ''} ${p ? 'k-' + p[1] : ''} ${s.k ? 's-' + s.k : ''}"><span class="dn">${WD[parseISO(d).getDay()]}</span><i></i><span class="ti">${p ? (p[1] === 'ruhe' ? 'Ruhe' : esc({'Langer Lauf':'Lang', 'Intervalle':'Inter&shy;valle', 'Fahrtspiel':'Fahrt&shy;spiel', '5-km-Test':'Test'}[p[2].split(' · ')[0]] || p[2].split(' · ')[0]).replace(/&amp;shy;/g, '&shy;') + ((p[2].match(/(\d+) km/) || [])[1] ? `<small>${p[2].match(/(\d+) km/)[1]} km</small>` : '')) : ''}</span><span class="st">${s.k === 'done' ? '✓' : s.k === 'miss' ? '✕' : ''}</span></div>`;
  }).join('');
  return `<section class="card"><div class="card-h"><h2>Der Block</h2><span class="pill">${esc(fDate(start))} bis ${esc(fDate(end))}</span></div>
      <div class="ablock">${seg}${t >= start && t <= end ? `<div class="anow" style="left:${pos.toFixed(1)}%"><span>Jetzt</span></div>` : ''}</div>
      <div class="ablab"><span>Start</span><span>${esc(GPLAN[GPLAN.length - 1][2])}</span></div></section>
    <section class="card"><div class="card-h"><h2>Diese Woche</h2></div><div class="aweek">${wk}</div></section>`
    + gPlanView().replace(/<section class="card">[\s\S]*?<\/section>/, '');
}

const gFresh = () => S.gdash?.at ? `Garmin-Daten ${agoText(S.gdash.at)}` : 'Noch keine Garmin-Daten';
function vTrain() {
  if (S.workout) return vWorkout();
  if (!isMain()) return vTrainOld();
  gPrep(); G.tips = {}; gTipN = 0;
  if (G.status === 'loading') return '<div class="stack">' + garminCard() + '<section class="card"><div class="gload"></div></section></div>';
  if (G.status === 'empty') return `<div class="stack">${garminCard()}${empty('Noch keine Garmin-Daten', 'Tippe oben auf „Abrufen“. Beim ersten Mal dauert es etwa eine halbe Minute.')}</div>`;
  const s = S.sub.train, v = {ueber:aStart, schlaf:gSchlaf, erholung:gErholung, training:gTraining, essen:aEssen, plan:aPlan, aktiv:gAktiv}[s] || aStart;
  return `<div class="stack gdash aos">${aHeadFor(s)}${s === 'ueber' ? garminCard() : ''}${v()}${s === 'training' ? gZonen() : ''}<p class="muted small" style="margin:0;text-align:center">${esc(gFresh())}</p></div>`;
}

function vTrainOld() {
  const s = OLD_TRAIN.some(([k]) => k === S.sub.train) ? S.sub.train : 'plan';
  if (s === 'analyse') return vAnalysis();
  if (s === 'plan') {
    const twd = WD[new Date().getDay()], rp = runPlan();
    return `<div class="stack">
      <section class="card week"><div class="list">${ORDER.map(k => { const p = S.plan[k] || {}, r = rp[k]; return `<div class="item ${k === twd ? 'today':''}"><span class="daylabel">${k}</span><div class="main"><div class="t">${esc(planTitle(k, p, rp))}</div><div class="s">${WDN[k]}</div></div>${r?.done ? '<span class="pill solid">gelaufen</span>' : p.type ? `<span class="pill ${p.type !== 'ruhe' ? 'acc':''}">${PLAN_TYPES[p.type]}</span>` : ''}</div>`; }).join('')}</div></section>
      <p class="muted small" style="margin:0">Lauf-Rotation: ${rotation().map(k => fmt(k)+' km').join(' → ')}. Die nächste Distanz richtet sich nach deinem letzten Lauf.</p>
      <div class="row-actions"><button class="btn acc" style="flex:1" data-act="lift-quick">✓ Kraft geschafft</button><button class="btn acc" style="flex:1" data-act="run-quick" data-v="${rotation()[nextRunIdx()]}">✓ ${fmt(rotation()[nextRunIdx()])} km gelaufen</button></div>
      <button class="btn ghost wide" data-act="plan-edit">Wochenplan bearbeiten</button>
    </div>`;
  }
  if (s === 'kraft') return S.workout ? vWorkout() : vStrength();
  const runs = [...S.runs].sort(byDateDesc), t = today(), wk = mondayOf(t);
  const wKm = sum(runs.filter(r => mondayOf(r.date) === wk), r => r.km);
  const mRuns = runs.filter(r => inMonth(r.date)), mKm = sum(mRuns, r => r.km);
  const yKm = sum(runs.filter(r => (r.date||'').slice(0,4) === t.slice(0,4)), r => r.km);
  const mPace = mKm > 0 ? pace(sum(mRuns, r => r.sec), mKm) : '0:00';
  const weeks = []; for (let i = 7; i >= 0; i--) { const ws = addDays(wk, -7*i); weeks.push({ws, km: sum(runs.filter(r => mondayOf(r.date) === ws), r => r.km)}); }
  return `<div class="stack">
    ${isMain() ? garminCard() : ''}
    ${garminOn() ? '' : `<div class="row-actions"><button class="btn acc" style="flex:1" data-act="run-quick" data-v="${rotation()[nextRunIdx()]}">✓ ${fmt(rotation()[nextRunIdx()])} km gelaufen</button><button class="btn ghost" data-act="run-new">Details</button></div>`}
    <div class="stats">
      <div class="stat"><div class="k">Diese Woche</div><div class="v">${fmt(wKm,1)} <small>km</small></div></div>
      <div class="stat"><div class="k">Dieser Monat</div><div class="v">${fmt(mKm,1)} <small>km</small></div></div>
      <div class="stat"><div class="k">Dieses Jahr</div><div class="v">${fmt(yKm,0)} <small>km</small></div></div>
      <div class="stat"><div class="k">Ø Pace Monat</div><div class="v">${mPace} <small>/km</small></div></div>
    </div>
    <section class="card"><div class="card-h"><h2>Kilometer pro Woche</h2></div>${weekChart(weeks)}</section>
    ${runs.length ? `<section class="card"><div class="card-h"><h2>Alle Läufe</h2></div><div class="list">${runs.map(r => `<div class="item" data-sl="run-del" data-id="${r.id}"><button class="main" data-act="run-edit" data-id="${r.id}"><div class="t num">${r.source === 'garmin' ? '⌚ ' : ''}${fmt(r.km,2)} km · ${fDur(r.sec)}</div><div class="s">${fDate(r.date)}${r.hr ? ` · ⌀ ${r.hr} bpm` : ''}${r.elev ? ` · ${r.elev} hm` : ''}${r.note ? ' · '+esc(r.note) : ''}</div></button><div class="r num small">${pace(r.sec, r.km)}<span class="muted"> /km</span></div></div>`).join('')}</div></section>`
    : empty('Noch kein Lauf', 'Tippe auf „Lauf eintragen“. Distanz und Zeit stellst du per Buttons ein, die Pace rechnet die App.')}
  </div>`;
}
/* ---------- Kraft: Übersicht, Live-Training, Übungsdetails ---------- */
const planLetter = t => (t.split(' · ')[0].match(/\s([A-Z])$/) || [])[1] || (t.trim()[0] || '?').toUpperCase();
const planFocus = t => t.split(' · ')[1] || '';
const workSets = e => arr(e.log).filter(x => !x.drop).length;
const exLogText = e => arr(e.log).length ? `${e.log.filter(x => !x.drop).map(x => x.reps).join(' · ')} Wdh. × ${fmt(e.kg || 0, 1)} kg${e.log.filter(x => x.drop).map(x => ` · ↓ ${x.reps} × ${fmt(x.kg, 1)} kg`).join('')}` : `${e.sets}×${e.reps}${e.kg ? ` · ${fmt(e.kg, 1)} kg` : ''}`;
const fmtMin = ms => { const m = Math.round(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
const clock = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };
function vStrength() {
  const t = today(), wk = mondayOf(t), lifts = [...S.lifts].sort(byDateDesc);
  const planL = ORDER.filter(k => S.plan[k]?.type === 'kraft').length;
  const weekL = S.lifts.filter(l => mondayOf(l.date) === wk);
  const vol = l => sum(arr(l.ex), e => arr(e.log).length ? sum(e.log, x => x.reps * x.kg) : (e.sets || 0) * (e.reps || 0) * (e.kg || 0));
  const prs30 = prList().filter(r => r.date >= addDays(t, -30)).length;
  const durs = S.lifts.filter(l => l.dur > 0).slice(-10), avgDur = durs.length ? sum(durs, l => l.dur) / durs.length : 0;
  const weeks = []; for (let i = 7; i >= 0; i--) { const ws = addDays(wk, -7 * i); weeks.push({label: 'KW' + isoWeek(ws), v: Math.round(sum(S.lifts.filter(l => mondayOf(l.date) === ws), vol) / 100) / 10}); }
  const todayTitle = S.plan[WD[new Date().getDay()]]?.type === 'kraft' ? S.plan[WD[new Date().getDay()]].text : '';
  const titles = liftTitles();
  const names = exNames().filter(n => exHistory(n).length);
  return `<div class="stack">
    <div class="stats">
      <div class="stat"><div class="k">Diese Woche</div><div class="v">${weekL.length}<small>/${planL}</small></div></div>
      <div class="stat"><div class="k">Volumen Woche</div><div class="v">${fmt(sum(weekL, vol) / 1000, 1)} <small>t</small></div></div>
      <div class="stat"><div class="k">Rekorde 30 Tage</div><div class="v">${prs30}</div></div>
      <div class="stat"><div class="k">Ø Dauer</div><div class="v">${avgDur ? Math.round(avgDur / 60000) : 0} <small>min</small></div></div>
    </div>
    <section class="card"><div class="card-h"><h2>Deine Trainingspläne</h2><button class="link" data-act="plan-edit" data-v="${esc(titles[0] || '')}">Bearbeiten</button></div><div class="list">${titles.map(title => {
      const last = lifts.find(l => l.title === title), n = liftRows(title).length, isToday = title === todayTitle;
      return `<div class="item" data-sr="wo-start" data-srl="Starten" data-sl="plan-edit" data-sll="Bearbeiten" data-slc="edit" data-v="${esc(title)}"><span class="daylabel" style="${isToday ? 'background:var(--accent);color:#fff' : ''}">${esc(planLetter(title))}</span><button class="main" data-act="plan-prev" data-v="${esc(title)}"><div class="t">${esc(title.replace(/ · .*/, ''))}${isToday ? ' <span class="pill acc">heute</span>' : ''}</div><div class="s">${esc(planFocus(title))} · ${n} Übungen${last ? ` · zuletzt ${fDate(last.date)}` : ''} · <span style="color:var(--accent)">Ziele ${S.planPrev === title ? '▴' : '▾'}</span></div></button><button class="btn sm ${isToday ? 'acc' : 'ghost'}" data-act="wo-start" data-v="${esc(title)}">▶ Start</button></div>${S.planPrev === title ? prevBox(title) : ''}`; }).join('')}</div>
      <p class="muted small" style="margin:10px 0 0">Tippen: Ziele für das nächste Mal · Wischen: → starten · ← bearbeiten. Ohne Live-Eintrag? <button class="link" style="font-size:13px" data-act="lift-quick">✓ Heutiges Training als geschafft eintragen</button></p></section>
    ${names.length ? `<section class="card"><div class="card-h"><h2>Übungen</h2><span class="muted small">zuletzt · Trend 4 Wochen</span></div><div class="list">${names.map(n => {
      const h = exHistory(n), l = h[h.length - 1], old = [...h].reverse().find(x => x.date <= addDays(t, -28)) || h[0], ch = old.v ? Math.round((l.v / old.v - 1) * 100) : 0;
      return `<div class="item"><button class="main" data-act="ex-detail" data-v="${esc(n)}"><div class="t">${esc(n)}</div><div class="s">${l.sets}×${l.reps}${l.kg ? ` · ${fmt(l.kg, 1)} kg` : ''} · ${fDate(l.date)}</div></button><span class="pill ${ch > 0 ? 'acc' : ch < 0 ? 'bad' : ''}">${ch > 0 ? '▲' : ch < 0 ? '▼' : '■'} ${Math.abs(ch)} %</span><span class="muted">›</span></div>`; }).join('')}</div></section>` : ''}
    <section class="card"><div class="card-h"><h2>Bewegtes Gewicht pro Woche</h2><span class="muted small">Tonnen</span></div>${barChart(weeks, {dec: 1})}</section>
    ${lifts.length ? `<section class="card"><div class="card-h"><h2>Verlauf</h2></div><div class="list">${lifts.slice(0, 15).map(l => `<div class="item" data-sl="lift-del" data-id="${l.id}"><button class="main" data-act="lift-edit" data-id="${l.id}"><div class="t">${esc((l.title || 'Krafttraining').replace(/ · .*/, ''))}</div><div class="s">${fDate(l.date)} · ${arr(l.ex).length} Übungen · ${fmt(vol(l) / 1000, 1)} t${l.dur ? ` · ${fmtMin(l.dur)}` : ''}</div></button><span class="muted">›</span></div>`).join('')}</div></section>`
    : empty('Noch kein Krafttraining', 'Tippe bei einem Plan auf „▶ Start“. Die App führt dich Satz für Satz durch das Training.')}
  </div>`;
}
function shExercise(name) {
  const h = exHistory(name), sessions = liftsAsc().filter(l => arr(l.ex).some(e => e.name === name)).reverse().slice(0, 8);
  const bw = h.length && h[h.length - 1].bw, best = h.length ? Math.max(...h.map(x => x.v)) : 0;
  const tpl = Object.values(S.plan.templates || {}).flat().find(e => e.name === name) || {};
  sheet(name, `
    <div class="stats" style="grid-template-columns:1fr 1fr 1fr"><div class="stat"><div class="k">${bw ? 'Beste Wdh.' : 'Bestes 1RM'}</div><div class="v">${fmt(best, bw ? 0 : 1)}${bw ? '' : '<small> kg</small>'}</div></div><div class="stat"><div class="k">Trainings</div><div class="v">${h.length}</div></div><div class="stat"><div class="k">Bereich</div><div class="v">${tpl.min || 8}–${tpl.max || 12}<small> Wdh.</small></div></div></div>
    <div class="card" style="padding:12px 14px">${lineChart(h.map(x => ({x: shortDate(x.date), y: x.v})), {unit: bw ? 'Wdh.' : 'kg', dec: bw ? 0 : 1})}</div>
    <p class="muted small" style="margin:0">${bw ? 'Ohne Zusatzgewicht zählen die Wiederholungen.' : 'Geschätzte Maximalkraft (1RM) aus Gewicht und Wiederholungen.'}${tpl.hint ? ' ' + esc(tpl.hint) + '.' : ''}</p>
    ${sessions.length ? `<div class="card" style="padding:2px 14px"><div class="list">${sessions.map(l => { const e = l.ex.find(x => x.name === name); return `<div class="item"><div class="main"><div class="t">${fDate(l.date)}</div><div class="s">${esc(exLogText(e))}</div></div></div>`; }).join('')}</div></div>` : ''}`, {mod: 'train', submit: ''});
}

/* Übungskatalog und Plan-Editor */
const EX_CAT = {
  'Brust': [['Bankdrücken',6,10,2.5,70,'Langhantel'],['Kurzhantel-Bankdrücken',8,12,2,28,'kg je Hand'],['Schrägbankdrücken Kurzhantel',8,12,2,26,'kg je Hand'],['Schrägbankdrücken Langhantel',6,10,2.5,60,'Langhantel'],['Brustpresse',8,12,2.5,60,'Maschine'],['Butterfly',10,15,2.5,40,'Maschine oder Kabel'],['Kabelzug-Crossover',10,15,2.5,15,'kg je Seite'],['Liegestütze',10,25,2.5,0,'kg = Zusatzgewicht']],
  'Trizeps': [['Trizepsdrücken am Kabel',10,15,2.5,30,''],['Überkopf-Trizeps am Kabel',10,15,2.5,20,''],['French Press',8,12,2.5,30,'SZ-Stange'],['Enges Bankdrücken',6,10,2.5,55,'Langhantel'],['Dips',8,12,2.5,0,'kg = Zusatzgewicht'],['Kickbacks',10,15,1,8,'kg je Hand']],
  'Rücken': [['Klimmzüge',6,10,2.5,0,'kg = Zusatzgewicht'],['Latziehen eng',8,12,2.5,60,''],['Latziehen breit',8,12,2.5,60,''],['Langhantelrudern',6,10,2.5,65,'Langhantel'],['Kurzhantelrudern einarmig',8,12,2,30,'kg je Hand'],['Kabelrudern sitzend',8,12,2.5,60,''],['T-Bar-Rudern',6,10,2.5,40,''],['Face Pulls',12,20,2.5,22.5,'Kabel']],
  'Bizeps': [['Bizepscurls',8,12,2,14,'kg je Hand'],['Hammercurls',8,12,2,16,'kg je Hand'],['SZ-Curls',8,12,2.5,30,'SZ-Stange'],['Kabelcurls',10,15,2.5,20,''],['Schrägbank-Curls',8,12,2,12,'kg je Hand'],['Konzentrationscurls',10,15,1,12,'kg je Hand']],
  'Schultern': [['Schulterdrücken Kurzhantel',6,10,2,24,'kg je Hand'],['Schulterdrücken Langhantel',6,10,2.5,45,'Langhantel'],['Arnold Press',8,12,2,20,'kg je Hand'],['Seitheben',12,20,2,10,'kg je Hand'],['Seitheben am Kabel',12,20,1.25,7.5,'kg je Seite'],['Reverse Flys',12,20,2,8,'kg je Hand'],['Frontheben',10,15,2,10,'kg je Hand']]
};
const catEntry = n => { for (const [g, l] of Object.entries(EX_CAT)) { const e = l.find(x => x[0] === n); if (e) return {group: g, name: e[0], min: e[1], max: e[2], step: e[3], kg: e[4], hint: e[5]}; } return null; };
const planTpl = title => arr(S.plan.templates?.[title]).map(e => ({...e}));
function savePlanTpl(title, list, msg, prev) {
  if (!needDb()) return;
  const plan = {...S.plan, templates: {...(S.plan.templates || {}), [title]: list}};
  S.plan = plan; save(one('plan').set(plan));
  if (msg) toast(msg, prev ? {undo: () => { savePlanTpl(title, prev); if (sheetCtx) shPlanEdit(title); }} : {});
}
function shPlanEdit(title) {
  const titles = liftTitles(); if (!title) title = titles[0]; if (!title) return toast('Noch kein Trainingsplan vorhanden.');
  const list = planTpl(title);
  sheet('Plan bearbeiten', `
    ${titles.length > 1 ? `<div class="picks hscroll">${titles.map(t => `<button type="button" class="pk" data-act="plan-edit" data-v="${esc(t)}" aria-pressed="${t === title}">${esc(t.replace(/ · .*/, ''))}</button>`).join('')}</div>` : ''}
    <div><div style="font-size:20px;font-weight:700">${esc(title.replace(/ · .*/, ''))}</div><div class="muted small">${esc(planFocus(title))} · ${list.length} Übungen</div></div>
    <p class="muted small" style="margin:0">→ nach rechts wischen: tauschen · ← nach links: entfernen · antippen: Sätze und Gewicht</p>
    <div class="card" style="padding:2px 14px"><div class="list">${list.map((e, i) => `<div class="item" data-sr="pe-swap" data-srl="Tauschen" data-src="swap" data-sl="pe-del" data-sll="Entfernen" data-v="${i}" data-t="${esc(title)}"><span class="num-badge">${i + 1}</span><button type="button" class="main" data-act="pe-edit" data-v="${i}" data-t="${esc(title)}"><div class="t">${esc(e.name)}</div><div class="s">${e.sets || 3} Sätze · ${e.min || 8} bis ${e.max || 12} Wdh.${e.kg ? ` · Start ${fmt(e.kg, 1)} kg` : ''}${e.hint ? ' · ' + esc(e.hint) : ''}</div></button>${i ? `<button type="button" class="x" style="color:var(--today);font-size:18px" data-act="pe-up" data-v="${i}" data-t="${esc(title)}" aria-label="${esc(e.name)} nach oben">↑</button>` : ''}</div>`).join('')}</div></div>
    <button type="button" class="btn ghost" data-act="pe-add" data-t="${esc(title)}">+ Übung hinzufügen</button>`, {mod: 'train', submit: 'Fertig', onSubmit: () => {}});
}
function shExPick(title, idx, mode = 'plan') {
  const cur = mode === 'workout' ? S.workout?.ex[idx] : idx != null ? planTpl(title)[idx] : null;
  const group = cur ? catEntry(cur.name)?.group : null;
  const groups = Object.keys(EX_CAT).sort((a, b) => (b === group) - (a === group));
  const taken = new Set((mode === 'workout' ? arr(S.workout?.ex) : planTpl(title)).map(e => e.name));
  sheet(cur ? `${cur.name} tauschen` : 'Übung hinzufügen', `
    ${mode === 'workout' ? '<p class="muted small" style="margin:0">Gilt nur für dieses Training. Dein Plan bleibt unverändert.</p>' : ''}
    ${groups.map(g => `<div class="fld"><span class="lab">${g}${g === group ? ' · passend' : ''}</span><div class="picks">${EX_CAT[g].filter(e => !taken.has(e[0])).map(e => `<button type="button" class="pk" data-act="pe-pick" data-v="${esc(e[0])}" data-t="${esc(title || '')}" data-i="${idx ?? ''}" data-m="${mode}">${esc(e[0])}</button>`).join('')}</div></div>`).join('')}
    <div class="fld"><span class="lab">Eigene Übung</span><div class="addbar"><input id="pe-own" placeholder="z. B. Pullover am Kabel" autocomplete="off"><button type="button" class="btn acc" data-act="pe-pick-own" data-t="${esc(title || '')}" data-i="${idx ?? ''}" data-m="${mode}">Übernehmen</button></div></div>`,
  {mod: 'train', submit: ''});
}
function pickExercise(name, title, idx, mode) {
  name = name.trim(); if (!name) return;
  const c = catEntry(name) || {min: 8, max: 12, step: 2.5, kg: 0, hint: ''};
  if (mode === 'workout') {
    const w = S.workout; if (!w) return; const old = w.ex[idx];
    const last = exHistory(name).pop();
    w.ex[idx] = {name, sets: old.sets, reps: last ? last.reps : c.min, kg: last ? last.kg : c.kg, min: c.min, max: c.max, step: c.step, hint: c.hint, up: '', prev: last ? {sets: last.sets, reps: last.reps, kg: last.kg} : null, log: []};
    w.cur = idx; S.wDraft = null; woSave(); closeSheet(); render(); scrollTo(0, 0);
    return toast(`Heute ${name} statt ${old.name}`);
  }
  const list = planTpl(title), prev = planTpl(title);
  const entry = {name, sets: idx !== '' && idx != null ? list[idx].sets || 3 : 3, reps: c.min, kg: c.kg, min: c.min, max: c.max, step: c.step, ...(c.hint ? {hint: c.hint} : {})};
  if (idx !== '' && idx != null) { const old = list[idx].name; list[idx] = entry; savePlanTpl(title, list, `${old} → ${name}`, prev); }
  else { list.push(entry); savePlanTpl(title, list, `${name} hinzugefügt`, prev); }
  shPlanEdit(title);
}
function shExEdit(title, idx) {
  const list = planTpl(title), e = list[idx]; if (!e) return;
  sheet(e.name, `
    ${stepper('pe_sets', 'Sätze', e.sets || 3, {steps: [1], min: 1})}
    ${stepper('pe_min', 'Wdh. von', e.min || 8, {steps: [1], min: 1})}
    ${stepper('pe_max', 'Wdh. bis', e.max || 12, {steps: [1], min: 1})}
    ${stepper('pe_kg', 'Startgewicht', e.kg || 0, {steps: [e.step || 2.5], dec: 1, unit: 'kg'})}
    ${fld('Steigerung pro Schritt', picks('pe_step', [['1','1 kg'],['1.25','1,25 kg'],['2','2 kg'],['2.5','2,5 kg'],['5','5 kg']], String(e.step || 2.5)))}
    <p class="muted small" style="margin:0">Das Startgewicht gilt nur, solange du die Übung noch nie trainiert hast. Danach steigert die App von deinem letzten Training aus.</p>`,
  {mod: 'train', onSubmit: f => {
    const mn = Math.round(num(f.pe_min)), mx = Math.round(num(f.pe_max));
    if (mx < mn) { toast('„Wdh. bis“ muss mindestens so groß sein wie „Wdh. von“.'); return false; }
    const prev = planTpl(title); list[idx] = {...e, sets: Math.round(num(f.pe_sets)), min: mn, max: mx, reps: Math.min(Math.max(e.reps || mn, mn), mx), kg: num(f.pe_kg), step: num(f.pe_step) || 2.5};
    savePlanTpl(title, list, `${e.name} angepasst`, prev); setTimeout(() => shPlanEdit(title), 50);
  }});
}

/* Live-Training */
let woSaveT, woTick;
function woSave() { clearTimeout(woSaveT); const w = S.workout; woSaveT = setTimeout(() => { if (db) save(w ? one('workout').set(w) : one('workout').delete()); }, 400); }
function woStart(title) {
  if (S.workout) { ACT.tab('train'); S.sub.train = 'kraft'; return render(); }
  const ex = liftRows(title).map(e => ({name: e.name, sets: e.sets || 3, reps: e.reps || 8, kg: e.kg || 0, min: e.min, max: e.max, step: e.step, hint: e.hint || '', up: e.up || '', note: e.note || '', targets: e.targets || null, prev: e.prev || null, log: []}));
  if (!ex.length) return toast('Dieser Plan hat noch keine Übungen.');
  S.workout = {title, date: today(), startedAt: Date.now(), cur: 0, ex, lastSetAt: 0};
  S.wDraft = null; S.tab = 'train'; S.sub.train = 'kraft'; store.set('tab', 'train'); store.set('sub', S.sub);
  woSave(); render(); scrollTo(0, 0);
}
function woDraft() {
  const w = S.workout, e = w.ex[w.cur], lastLog = e.log.filter(x => !x.drop).pop();
  if (!S.wDraft || S.wDraft.i !== w.cur || S.wDraft.n !== e.log.length) S.wDraft = {i: w.cur, n: e.log.length, reps: arr(e.targets)[workSets(e)] ?? (lastLog ? Math.min(lastLog.reps, e.reps) : e.reps), kg: lastLog ? lastLog.kg : e.kg};
  return S.wDraft;
}
function vWorkout() {
  const w = S.workout, e = w.ex[w.cur], d = woDraft();
  const total = sum(w.ex, x => Math.max(x.sets, workSets(x))), done = sum(w.ex, workSets);
  const setNo = workSets(e) + 1, allDone = workSets(e) >= e.sets, drop = !!d.drop;
  const nextIdx = w.ex.findIndex((x, i) => i > w.cur && workSets(x) < x.sets);
  let no = 0;
  return `<div class="stack">
    <section class="card wo-head"><div class="card-h"><span class="tag"><span class="ti" style="--m:var(--train)">${ICON.train}</span>${esc(w.title.replace(/ · .*/, ''))} läuft</span><span class="num" data-tick="start" style="font-weight:600">${clock(Date.now() - w.startedAt)}</span></div>
      <div class="bar"><span style="width:${total ? done / total * 100 : 0}%"></span></div>
      <div class="muted small" style="margin-top:6px">${done} von ${total} Sätzen${w.lastSetAt ? ` · Pause <span class="num" data-tick="rest">${clock(Date.now() - w.lastSetAt)}</span>` : ''}</div></section>

    <section class="card stack" style="gap:12px">
      <div><div class="muted small">Übung ${w.cur + 1} von ${w.ex.length}${e.hint ? ' · ' + esc(e.hint) : ''}</div><div style="font-size:24px;font-weight:700;letter-spacing:-.02em">${esc(e.name)}</div>
        <div class="small">Ziel: <b>${tgtText(e)}</b>${progPill(e)}</div>
        ${e.note ? `<div class="small" style="color:var(--train)">${esc(e.note)}</div>` : ''}
        ${e.prev ? `<div class="muted small">Letztes Mal: ${prevText(e.prev)}</div>` : ''}</div>
      ${e.log.length ? `<div class="setlist">${e.log.map((x, k) => `<button class="setchip${x.drop ? ' drop' : ''}" data-act="wo-undo" data-v="${k}" aria-label="${x.drop ? 'Dropsatz' : 'Satz'} entfernen"><b>${x.drop ? '↓' : ++no}</b> ${x.reps} × ${fmt(x.kg, 1)} kg <span>×</span></button>`).join('')}</div>` : ''}
      <div class="stack" style="gap:8px">
        ${stepper('w_reps', drop ? 'Dropsatz · Wdh.' : `Satz ${setNo} · Wdh.`, d.reps, {steps: [1]})}
        ${stepper('w_kg', 'Gewicht', d.kg, {steps: [e.step || 2.5], dec: 1, unit: 'kg'})}
      </div>
      <div class="wo-row"><button class="btn acc wide wo-big" data-act="wo-set">✓ ${drop ? 'Dropsatz' : `Satz ${setNo}${allDone ? ' (Extra)' : ''}`} erledigt</button>${e.log.length ? `<button class="btn ghost wo-drop${drop ? ' on' : ''}" data-act="wo-drop" aria-label="Dropsatz">${drop ? '✕ Drop' : '↓ Drop'}</button>` : ''}</div>
      ${allDone ? (nextIdx >= 0 ? `<button class="btn wide" data-act="wo-go" data-v="${nextIdx}">Weiter: ${esc(w.ex[nextIdx].name)} ›</button>` : `<button class="btn wide" data-act="wo-finish">Training abschließen</button>`) : ''}
    </section>

    <section class="card"><div class="card-h"><h2>Alle Übungen</h2><span class="muted small">→ für heute tauschen</span></div><div class="list">${w.ex.map((x, i) => `<div class="item ${i === w.cur ? 'today' : ''}" ${x.log.length ? '' : `data-sr="wo-swap" data-srl="Tauschen" data-src="swap" data-v="${i}"`}><span class="num-badge" style="${workSets(x) >= x.sets ? 'background:var(--shop);color:#fff' : i === w.cur ? 'background:var(--train);color:#fff' : ''}">${workSets(x) >= x.sets ? '✓' : i + 1}</span><button class="main" data-act="wo-go" data-v="${i}"><div class="t">${esc(x.name)}</div><div class="s">${workSets(x)}/${x.sets} Sätze${x.log.length > workSets(x) ? ` + ${x.log.length - workSets(x)} Drop` : ''} · Ziel ${tgtText(x)}</div></button></div>`).join('')}</div></section>

    <div class="row-actions"><button class="btn acc" style="flex:1;--accent:var(--shop)" data-act="wo-finish">Training abschließen</button><button class="btn danger" data-act="wo-cancel">Abbrechen</button></div>
  </div>`;
}
function woTicker() {
  clearInterval(woTick);
  if (!S.workout) return;
  woTick = setInterval(() => {
    if (!S.workout) return clearInterval(woTick);
    document.querySelectorAll('[data-tick="start"]').forEach(el => el.textContent = clock(Date.now() - S.workout.startedAt));
    document.querySelectorAll('[data-tick="rest"]').forEach(el => el.textContent = clock(Date.now() - S.workout.lastSetAt));
  }, 1000);
}
function shNext(title) {
  sheet('Nächstes Mal', `<p class="muted small" style="margin:0">${esc(title.replace(/ · .*/, ''))}: Ziele für dein nächstes Training, berechnet aus heute. Sie stehen beim Start automatisch in den Feldern.</p>${prevBox(title)}`, {submit: 'Fertig', mod: 'train'});
}
function woFinish() {
  const w = S.workout; if (!w) return;
  const ex = w.ex.filter(e => workSets(e)).map(e => {
    const main = e.log.filter(x => !x.drop), top = Math.max(...main.map(x => x.kg)), atTop = main.filter(x => x.kg === top);
    return exMeta({name: e.name, sets: main.length, reps: Math.min(...atTop.map(x => x.reps)), kg: top, min: e.min, max: e.max, step: e.step, log: e.log});
  });
  if (!ex.length) return toast('Noch kein Satz eingetragen. Zum Verwerfen auf „Abbrechen“.');
  const before = new Set(prList().map(r => r.name + r.date));
  const dur = Date.now() - w.startedAt;
  const id = addNow('lifts', {date: w.date, title: w.title, ex: ex.map(e => ({...e, log: arr(w.ex.find(x => x.name === e.name)?.log)})), start: w.startedAt, end: Date.now(), dur});
  S.workout = null; S.wDraft = null; woSave(); clearInterval(woTick);
  setTimeout(() => {
    const prs = prList().filter(r => !before.has(r.name + r.date) && r.date === w.date);
    shNext(w.title);
    toast(`${w.title.replace(/ · .*/, '')} gespeichert · ${fmtMin(dur)}${prs.length ? ` · 🏆 ${prs.length} neue ${prs.length === 1 ? 'Bestleistung' : 'Bestleistungen'}` : ''}`, {edit: () => shLift(find('lifts', id))});
  }, 300);
  render();
}

/* ---------- Trainingsanalyse ---------- */
const e1rm = e => (e.kg || 0) * (1 + (e.reps || 0) / 30);
const exValue = e => e.kg > 0 ? e1rm(e) : (e.reps || 0);
const liftsAsc = () => [...S.lifts].sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.ts || 0) - (b.ts || 0));
function exNames() {
  const n = []; Object.values(S.plan.templates || {}).forEach(t => arr(t).forEach(e => { if (!n.includes(e.name)) n.push(e.name); }));
  S.lifts.forEach(l => arr(l.ex).forEach(e => { if (e.name && !n.includes(e.name)) n.push(e.name); }));
  return n;
}
function exHistory(name) {
  return liftsAsc().map(l => ({l, e: arr(l.ex).find(x => x.name === name)})).filter(x => x.e && (x.e.kg > 0 || x.e.reps > 0))
    .map(({l, e}) => ({date: l.date, kg: e.kg || 0, reps: e.reps || 0, sets: e.sets || 0, v: exValue(e), bw: !(e.kg > 0)}));
}
function prList() {
  const best = {}, out = [];
  liftsAsc().forEach(l => arr(l.ex).forEach(e => { const v = exValue(e); if (!e.name || !v) return; if (best[e.name] != null && v > best[e.name] + 0.01) out.push({date: l.date, name: e.name, kg: e.kg, reps: e.reps, v}); if (best[e.name] == null || v > best[e.name]) best[e.name] = v; }));
  return out.reverse();
}
function lineChart(pts, {unit = '', dec = 0, invert = false, fmtY} = {}) {
  if (pts.length < 2) return `<p class="muted small" style="margin:0">Ab zwei Einträgen erscheint hier der Verlauf.</p>`;
  const W = 320, H = 150, L = 36, R = 10, T = 14, B = 22;
  const ys = pts.map(p => p.y); let lo = Math.min(...ys), hi = Math.max(...ys); if (hi - lo < 1e-9) { lo -= 1; hi += 1; } const padY = (hi - lo) * 0.15; lo -= padY; hi += padY;
  const x = i => L + (W - L - R) * (pts.length === 1 ? 0.5 : i / (pts.length - 1));
  const y = v => { const t = (v - lo) / (hi - lo); return T + (H - T - B) * (invert ? t : 1 - t); };
  const f = fmtY || (v => fmt(v, dec));
  let g = '';
  [lo + (hi - lo) * 0.15, (lo + hi) / 2, hi - (hi - lo) * 0.15].forEach(v => { g += `<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)" stroke-width="1"/><text x="${L-5}" y="${y(v)+3.5}" text-anchor="end" font-size="9.5" style="fill:var(--muted);font-family:var(--font)">${f(v)}</text>`; });
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.y).toFixed(1)}`).join('');
  g += `<path d="${d}" fill="none" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" style="stroke:var(--accent)"/>`;
  pts.forEach((p, i) => { const last = i === pts.length - 1; g += `<circle cx="${x(i)}" cy="${y(p.y)}" r="${last ? 4.5 : 2.5}" style="fill:${last ? 'var(--accent)' : 'var(--raise)'};stroke:var(--accent)" stroke-width="2"/>`; });
  const lastP = pts[pts.length - 1];
  g += `<text x="${Math.min(x(pts.length - 1), W - R)}" y="${y(lastP.y) - 9}" text-anchor="end" font-size="10.5" font-weight="700" style="fill:var(--fg);font-family:var(--font)">${f(lastP.y)}${unit ? ' ' + unit : ''}</text>`;
  g += `<text x="${L}" y="${H-6}" font-size="9.5" style="fill:var(--muted);font-family:var(--font)">${esc(pts[0].x)}</text><text x="${W-R}" y="${H-6}" text-anchor="end" font-size="9.5" style="fill:var(--muted);font-family:var(--font)">${esc(lastP.x)}</text>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Verlauf">${g}</svg>`;
}
function barChart(bars, {dec = 0} = {}) {
  const W = 320, H = 130, L = 8, R = 8, T = 16, B = 22, max = Math.max(1, ...bars.map(b => b.v)), bw = (W - L - R) / bars.length;
  let g = '';
  bars.forEach((b, i) => { const h = (H - T - B) * b.v / max, x = L + i * bw + bw * 0.18, w = bw * 0.64, last = i === bars.length - 1;
    g += `<rect x="${x}" y="${H - B - h}" width="${w}" height="${Math.max(0, h)}" rx="3" style="fill:var(--accent)" opacity="${last ? 1 : .5}"/>`;
    if (b.v > 0) g += `<text x="${x + w/2}" y="${H - B - h - 4}" text-anchor="middle" font-size="9" font-weight="700" style="fill:var(--fg);font-family:var(--font)">${fmt(b.v, dec)}</text>`;
    g += `<text x="${x + w/2}" y="${H - 7}" text-anchor="middle" font-size="9.5" style="fill:var(--muted);font-family:var(--font)">${esc(b.label)}</text>`; });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Wochenwerte">${g}</svg>`;
}
const shortDate = s => parseISO(s).toLocaleDateString('de-DE', {day: 'numeric', month: 'numeric'});
function vAnalysis() {
  const t = today(), wk = mondayOf(t);
  // Regelmäßigkeit: letzte 4 abgeschlossene Wochen plus aktuelle
  const planL = ORDER.filter(k => S.plan[k]?.type === 'kraft').length, planR = ORDER.filter(k => S.plan[k]?.type === 'lauf').length;
  const from = addDays(wk, -28), inRange = x => x.date >= from && x.date < wk;
  const doneL = S.lifts.filter(inRange).length, doneR = S.runs.filter(inRange).length;
  const pct = (a, b) => b ? Math.min(100, Math.round(a / b * 100)) : 0;
  const cons = pct(doneL + doneR, (planL + planR) * 4);
  // Volumen pro Woche
  const weeks = []; for (let i = 7; i >= 0; i--) { const ws = addDays(wk, -7 * i); weeks.push({label: 'KW' + isoWeek(ws), v: Math.round(sum(S.lifts.filter(l => mondayOf(l.date) === ws), l => sum(arr(l.ex), e => (e.sets || 0) * (e.reps || 0) * (e.kg || 0))) / 100) / 10}); }
  // Übung
  const names = exNames(); const ex = names.includes(S.anaEx) ? S.anaEx : (names.find(n => exHistory(n).length) || names[0] || '');
  const hist = ex ? exHistory(ex) : [], bw = hist.length && hist[hist.length - 1].bw;
  const first = hist[0], last = hist[hist.length - 1];
  const change = hist.length > 1 && first.v ? Math.round((last.v / first.v - 1) * 100) : 0;
  const prs = prList().slice(0, 6);
  // Laufen
  const runs = [...S.runs].filter(r => r.km > 0 && r.sec > 0).sort((a, b) => a.date.localeCompare(b.date)), lastRuns = runs.slice(-12);
  const bestBy = {}; runs.forEach(r => { const k = rotation().reduce((b, d) => Math.abs(d - r.km) < Math.abs(b - r.km) ? d : b, rotation()[0]); const p = r.sec / r.km; if (!bestBy[k] || p < bestBy[k].p) bestBy[k] = {p, r}; });
  // Gewicht
  const ws = [...S.weights].filter(w => w.kg > 0).sort((a, b) => a.date.localeCompare(b.date)), wl = ws[ws.length - 1];
  const w4 = ws.filter(w => w.date >= addDays(t, -28)); let rate = null;
  if (w4.length >= 2) { const a = w4[0], b = w4[w4.length - 1], days = diffDays(b.date, a.date); if (days >= 6) rate = (b.kg - a.kg) / days * 7; }
  const rateNote = rate == null ? 'Wieg dich einmal pro Woche morgens, dann erscheint hier dein Trend.' : rate < 0.2 ? 'Etwas langsam für Muskelaufbau. Wenn das 2 Wochen so bleibt: etwa 200 kcal mehr am Tag.' : rate > 0.6 ? 'Etwas schnell. Wenn das 2 Wochen so bleibt: etwa 200 kcal weniger am Tag.' : 'Im Zielbereich. Weiter so!';
  return `<div class="stack">
    <section class="card"><div class="card-h"><h2>Letzte 4 Wochen</h2></div>
      <div class="stats" style="grid-template-columns:1fr 1fr 1fr">
        <div class="stat"><div class="k">Kraft</div><div class="v">${doneL}<small>/${planL * 4}</small></div></div>
        <div class="stat"><div class="k">Läufe</div><div class="v">${doneR}<small>/${planR * 4}</small></div></div>
        <div class="stat"><div class="k">Plan erfüllt</div><div class="v">${cons}<small> %</small></div></div>
      </div>
      <div class="bar" style="margin-top:12px"><span style="width:${cons}%"></span></div></section>

    <section class="card"><div class="card-h"><h2>Kraftverlauf</h2>${hist.length > 1 ? `<span class="pill ${change >= 0 ? 'acc' : 'bad'}">${change >= 0 ? '+' : ''}${change} %</span>` : ''}</div>
      ${names.length ? `<div class="picks hscroll" style="margin-bottom:10px">${names.map(n => `<button class="pk" data-act="ana-ex" data-v="${esc(n)}" aria-pressed="${n === ex}">${esc(n)}</button>`).join('')}</div>` : ''}
      ${lineChart(hist.map(h => ({x: shortDate(h.date), y: h.v})), {unit: bw ? 'Wdh.' : 'kg', dec: bw ? 0 : 1})}
      <p class="muted small" style="margin:8px 0 0">${bw ? 'Ohne Zusatzgewicht zählt die Zahl der Wiederholungen.' : 'Geschätzte Maximalkraft für 1 Wiederholung (1RM) aus Gewicht und Wiederholungen.'}${last ? ` Zuletzt: ${last.sets}×${last.reps}${last.kg ? ` mit ${fmt(last.kg, 1)} kg` : ''}.` : ''}</p></section>

    <section class="card"><div class="card-h"><h2>Bewegtes Gewicht pro Woche</h2><span class="muted small">Tonnen</span></div>${barChart(weeks, {dec: 1})}</section>

    <section class="card"><div class="card-h"><h2>Neue Bestleistungen</h2></div>
      ${prs.length ? `<div class="list">${prs.map(r => `<div class="item"><div class="main"><div class="t">🏆 ${esc(r.name)}</div><div class="s">${fDate(r.date)}</div></div><div class="r num">${r.kg ? `${fmt(r.kg, 1)} kg × ${r.reps}` : `${r.reps} Wdh.`}</div></div>`).join('')}</div>` : '<p class="muted small" style="margin:0">Sobald du eine Übung steigerst, erscheint sie hier.</p>'}</section>

    <section class="card"><div class="card-h"><h2>Lauf-Pace</h2><span class="muted small">min/km, oben = schneller</span></div>
      ${lineChart(lastRuns.map(r => ({x: shortDate(r.date), y: r.sec / r.km})), {invert: true, fmtY: v => fDur(v)})}
      ${Object.keys(bestBy).length ? `<div class="muted small" style="margin:10px 0 6px">Bestzeiten pro km</div><div class="stats" style="grid-template-columns:repeat(${Object.keys(bestBy).length},1fr)">${Object.entries(bestBy).sort((a, b) => a[0] - b[0]).map(([k, b]) => `<div class="stat"><div class="k">${fmt(k)} km</div><div class="v">${fDur(b.p)}</div></div>`).join('')}</div>` : ''}</section>

    <section class="card"><div class="card-h"><h2>Körpergewicht</h2><button class="link" data-act="weight-new">Eintragen</button></div>
      ${wl ? `<div class="stats" style="grid-template-columns:1fr 1fr;margin-bottom:10px"><div class="stat"><div class="k">Aktuell</div><div class="v">${fmt(wl.kg, 1)}<small> kg</small></div></div><div class="stat"><div class="k">Trend pro Woche</div><div class="v">${rate == null ? '–' : (rate >= 0 ? '+' : '') + fmt(rate, 2)}<small> kg</small></div></div></div>` : ''}
      ${lineChart(ws.slice(-16).map(w => ({x: shortDate(w.date), y: w.kg})), {unit: 'kg', dec: 1})}
      <p class="muted small" style="margin:8px 0 0">Ziel Muskelaufbau: +0,25 bis 0,5 kg pro Woche. ${rateNote}</p></section>
  </div>`;
}
const lastWeight = () => [...S.weights].filter(w => w.kg > 0).sort((a, b) => b.date.localeCompare(a.date))[0];
const weighDue = () => { const w = lastWeight(); return !w || diffDays(today(), w.date) >= 7; };
function weighCard() {
  const w = lastWeight();
  return `<section class="card"><div class="card-h"><span class="tag"><span class="ti" style="--m:var(--train)">${ICON.scale}</span>Zeit zum Wiegen</span></div>
    <div class="hero"><div style="flex:1;min-width:0"><div class="muted small">${w ? `Zuletzt ${fmt(w.kg, 1)} kg am ${fDate(w.date)}` : 'Noch kein Gewicht eingetragen'}</div><div class="small">Einmal pro Woche, morgens nach dem Aufstehen.</div></div><button class="btn acc" style="--accent:var(--train)" data-act="weight-new">Eintragen</button></div></section>`;
}
function shWeight() {
  const last = [...S.weights].sort((a, b) => b.date.localeCompare(a.date))[0];
  sheet('Körpergewicht', `${datePicks(today())}${stepper('kg', 'Gewicht', last?.kg || 87.5, {steps: [0.1, 1], dec: 1, unit: 'kg'})}<p class="muted small" style="margin:0">Am besten morgens nach dem Aufstehen, vor dem Frühstück.</p>`,
  {mod: 'train', onSubmit: f => { const kg = num(f.kg), d = f.date || today(); if (!(kg > 30)) { toast('Bitte ein gültiges Gewicht einstellen.'); return false; }
    if (!needDb()) return false; const prev = S.weights.find(w => w.date === d);
    save(col('weights').doc(d).set({date: d, kg, ts: Date.now()}));
    toast(`${fmt(kg, 1)} kg eingetragen`, {undo: () => prev ? save(col('weights').doc(d).set(prev)) : save(col('weights').doc(d).delete())}); }});
}

function weekChart(weeks) {
  const W = 320, H = 130, L = 26, B = 22, T = 14, R = 4;
  const max = Math.max(5, ...weeks.map(w => w.km)); const step = max > 40 ? 20 : max > 20 ? 10 : 5; const top = Math.ceil(max/step)*step;
  const y = v => T + (H - T - B) * (1 - v/top); const bw = (W - L - R) / weeks.length;
  let g = '';
  for (let v = 0; v <= top; v += step) g += `<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)" stroke-width="1"/><text x="${L-6}" y="${y(v)+3.5}" text-anchor="end" font-size="9.5" style="fill:var(--muted);font-family:var(--font)">${v}</text>`;
  weeks.forEach((w, i) => {
    const x = L + i*bw + bw*0.2, bwid = bw*0.6, h = y(0) - y(w.km), last = i === weeks.length-1;
    g += `<rect x="${x}" y="${y(w.km)}" width="${bwid}" height="${Math.max(0,h)}" rx="3" style="fill:var(--accent)" opacity="${last ? 1 : .5}"/>`;
    g += `<text x="${x+bwid/2}" y="${H-7}" text-anchor="middle" font-size="9.5" style="fill:var(--muted);font-family:var(--font)">KW${isoWeek(w.ws)}</text>`;
    if (w.km > 0) g += `<text x="${x+bwid/2}" y="${y(w.km)-4}" text-anchor="middle" font-size="9.5" font-weight="700" style="fill:var(--fg);font-family:var(--font)">${fmt(w.km,0)}</text>`;
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Laufkilometer der letzten acht Wochen">${g}</svg>`;
}

/* --- Haushalt --- */
function vHome() {
  if (S.sub.home === 'waesche') return vLaundry();
  const list = S.chores.filter(c => (c.kind || 'putz') === 'putz').sort((a,b) => dueIn(a) - dueIn(b));
  return `<div class="stack">
    ${list.length ? `<section class="card"><div class="list">${list.map(c => { const d = dueIn(c); return `<div class="item" data-sr="chore-done" data-srl="Erledigt" data-sl="chore-del" data-sll="Löschen" data-id="${c.id}"><button class="main" data-act="chore-edit" data-id="${c.id}"><div class="t">${esc(c.name)}</div><div class="s">${c.info ? esc(c.info)+' · ' : ''}alle ${c.every} Tage · ${c.last ? 'zuletzt '+fDate(c.last) : 'erstmals '+fDate(c.next || today())}</div></button>${duePill(d)}<button class="check ${d > 0 ? 'on' : ''}" data-act="chore-done" data-id="${c.id}" aria-label="${esc(c.name)} heute erledigt">${ICON.check}</button></div>`; }).join('')}</div></section>`
    : empty('Noch kein Putzplan', 'Lege eine Aufgabe mit Rhythmus an.')}
    <button class="btn ghost wide" data-act="chore-new">Putzaufgabe hinzufügen</button>
    <p class="muted small" style="margin:0">Antippen: Aufgabe ändern oder ersetzen (Name, Raum, Rhythmus, nächster Termin). Wischen: → erledigt, ← löschen.</p>
  </div>`;
}
function vLaundry() {
  const L = laundry(), extra = S.chores.filter(c => c.kind === 'waesche' && !(c.every > 0));
  const next = L.rot.find(c => c.id === L.nextId);
  const seq = L.rot.length ? [...Array(L.rot.length)].map((_, k) => L.rot[(L.si + k) % L.rot.length]) : [];
  return `<div class="stack">
    ${next ? `<section class="card"><div class="card-h"><span class="tag"><span class="ti" style="--m:var(--home)">${ICON.home}</span>Nächste Wäsche</span>${duePill(dueIn(next))}</div>
      <div class="hero"><div style="flex:1;min-width:0"><div class="big">${esc(next.name)}</div><div class="muted small">${esc(next.info || '')} · ${fDate(L.due[next.id])}</div></div><button class="btn acc" data-act="chore-done" data-id="${next.id}">Gewaschen</button></div></section>
    <section class="card"><div class="card-h"><h2>Rotation · alle ${L.every} Tage</h2><button class="link" data-act="wash-every">Rhythmus ändern</button></div><div class="list">${seq.map((c, k) => `<div class="item" data-sl="chore-del" data-sll="Löschen" data-id="${c.id}"><span class="num-badge">${k+1}</span><button class="main" data-act="chore-edit" data-id="${c.id}"><div class="t">${esc(c.name)}</div><div class="s">${esc(c.info || '')}${c.last ? ' · zuletzt '+fDate(c.last) : ''}</div></button><span class="pill ${k === 0 ? 'acc' : ''}">${fDate(L.due[c.id])}</span><button class="btn sm ghost" data-act="chore-done" data-id="${c.id}">Heute</button></div>`).join('')}</div>
      <p class="muted small" style="margin:10px 0 0">Wäschst du eine andere Sorte als geplant, tippe dort auf „Heute“. Die Reihenfolge danach passt sich automatisch an. Antippen: ändern, ersetzen oder Position verschieben.</p></section>`
    : empty('Noch keine Wäsche-Rotation', 'Lege Waschgänge an, sie wechseln sich dann automatisch ab.')}
    ${extra.length ? `<section class="card"><div class="card-h"><h2>Bei Bedarf</h2></div><div class="list">${extra.map(c => `<div class="item"><button class="main" data-act="chore-edit" data-id="${c.id}"><div class="t">${esc(c.name)}</div><div class="s">${esc(c.info || '')}${c.last ? ' · zuletzt '+fDate(c.last) : ''}</div></button><button class="btn sm ghost" data-act="chore-done" data-id="${c.id}">Heute gewaschen</button></div>`).join('')}</div></section>` : ''}
    <button class="btn ghost wide" data-act="chore-new">Waschgang hinzufügen</button>
  </div>`;
}

/* --- Essen --- */
function vFood() {
  const s = S.sub.food;
  if (s === 'tag') {
    const tot = dayTotals(), st = S.settings, isToday = S.dayDate === today(), df = dishFor(S.dayDate);
    const eatenDish = df && S.day.entries.some(e => e.dish === df.dish.id);
    return `<div class="stack">
      <div class="daynav"><button class="btn sm ghost" data-act="day" data-v="-1" aria-label="Vorheriger Tag">‹</button><strong>${isToday ? 'Heute' : esc(fDate(S.dayDate))}</strong><button class="btn sm ghost" data-act="day" data-v="1" aria-label="Nächster Tag" ${isToday ? 'disabled' : ''}>›</button></div>
      <section class="card stack" style="gap:12px">
        <div class="card-h" style="margin:0"><h2>Tagesziele</h2><button class="link" data-act="goals">Ziele anpassen</button></div>
        <div class="rings">${ring('kcal', tot.kcal, st.kcal, '--food')}${ring('ml Wasser', S.day.water, st.water, '--home')}</div>
        ${meter('Eiweiß', tot.p, st.p, 'g')}${meter('Kohlenhydrate', tot.c, st.c, 'g')}${meter('Fett', tot.f, st.f, 'g')}
      </section>
      ${df ? `<section class="card"><div class="item" style="padding:0;border:0"><div class="main"><div class="s">Gericht des Tages</div><div class="t" style="font-size:17px">${esc(df.dish.name)}</div><div class="s">${fmt(df.dish.kcal)} kcal · E ${fmt(df.dish.p)} · K ${fmt(df.dish.c)} · F ${fmt(df.dish.f)}</div></div>${eatenDish ? '<span class="pill solid">gegessen</span>' : `<button class="btn sm acc" data-act="dish-eat" data-v="${S.dayDate}">✓ Gegessen</button>`}</div></section>` : ''}
      <section class="card stack" style="gap:10px"><div class="card-h" style="margin:0"><h2>Was hast du gegessen?</h2>${aiLeft() != null ? `<span class="muted small">noch ${aiLeft()} diesen Monat</span>` : ''}</div>${typeBox()}${recentEstimates() ? `<div class="muted small">Zuletzt geschätzt · 1 Tipp, kostenlos</div>${recentEstimates()}` : '<p class="muted small" style="margin:0">Beschreib dein Essen in eigenen Worten. Claude schätzt Menge und Nährwerte.</p>'}</section>
      <div class="row-actions"><button class="btn acc" style="flex:1" data-act="photo">📷 Foto vom Essen</button><button class="btn ghost" style="flex:1" data-act="combo">Selbst zusammenstellen</button></div>
      <section class="card"><div class="card-h"><h2>Schnell eintragen · 1 Portion</h2><button class="link" data-act="food-add">Menge wählen</button></div>${quickFoods(14) || '<p class="muted small" style="margin:0">Lege unter „Nährwerte“ Lebensmittel an.</p>'}</section>
      <section class="card stack" style="gap:11px"><div class="card-h" style="margin:0"><h2>Wasser</h2><span class="muted small num">${fmt(S.day.water)} / ${fmt(st.water)} ml</span></div>${waterBtns()}</section>
      ${S.day.entries.length ? `<section class="card"><div class="card-h"><h2>Gegessen</h2></div><div class="list">${S.day.entries.map((e,i) => `<div class="item" data-sl="entry-del" data-v="${i}"><div class="main" ${e.pid ? `data-act="photo-edit" data-v="${e.pid}" role="button"` : ''}><div class="t">${e.photo ? '📷 ' : e.typed ? '✍️ ' : ''}${esc(e.name)}${e.g ? ` <span class="muted num small">${fmt(e.g)} g</span>` : ''}</div><div class="s num">${fmt(e.kcal)} kcal · E ${fmt(e.p)} · K ${fmt(e.c)} · F ${fmt(e.f)}</div></div><button class="x" data-act="entry-del" data-v="${i}" aria-label="${esc(e.name)} entfernen">×</button></div>`).join('')}</div></section>` : ''}
    </div>`;
  }
  return vMeals();
}
function shFoods() {
  const foods = [...S.foods].sort((a,b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name, 'de'));
  sheet('Lebensmittel und Nährwerte', `<p class="muted small" style="margin:0">Werte pro 100 g. Tippe ein Lebensmittel an, um es anzupassen.</p>
    <div class="card" style="padding:2px 14px"><div class="list">${foods.map(f => `<div class="item"><button type="button" class="main" data-act="lm-edit" data-id="${f.id}"><div class="t">${esc(f.name)}</div><div class="s num">${fmt(f.kcal)} kcal · E ${fmt(f.p,1)} · K ${fmt(f.c,1)} · F ${fmt(f.f,1)} · Portion ${esc(f.plabel || fmt(f.portion || 100) + ' g')}</div></button><span class="muted">›</span></div>`).join('')}</div></div>
    <button type="button" class="btn ghost" data-act="lm-new">Lebensmittel hinzufügen</button>`, {mod:'food', submit:''});
}
function vMeals() {
  const ws = S.weekStart, days = [...Array(7)].map((_, i) => addDays(ws, i)), t = today(), L = dishList();
  if (!L.length) return `<div class="stack">${empty('Noch keine Gerichte', 'Füge Gerichte hinzu, dann füllt sich der Kochplan von selbst.', '<button class="btn sm acc" data-act="dish-new">Gericht hinzufügen</button>')}</div>`;
  const avgK = Math.round(sum(L, d => d.kcal) / L.length), avgP = Math.round(sum(L, d => d.p) / L.length);
  return `<div class="stack">
    <div class="daynav"><button class="btn sm ghost" data-act="week" data-v="-7" aria-label="Vorherige Woche">‹</button><strong>KW ${isoWeek(ws)} · ${esc(fDate(ws))} bis ${esc(fDate(days[6]))}</strong><button class="btn sm ghost" data-act="week" data-v="7" aria-label="Nächste Woche">›</button></div>
    <section class="card week"><div class="list">${days.map(d => { const r = dishFor(d); return `<div class="item ${d === t ? 'today':''}"><span class="daylabel">${wdOf(d)}</span><button class="main" data-act="dish-pick" data-v="${d}"><div class="t">${esc(r.dish.name)}</div><div class="s">${fmt(r.dish.kcal)} kcal · ${fmt(r.dish.p)} g Eiweiß${r.fixed ? ' · getauscht' : ''}</div></button><button class="btn sm ghost" data-act="dish-next" data-v="${d}" aria-label="Anderes Gericht">Tauschen</button></div>`; }).join('')}</div></section>
    <button class="btn wide acc" data-act="week-shop">Zutaten der Woche auf die Einkaufsliste</button>
    <p class="muted small" style="margin:0">Eine Hauptmahlzeit pro Tag, im Schnitt ${fmt(avgK)} kcal und ${fmt(avgP)} g Eiweiß. Tauschst du ein Gericht, rotieren die folgenden Tage ab dort weiter.</p>
    <section class="card"><div class="card-h"><h2>Gerichte in der Rotation · ${L.length}</h2><button class="link" data-act="combo-new">Hinzufügen</button></div><div class="list">${L.map((d, i) => `<div class="item"><span class="num-badge">${i+1}</span><button class="main" data-act="dish-edit" data-id="${d.id}"><div class="t">${esc(d.name)}</div><div class="s num">${fmt(d.kcal)} kcal · E ${fmt(d.p)} · K ${fmt(d.c)} · F ${fmt(d.f)}</div>${arr(d.ingr).length ? `<div class="s">${esc(arr(d.ingr).join(', '))}</div>` : ''}</button><span class="muted">›</span></div>`).join('')}</div></section>
  </div>`;
}

/* --- Vorrat & Rezept --- */
function vPantry() {
  const items = [...S.pantry].sort((a,b) => a.name.localeCompare(b.name, 'de')), o = S.rOpt;
  const have = new Set(items.map(i => i.name.toLowerCase()));
  const sug = [...new Set([...foodNames(), ...Object.keys(S.shopstats.counts || {})])].filter(n => !have.has(n.toLowerCase())).slice(0, 20);
  const ideas = items.length ? cookIdeas() : [];
  const pk = (key, opts) => `<div class="picks">${opts.map(([v,l]) => `<button class="pk" data-act="ropt" data-t="${key}" data-v="${v}" aria-pressed="${String(o[key]) === v}">${l}</button>`).join('')}</div>`;
  return `<div class="stack">
    <section class="card"><div class="card-h"><h2>Was ist noch da?</h2></div><div class="qchips">${sug.map(n => `<button class="qc" data-act="pantry-quick" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div>
      <details class="more" style="margin-top:12px"><summary>Etwas anderes eintippen</summary><form class="addbar" data-form="pantry"><input id="pantry-in" placeholder="z. B. Halloumi" autocomplete="off" enterkeyhint="done"><button class="btn acc" type="submit">Hinzufügen</button></form></details></section>
    ${items.length ? `<section class="card"><div class="card-h"><h2>Zuhause vorrätig · ${items.length}</h2><button class="link" data-act="pantry-clear">Alle löschen</button></div><div class="chips">${items.map(i => `<span class="chip"><span>${esc(i.name)}</span><button class="x" data-act="pantry-del" data-id="${i.id}" aria-label="${esc(i.name)} entfernen">×</button></span>`).join('')}</div></section>` : ''}
    ${ideas.length ? `<section class="card"><div class="card-h"><h2>Daraus kannst du kochen</h2></div><div class="list">${ideas.map(x => `<div class="item"><div class="main"><div class="t">${esc(x.d.name)}</div><div class="s">${x.miss.length ? 'Fehlt: ' + esc(x.miss.join(', ')) : 'Alles da'} · ${fmt(x.d.kcal)} kcal</div></div><button class="btn sm ${x.miss.length ? 'ghost' : 'acc'}" data-act="cook-today" data-id="${x.d.id}">Heute</button></div>`).join('')}</div></section>` : ''}
    ${items.length && sampleFn ? `<section class="card stack" style="gap:12px">
      <h2>Rezept-Wünsche</h2>
      <div class="fld"><span class="lab">Mahlzeit</span>${pk('meal', [['Frühstück','Frühstück'],['Mittagessen','Mittag'],['Abendessen','Abend'],['Snack','Snack']])}</div>
      <div class="fld"><span class="lab">Zeit</span>${pk('time', [['15','15 Min.'],['30','30 Min.'],['60','60 Min.']])}</div>
      <div class="fld"><span class="lab">Portionen</span>${pk('servings', [['1','1'],['2','2'],['4','4']])}</div>
      <div class="fld"><span class="lab">Wunsch</span>${pk('wish', [['','egal'],['eiweißreich','eiweißreich'],['vegetarisch','vegetarisch'],['leicht','leicht'],['herzhaft','herzhaft']])}</div>
      ${!sampleFn ? `<p class="note" style="margin:0">Rezeptvorschläge funktionieren nur, wenn die App angemeldet auf claude.ai geöffnet ist.</p>`
        : S.rState === 'loading' ? `<div class="thinking"><span class="dots"><i></i><i></i><i></i></span>Claude erstellt dein Rezept …<button class="btn sm ghost" data-act="recipe-stop" style="margin-left:auto">Stopp</button></div>`
        : `<button class="btn wide acc" data-act="recipe-go">${S.recipe ? 'Neues Rezept vorschlagen' : 'Rezept vorschlagen'}</button>`}
      ${S.rErr ? `<p class="note" style="margin:0;color:var(--danger)">${esc(S.rErr)}</p>` : ''}
    </section>` : ''}
    ${S.recipe ? vRecipe(S.recipe) : ''}
    ${S.recipes.length ? `<section class="card"><div class="card-h"><h2>Gespeicherte Rezepte</h2></div><div class="list">${[...S.recipes].sort((a,b) => (b.ts||0) - (a.ts||0)).map(r => `<div class="item"><button class="main" data-act="recipe-open" data-id="${r.id}"><div class="t">${esc(r.title)}</div><div class="s">${fmt(r.time_min)} Min. · ${fmt(r.kcal)} kcal · ${fmt(r.p)} g Eiweiß</div></button><button class="x" data-act="recipe-del" data-id="${r.id}" aria-label="Rezept löschen">×</button></div>`).join('')}</div></section>` : ''}
  </div>`;
}
function vRecipe(r) {
  const miss = new Set(arr(r.missing).map(x => String(x).toLowerCase()));
  const saved = r.id || S.recipes.some(x => x.title === r.title), inRot = S.dishes.some(d => d.name === r.title);
  return `<section class="card recipe stack" style="gap:14px" id="recipe">
    <div class="stack" style="gap:8px"><span class="tag"><span class="ti" style="--m:var(--food)">${ICON.food}</span>${esc(r.meal || 'Rezeptvorschlag')}</span><h3>${esc(r.title)}</h3>${r.summary ? `<p class="muted" style="margin:0">${esc(r.summary)}</p>` : ''}</div>
    <div class="row-actions"><span class="pill acc">${fmt(r.time_min)} Min.</span><span class="pill">${fmt(r.servings)} ${Number(r.servings) === 1 ? 'Portion' : 'Portionen'}</span></div>
    <div class="stats"><div class="stat"><div class="k">kcal / Portion</div><div class="v">${fmt(r.kcal)}</div></div><div class="stat"><div class="k">Eiweiß</div><div class="v">${fmt(r.p)} <small>g</small></div></div><div class="stat"><div class="k">Kohlenhydrate</div><div class="v">${fmt(r.c)} <small>g</small></div></div><div class="stat"><div class="k">Fett</div><div class="v">${fmt(r.f)} <small>g</small></div></div></div>
    <div><h2 style="margin-bottom:6px">Zutaten</h2>${arr(r.ingredients).map(i => `<div class="ing ${miss.has(String(i.item||'').toLowerCase()) ? 'miss' : ''}"><span>${esc(i.item)}</span><span>${esc(i.amount)}</span></div>`).join('')}</div>
    <div><h2 style="margin-bottom:10px">Zubereitung</h2><ol>${arr(r.steps).map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
    ${r.tip ? `<p class="note" style="margin:0">Tipp: ${esc(r.tip)}</p>` : ''}
    <div class="row-actions">
      <button class="btn sm acc" data-act="recipe-eat">Gegessen eintragen</button>
      ${inRot ? '' : '<button class="btn sm ghost" data-act="recipe-rot">In die Gerichte-Rotation</button>'}
      ${arr(r.missing).length ? '<button class="btn sm ghost" data-act="recipe-shop">Fehlendes auf Einkaufsliste</button>' : ''}
      ${arr(r.uses).length ? '<button class="btn sm ghost" data-act="recipe-used">Verbrauchtes aus Vorrat entfernen</button>' : ''}
      ${saved ? '' : '<button class="btn sm ghost" data-act="recipe-save">Rezept speichern</button>'}
    </div>
  </section>`;
}
const R_ERR = {not_granted:'Du hast die Nutzung von Claude für diese App nicht erlaubt. Lade die Seite neu, um erneut gefragt zu werden.', rate_limited:'Gerade zu viele Anfragen. Versuche es in ein paar Minuten noch einmal.', session_expired:'Bitte melde dich bei claude.ai neu an.', sampling_disabled:'Claude ist für dein Konto hier nicht verfügbar.', invalid_json:'Das Rezept kam unvollständig an. Tippe noch einmal auf „Rezept vorschlagen“.', refused:'Dazu gab es keinen Vorschlag. Ändere deinen Wunsch und versuche es erneut.'};
async function suggestRecipe() {
  if (!sampleFn || S.rState === 'loading') return;
  const o = S.rOpt, st = S.settings, tot = S.dayDate === today() ? dayTotals() : {kcal:0, p:0};
  const kcalLeft = Math.max(0, Math.round(st.kcal - tot.kcal)), pLeft = Math.max(0, Math.round(st.p - tot.p));
  const avoid = S.recipe?.title ? `\nSchlage etwas anderes vor als „${S.recipe.title}“.` : '';
  const prompt = `Du bist ein erfahrener Hobbykoch-Assistent. Schlage genau EIN alltagstaugliches Rezept vor, das hauptsächlich mit diesen Vorräten auskommt:
${S.pantry.map(i => '- ' + i.name).join('\n')}

Rahmen:
- Mahlzeit: ${o.meal}
- Maximale Zubereitungszeit: ${o.time} Minuten
- Portionen: ${o.servings}
- Wunsch: ${o.wish || 'keiner'}
- Für heute sind noch etwa ${kcalLeft} kcal und ${pLeft} g Eiweiß offen (Tagesziel ${st.kcal} kcal, ${st.p} g Eiweiß). Richte die Portion grob danach aus, gern eiweißreich.
- Salz, Pfeffer, Öl, Wasser und übliche Gewürze sind immer da. Andere fehlende Zutaten höchstens 3, nur wenn wirklich nötig.${avoid}

Antworte nur mit einem JSON-Objekt auf Deutsch in genau dieser Form:
{"title":"…","summary":"ein Satz","meal":"${o.meal}","time_min":25,"servings":${o.servings},"kcal":650,"p":45,"c":60,"f":20,"uses":["Vorrat genau wie oben geschrieben"],"missing":["fehlende Zutat"],"ingredients":[{"item":"Eier","amount":"3 Stück"}],"steps":["kurzer Schritt"],"tip":"optionaler Tipp"}
Nährwerte pro Portion, realistisch geschätzt. 4 bis 8 Schritte.`;
  rCtl = new AbortController(); S.rState = 'loading'; S.rErr = ''; render();
  try {
    const r = await sampleFn.json(prompt, {signal: rCtl.signal, cache: false});
    if (!r || typeof r !== 'object' || !r.title) throw {code:'invalid_json'};
    const n = v => Math.round(num(v));
    S.recipe = {title: String(r.title), summary: String(r.summary || ''), meal: String(r.meal || o.meal), time_min: n(r.time_min), servings: n(r.servings) || Number(o.servings), kcal: n(r.kcal), p: n(r.p), c: n(r.c), f: n(r.f),
      uses: arr(r.uses).map(String), missing: arr(r.missing).map(String), ingredients: arr(r.ingredients).map(i => ({item: String(i?.item ?? ''), amount: String(i?.amount ?? '')})), steps: arr(r.steps).map(String), tip: String(r.tip || '')};
    S.rState = 'idle'; render();
    setTimeout(() => document.getElementById('recipe')?.scrollIntoView({behavior:'smooth', block:'start'}), 80);
  } catch (e) {
    S.rState = 'idle';
    if (e?.code !== 'cancelled') S.rErr = R_ERR[e?.code] || 'Das hat nicht geklappt. Prüfe die Verbindung und versuche es erneut.';
    render();
  }
}

/* --- Auto --- */
function vCar() {
  const s = S.sub.car, {cons, avg} = fuelStats();
  const kmMonth = sum(S.trips.filter(x => inMonth(x.date)), x => x.endKm - x.startKm);
  const costMonth = sum(S.fuel.filter(x => inMonth(x.date)), x => x.cost);
  const stats = `<div class="stats">
    <div class="stat"><div class="k">km diesen Monat</div><div class="v">${fmt(kmMonth)}</div></div>
    <div class="stat"><div class="k">Tanken diesen Monat</div><div class="v">${fmt(costMonth,2)} <small>€</small></div></div>
    <div class="stat"><div class="k">Ø Verbrauch</div><div class="v">${avg ? fmt(avg,1) : '0'} <small>l/100</small></div></div>
    <div class="stat"><div class="k">Kilometerstand</div><div class="v">${fmt(lastOdo())}</div></div></div>`;
  if (s === 'fahrten') {
    const trips = [...S.trips].sort(byDateDesc), routes = topRoutes();
    return `<div class="stack">
      ${routes.length ? `<section class="card"><div class="card-h"><h2>Häufige Fahrten · 1 Tipp</h2></div><div class="qchips">${routes.map((r, i) => `<button class="qc" data-act="route-quick" data-v="${i}">${esc(r.label)}<small>${fmt(r.dist)} km</small></button>`).join('')}</div></section>` : ''}
      <button class="btn wide acc" data-act="trip-new">Fahrt eintragen</button>${stats}
      ${trips.length ? `<section class="card"><div class="list">${trips.map(t => `<div class="item" data-sl="trip-del" data-id="${t.id}"><button class="main" data-act="trip-edit" data-id="${t.id}"><div class="t">${esc(t.note || [t.from, t.to].filter(Boolean).join(' → ') || 'Fahrt')}</div><div class="s">${fDate(t.date)} · <span class="num">${fmt(t.startKm)} bis ${fmt(t.endKm)}</span></div></button><div class="r num">${fmt(t.endKm - t.startKm)} <span class="muted small">km</span></div></div>`).join('')}</div></section>`
      : empty('Noch keine Fahrt', 'Strecke und Zweck stellst du per Buttons ein. Häufige Fahrten erscheinen danach oben als 1-Tipp-Buttons.')}</div>`;
  }
  const fuel = [...S.fuel].sort((a,b) => (b.odo||0) - (a.odo||0));
  return `<div class="stack"><button class="btn wide acc" data-act="fuel-new">Tankstopp eintragen</button>${stats}
    ${fuel.length ? `<section class="card"><div class="list">${fuel.map(f => `<div class="item" data-sl="fuel-del" data-id="${f.id}"><button class="main" data-act="fuel-edit" data-id="${f.id}"><div class="t num">${fmt(f.liters,2)} l · ${fmt(f.cost,2)} €</div><div class="s">${fDate(f.date)} · ${fmt(f.odo)} km · ${f.liters ? fmt(f.cost/f.liters,3) : '0'} €/l${f.full === false ? ' · Teilfüllung' : ''}</div></button><div class="r num small">${cons[f.id] ? fmt(cons[f.id],1)+'<span class="muted"> l/100</span>' : ''}</div></div>`).join('')}</div></section>`
    : empty('Noch kein Tankstopp', 'Liter und Preis stellst du per Plus und Minus ein. Der Verbrauch wird ab dem zweiten Volltanken berechnet.')}</div>`;
}
function topRoutes() {
  const m = {};
  S.trips.forEach(t => { const label = t.note || [t.from, t.to].filter(Boolean).join(' → '); if (!label) return; const dist = t.endKm - t.startKm; const k = label + '|' + dist; (m[k] ||= {label, dist, n:0, note:t.note||'', from:t.from||'', to:t.to||''}).n++; });
  return Object.values(m).sort((a,b) => b.n - a.n).slice(0, 6);
}

/* ---------- form controls ---------- */
function stepper(name, label, val, {steps = [1], dec = 0, unit = '', min = 0} = {}) {
  const b = (s, sign) => `<button type="button" class="sb" data-act="step" data-t="${name}" data-d="${sign*s}" aria-label="${esc(label)} ${sign > 0 ? 'plus' : 'minus'} ${fmt(s, dec)}">${sign > 0 ? '+' : '−'}${steps.length > 1 ? fmt(s, dec) : ''}</button>`;
  return `<div class="stp"><span class="stp-l">${label}</span><div class="stp-c">${[...steps].reverse().map(s => b(s, -1)).join('')}<output class="sv" id="o-${name}">${fmt(val, dec)}${unit ? ` <small>${unit}</small>` : ''}</output>${steps.map(s => b(s, 1)).join('')}</div><input type="hidden" name="${name}" id="f-${name}" value="${val}" data-dec="${dec}" data-unit="${unit}" data-min="${min}"></div>`;
}
const miniStep = (name, label, val, step, dec = 0) => `<div class="ms"><span class="ml">${label}</span><div class="mr"><button type="button" data-act="step" data-t="${name}" data-d="${-step}" aria-label="${label} minus">−</button><output id="o-${name}">${fmt(val, dec)}</output><button type="button" data-act="step" data-t="${name}" data-d="${step}" aria-label="${label} plus">+</button></div><input type="hidden" name="${name}" id="f-${name}" value="${val}" data-dec="${dec}" data-min="0"></div>`;
const picks = (name, opts, cur, {hidden = true} = {}) => `<div class="picks" data-group="${name}">${opts.map(([v, l]) => `<button type="button" class="pk" data-act="pick" data-t="${name}" data-v="${esc(v)}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join('')}</div>${hidden ? `<input type="hidden" name="${name}" id="f-${name}" value="${esc(cur)}">` : ''}`;
const fld = (label, inner) => `<div class="fld"><span class="lab">${label}</span>${inner}</div>`;
const datePicks = (cur = today()) => { const opts = [[today(),'Heute'],[addDays(today(),-1),'Gestern'],[addDays(today(),-2),'Vorgestern']]; if (!opts.some(o => o[0] === cur)) opts.push([cur, fDate(cur)]); return fld('Datum', picks('date', opts, cur)); };
function setField(name, v) {
  document.querySelectorAll(`.picks[data-group="${name}"] .pk`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v))));
  const inp = document.getElementById('f-' + name); if (!inp) return;
  inp.value = v;
  const out = document.getElementById('o-' + name);
  if (out) { const dec = Number(inp.dataset.dec || 0), unit = inp.dataset.unit; out.innerHTML = `${fmt(num(v), dec)}${unit ? ` <small>${unit}</small>` : ''}`; }
  inp.dispatchEvent(new Event('input', {bubbles:true}));
}
function stepField(name, d) {
  const inp = document.getElementById('f-' + name); if (!inp) return;
  const dec = Number(inp.dataset.dec || 0), min = Number(inp.dataset.min || 0);
  setField(name, Math.max(min, rnd(num(inp.value) + Number(d), dec)));
}

/* ---------- sheets ---------- */
let sheetCtx = null;
function sheet(title, body, {onSubmit, onDelete, submit = 'Speichern', after, mod} = {}) {
  sheetCtx = {onSubmit, onDelete};
  $('#sheet-root').innerHTML = `<div class="overlay" data-act="sheet-close"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}" style="${mod ? `--accent:var(--${mod})` : ''}">
    <div class="sheet-h"><h3>${esc(title)}</h3><button class="iconbtn" data-act="sheet-close" aria-label="Schließen">×</button></div>
    <form id="sheet-form" novalidate>${body}<div class="foot">${onDelete ? '<button type="button" class="btn danger" data-act="sheet-del">Löschen</button>' : ''}${submit ? `<button class="btn acc" type="submit">${submit}</button>` : ''}</div></form>
  </div></div>`;
  const form = $('#sheet-form');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const res = await sheetCtx?.onSubmit?.(Object.fromEntries(new FormData(form)), form);
    if (res !== false) closeSheet();
  });
  after?.(form);
}
function closeSheet() { $('#sheet-root').innerHTML = ''; sheetCtx = null; }
const inp = (name, label, val = '', o = {}) => `<label>${label}<input name="${name}" id="f-${name}" value="${esc(val)}" ${o.type ? `type="${o.type}"` : ''} ${o.dec ? 'inputmode="decimal"' : ''} ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} autocomplete="off"></label>`;
const vals = (o, keys) => keys.reduce((r,k) => (r[k] = num(o[k]), r), {});

function shSettings() {
  const TW = window.TW || {};
  sheet('Einstellungen', `
    <p class="muted small" style="margin:0">Angemeldet als ${esc(TW.email?.() || '')}. Deine Daten liegen privat in deiner eigenen Datenbank.</p>
    <div class="fld"><span class="lab">Tagesüberblick um 10 Uhr</span><p class="small muted" style="margin:0" id="push-state">${esc(TW.pushState?.() || '')}</p>
      <button type="button" class="btn ghost" data-act="push-on">Mitteilungen aktivieren</button></div>
    <div class="fld"><span class="lab">Essen</span><button type="button" class="btn ghost" data-act="foods">Lebensmittel und Nährwerte</button>${aiLeft() != null ? `<p class="small muted" style="margin:0">KI-Erkennung (Foto und Text): noch ${aiLeft()} von ${S.aiusage.limit} in diesem Monat.</p>` : ''}</div>
    <div class="fld"><span class="lab">Daten</span>
      <button type="button" class="btn ghost" data-act="import">Daten importieren (JSON)</button>
      ${downloads ? '<button type="button" class="btn ghost" data-act="backup">Backup herunterladen (JSON)</button>' : ''}</div>
    <button type="button" class="btn danger" data-act="logout">Abmelden</button>
    <p class="muted small" style="margin:0;text-align:center">Tagwerk Version ${window.TAGWERK_VERSION || '?'}</p>`, {submit:'Fertig', onSubmit: () => {}});
}
async function backup() {
  const data = {exportiert: new Date().toISOString(), einstellungen:S.settings, wochenplan:S.plan, einkauf:S.shop, kraft:S.lifts, laeufe:S.runs, haushalt:S.chores, lebensmittel:S.foods, gerichte:S.dishes, kochplan:S.meals, vorrat:S.pantry, rezepte:S.recipes, fahrten:S.trips, tanken:S.fuel};
  try { await downloads.save({filename:`tagwerk-backup-${today()}.json`, data: JSON.stringify(data, null, 2)}); } catch (e) { if (e?.code !== 'declined' && e?.code !== 'cancelled') toast('Backup wurde nicht gespeichert.'); }
}
function shPlan() {
  sheet('Wochenplan', `${inp('rot', 'Lauf-Rotation in km (mit Komma trennen)', rotation().join(', '), {ph:'5, 8, 10'})}` + ORDER.map(k => { const p = S.plan[k] || {}; return `<div class="grid2" style="grid-template-columns:110px 1fr;align-items:end">
    <label>${WDN[k]}<select name="${k}_type" id="f-${k}_type"><option value="">frei</option>${Object.entries(PLAN_TYPES).map(([v,l]) => `<option value="${v}" ${p.type === v ? 'selected':''}>${l}</option>`).join('')}</select></label>
    <label>Beschreibung<input name="${k}_text" id="f-${k}_text" value="${esc(p.text || '')}" autocomplete="off"></label></div>`; }).join(''),
  {mod:'train', onSubmit: f => { if (!needDb()) return false; const plan = {...S.plan}; ORDER.forEach(k => plan[k] = {type: f[k+'_type'] || '', text: (f[k+'_text'] || '').trim()}); const rot = String(f.rot || '').split(/[;\s,]+/).map(num).filter(x => x > 0); plan.rotation = rot.length ? rot : DEF_ROT; save(one('plan').set(plan)); }});
}

/* lifts */
const liftTitles = () => { const t = Object.keys(S.plan.templates || {}); S.lifts.forEach(l => { if (l.title && !t.includes(l.title)) t.push(l.title); }); return t; };
/* Doppelte Progression: im Wiederholungsbereich +1 Wdh., am oberen Ende +Gewicht und zurück an den Anfang */
const nextTarget = e => {
  const min = e.min || 8, max = e.max || 12, step = e.step || 2.5;
  return (e.reps || 0) >= max ? {...e, reps: min, kg: rnd((e.kg || 0) + step, 2), up: 'kg'} : {...e, reps: Math.max(min, (e.reps || min) + 1), up: 'reps'};
};
const exMeta = e => ({name: e.name, sets: e.sets, reps: e.reps, kg: e.kg, ...(e.min ? {min: e.min} : {}), ...(e.max ? {max: e.max} : {}), ...(e.step ? {step: e.step} : {}), ...(arr(e.log).length ? {log: e.log} : {})});
/* Prognose: Ziel je Satz aus der letzten Einheit desselben Plans, mit Stillstand-Erkennung */
const exSetsOf = e => { const at = arr(e.log).filter(x => !x.drop && x.kg === e.kg).map(x => x.reps); return at.length ? at : Array(Math.max(1, e.sets || 1)).fill(e.reps || 0); };
const padSets = (R, n) => { R = R.slice(0, n); while (R.length < n) R.push(Math.min(...R)); return R; };
function progTarget(name, title, t = {}) {
  const lifts = [...S.lifts].sort(byDateDesc), has = l => arr(l.ex).some(e => e.name === name && (e.kg > 0 || e.reps > 0));
  let hist = lifts.filter(l => l.title === title && has(l)); const samePlan = hist.length > 0;
  if (!hist.length) hist = lifts.filter(has);
  if (!hist.length) return {...t, name};
  const ex0 = hist[0].ex.find(x => x.name === name);
  if (!(ex0.kg > 0) && t.kg > 0) return {...t, name};
  const min = t.min ?? ex0.min ?? 8, max = t.max ?? ex0.max ?? 12, step = t.step ?? ex0.step ?? 2.5;
  const N = t.sets || ex0.sets || 3, clamp = v => Math.min(max, Math.max(min, v));
  const H = hist.slice(0, 5).map(l => { const e = l.ex.find(x => x.name === name); return {kg: e.kg || 0, R: padSets(exSetsOf(e), N)}; });
  let noProg = 0;
  for (let i = 0; i + 1 < H.length; i++) { const a = H[i], b = H[i + 1]; if (a.kg !== b.kg || sum(a.R, x => x) > sum(b.R, x => x)) break; noProg++; }
  const K = H[0].kg, R = H[0].R, avg = sum(R, x => x) / R.length;
  let kg = K, targets, up, note = '';
  if (noProg >= 3 && K > 0) { kg = Math.round(K * 0.9 / step) * step; if (kg >= K) kg = K - step; kg = Math.max(0, rnd(kg, 2)); targets = R.map(() => clamp(Math.max(...R))); up = 'deload'; note = 'Dreimal kein Fortschritt: etwa 10 % leichter, danach geht es wieder aufwärts.'; }
  else if (avg < min && K > 0) { kg = Math.max(0, rnd(K - step, 2)); targets = R.map(() => min); up = 'down'; note = `Letztes Mal unter ${min} Wdh.: eine Stufe leichter.`; }
  else if (R.every(x => x >= max)) { kg = rnd(K + step, 2); targets = R.map(() => min); up = 'kg'; }
  else if (noProg === 2) { targets = H[1].R.map(x => clamp(x + 1)); up = 'hold'; note = 'Zweimal kein Fortschritt: gleiches Ziel noch einmal.'; }
  else { targets = R.map(x => clamp(x + 1)); up = 'reps'; }
  return {...t, name, sets: N, reps: Math.min(...targets), kg, targets, up, note, min, max, step, hint: t.hint, samePlan, prev: {sets: R.length, reps: Math.min(...R), kg: K, list: R}};
}
function liftRows(title) {
  const tpl = arr(S.plan.templates?.[title]);
  const last = [...S.lifts].sort(byDateDesc).find(l => l.title === title);
  // Alle Übungen der Vorlage, plus Zusatzübungen der letzten Einheit dieses Plans
  const names = [...tpl.map(e => e.name), ...arr(last?.ex).map(e => e.name).filter(n => !tpl.some(t => t.name === n))];
  return names.map(name => progTarget(name, title, tpl.find(x => x.name === name) || {}));
}
const PROG_LBL = {kg: e => '+' + fmt(e.step || 2.5, 1) + ' kg', reps: () => '+1 Wdh.', hold: () => 'Halten', deload: () => 'Entlastung', down: e => '−' + fmt(e.step || 2.5, 1) + ' kg'};
const progPill = e => e.up && PROG_LBL[e.up] ? ` <span class="pill ${e.up === 'kg' || e.up === 'reps' ? 'acc' : e.up === 'hold' ? '' : 'warn'}">${PROG_LBL[e.up](e)}</span>` : '';
const tgtText = e => { const t = arr(e.targets); return `${t.length && new Set(t).size > 1 ? t.join(' · ') : `${e.sets} × ${e.reps}`} Wdh.${e.kg ? ` mit ${fmt(e.kg, 1)} kg` : ''}`; };
const prevText = p => `${arr(p.list).length && new Set(p.list).size > 1 ? p.list.join(' · ') : `${p.sets}×${p.reps}`}${p.kg ? ` mit ${fmt(p.kg, 1)} kg` : ''}`;
const prevBox = title => { const rows = liftRows(title); return rows.length ? `<div class="prevbox">${rows.map(e => `<div class="pv"><div class="hd"><span class="t">${esc(e.name)}</span>${progPill(e)}</div><div class="v num">${tgtText(e)}</div>${e.note ? `<div class="muted small">${esc(e.note)}</div>` : ''}</div>`).join('')}</div>` : '<p class="muted small">Noch keine Übungen.</p>'; };
let liftDraft = null;
function shLift(l, preset) {
  const wd = WD[new Date().getDay()], p = S.plan[wd];
  const titles = liftTitles();
  const title = l?.title ?? preset?.title ?? (p?.type === 'kraft' && p.text ? p.text : titles[0] || 'Krafttraining');
  const date = l?.date ?? preset?.date ?? today();
  liftDraft = {l, title, date, rows: preset?.rows || (l ? arr(l.ex).map(e => ({...e})) : liftRows(title))};
  const rows = liftDraft.rows;
  sheet(l ? 'Krafteinheit bearbeiten' : 'Krafteinheit', `
    ${datePicks(date)}
    ${titles.length ? fld('Einheit', `<div class="picks">${titles.map(t => `<button type="button" class="pk" data-act="lift-title" data-v="${esc(t)}" aria-pressed="${t === title}">${esc(t.replace(/ · .*/, ''))}<small>${esc((t.split(' · ')[1] || ''))}</small></button>`).join('')}</div>`) : ''}
    <input type="hidden" name="title" value="${esc(title)}">
    ${rows.length && !l ? `<p class="muted small" style="margin:0">Das ist dein Ziel für heute: eine Wiederholung mehr als letztes Mal, am oberen Ende mehr Gewicht. Schaffst du weniger, trag einfach ein, was du geschafft hast.</p>` : ''}
    <div class="stack" style="gap:8px">${rows.map((e, i) => `<div class="exc"><div class="hd"><span>${esc(e.name)}${progPill(e)}</span><button type="button" class="x" data-act="ex-del" data-v="${i}" aria-label="${esc(e.name)} entfernen">×</button></div>
      ${e.hint || e.prev || e.min ? `<div class="muted small" style="margin-top:-6px">${[e.min && e.max ? `Bereich ${e.min} bis ${e.max} Wdh.` : '', e.hint || '', e.prev ? `zuletzt ${prevText(e.prev)}` : '', e.note || ''].filter(Boolean).map(esc).join(' · ')}</div>` : ''}
      <div class="mini">${miniStep(`ex${i}_sets`, 'Sätze', e.sets ?? 3, 1)}${miniStep(`ex${i}_reps`, 'Wdh.', e.reps ?? 10, 1)}${miniStep(`ex${i}_kg`, 'kg', e.kg ?? 0, e.step || 2.5, 1)}</div></div>`).join('')}</div>
    <details class="more"><summary>Übung hinzufügen</summary><div class="addbar"><input id="ex-new" placeholder="z. B. Butterfly" autocomplete="off"><button type="button" class="btn acc" data-act="ex-add">Hinzufügen</button></div></details>`,
  {mod:'train', onSubmit: (f) => {
    const ex = liftDraft.rows.map((e, i) => exMeta({...e, sets: num(f[`ex${i}_sets`]), reps: num(f[`ex${i}_reps`]), kg: num(f[`ex${i}_kg`])})).filter(e => e.name);
    if (!ex.length) { toast('Füge mindestens eine Übung hinzu.'); return false; }
    const data = {date: f.date || today(), title: f.title, ex};
    l ? updItem('lifts', l.id, data) : addItem('lifts', data);
  }, onDelete: l && (() => delItem('lifts', l.id))});
}
function liftSnapshot() {
  const f = Object.fromEntries(new FormData($('#sheet-form')));
  return {date: f.date, rows: liftDraft.rows.map((e, i) => ({...e, sets: num(f[`ex${i}_sets`]), reps: num(f[`ex${i}_reps`]), kg: num(f[`ex${i}_kg`])}))};
}

/* runs */
function shRun(r) {
  const rot = rotation(), km = r ? r.km : rot[nextRunIdx()];
  const mins = r ? Math.round(r.sec / 60) : Math.round(km * avgPace() / 60);
  const opts = [...new Set([...rot, ...(r ? [r.km] : [])])].map(k => [String(k), `${fmt(k, k % 1 ? 1 : 0)} km`]);
  sheet(r ? 'Lauf bearbeiten' : 'Lauf eintragen', `
    ${datePicks(r?.date || today())}
    ${fld('Distanz', picks('kmp', opts, String(km), {hidden:false}))}
    ${stepper('km', 'Distanz genau', km, {steps:[0.1, 1], dec:1, unit:'km'})}
    ${stepper('min', 'Dauer', mins, {steps:[1, 5], unit:'min'})}
    <p class="muted small" style="margin:0;font-weight:700" id="pace-out"></p>
    <details class="more"><summary>Notiz hinzufügen</summary>${picks('note', [['','keine'],['locker','locker'],['zügig','zügig'],['Intervalle','Intervalle'],['Wettkampf','Wettkampf']], r?.note || '')}</details>`,
  {mod:'train', onSubmit: f => {
    const km = num(f.km), sec = Math.round(num(f.min) * 60);
    if (km <= 0 || sec <= 0) { toast('Bitte Distanz und Dauer einstellen.'); return false; }
    const data = {date: f.date || today(), km, sec, note: f.note || ''};
    r ? updItem('runs', r.id, data) : addItem('runs', data);
  }, onDelete: r && (() => delItem('runs', r.id)),
  after: form => { const upd = () => { const k = num(form.km.value), s = num(form.min.value) * 60; $('#pace-out').textContent = k > 0 && s > 0 ? `Pace ${pace(s, k)} min/km` : ''; }; form.addEventListener('input', upd); upd(); }});
}

/* chores */
function shChore(c) {
  const kind = c?.kind || S.sub.home, w = kind === 'waesche', L = laundry();
  const inRot = c && w && c.every > 0, rotIds = L.rot.map((_, k) => L.rot[((L.si || 0) + k) % L.rot.length].id), pos = inRot ? rotIds.indexOf(c.id) : -1; // Reihenfolge wie angezeigt, 1 = als Nächstes
  const whenOpts = [...(c ? [['keep', 'wie bisher']] : []), ['0', 'heute'], ['1', 'morgen'], ['3', 'in 3 Tagen'], ['7', 'in 1 Woche']];
  sheet(c ? 'Ändern oder ersetzen' : (w ? 'Neuer Waschgang' : 'Neue Putzaufgabe'), `
    ${inp('name', w ? 'Wäsche' : 'Aufgabe', c?.name || '', {ph: w ? 'z. B. Handtücher' : 'z. B. Bad putzen'})}
    ${inp('info', w ? 'Temperatur oder Programm' : 'Raum', c?.info || '', {ph: w ? 'z. B. 60 °C' : 'z. B. Bad'})}
    ${w ? fld('Art', picks('mode', [['rot','In der Rotation'],['bedarf','Bei Bedarf']], c ? (c.every > 0 ? 'rot' : 'bedarf') : 'rot'))
        + (inRot && rotIds.length > 1 && !(c.last && pos === rotIds.length - 1) ? fld('Position in der Rotation', picks('pos', rotIds.map((_, i) => [String(i), String(i + 1)]), String(pos))) : '')
      : stepper('every', 'Rhythmus', c ? c.every : 7, {steps:[1, 7], unit:'Tage', min:1}) + fld(c ? 'Nächstes Mal fällig' : 'Erstes Mal fällig', picks('when', whenOpts, c ? 'keep' : '0'))}
    ${c ? '<p class="muted small" style="margin:0">Ersetzen: Einfach Name und Angaben überschreiben. Der Platz im Plan bleibt erhalten.</p>' : ''}`,
  {mod:'home', onSubmit: f => {
    if (!f.name.trim()) { toast('Bitte einen Namen eintragen.'); return false; }
    let data = {kind, name: f.name.trim(), info: f.info.trim()};
    if (w) {
      data.every = f.mode === 'bedarf' ? 0 : (L.every || 7);
      if (data.every && !inRot) data.order = Math.max(0, ...L.rot.map(x => x.order || 0)) + 1;
      if (inRot && f.pos != null && String(f.pos) !== String(pos)) {
        const ids = rotIds.filter(id => id !== c.id); ids.splice(num(f.pos), 0, c.id);
        ids.forEach((id, i) => { if (id !== c.id) updItem('chores', id, {order: i}); }); data.order = ids.indexOf(c.id);
      }
    } else {
      data.every = Math.max(1, Math.round(num(f.every)));
      if (f.when && f.when !== 'keep') { data.next = addDays(today(), num(f.when)); data.last = ''; }
    }
    c ? updItem('chores', c.id, data) : addItem('chores', {last:'', next: today(), hist: [], ...data});
  }, onDelete: c && (() => delItem('chores', c.id))});
}
function shWashEvery() {
  const L = laundry(); if (!L.rot.length) return;
  sheet('Rhythmus der Wäsche', `${stepper('every', 'Alle', L.every || 7, {steps:[1], unit:'Tage', min:1})}<p class="muted small" style="margin:0">Gilt für alle Waschgänge in der Rotation.</p>`,
  {mod:'home', onSubmit: f => { const e = Math.max(1, Math.round(num(f.every))); L.rot.forEach(c => updItem('chores', c.id, {every: e})); toast(`Wäsche jetzt alle ${e} Tage`); }});
}

/* food */
function addFoodEntry(food, g) {
  ensureToday();
  const k = g / 100;
  S.day.entries = [...S.day.entries, {name: food.name, g, kcal: Math.round(food.kcal*k), p: rnd(food.p*k, 1), c: rnd(food.c*k, 1), f: rnd(food.f*k, 1)}];
  touchDay();
  updItem('foods', food.id, {uses: (food.uses || 0) + 1});
}
function shFoodAdd() {
  const foods = [...S.foods].sort((a,b) => (b.uses||0) - (a.uses||0) || a.name.localeCompare(b.name, 'de'));
  const f0 = foods[0];
  sheet('Essen eintragen', `
    ${foods.length ? `${fld('Lebensmittel', picks('food', foods.map(f => [f.id, esc(f.name)]), f0.id))}
    ${fld('Menge', picks('mult', [['0.5','½ Portion'],['1','1 Portion'],['1.5','1½'],['2','2 Portionen']], '1', {hidden:false}))}
    ${stepper('g', 'Gramm', f0.portion || 100, {steps:[10, 50], unit:'g'})}` : '<p class="note" style="margin:0">Lege zuerst unter „Nährwerte“ Lebensmittel an.</p>'}
    <p class="muted small num" style="margin:0;font-weight:700" id="calc-out"></p>
    <details class="more"><summary>Ohne Lebensmittel, nur Kalorien</summary><div class="stack" style="gap:8px">${stepper('mk', 'kcal', 0, {steps:[10, 100]})}${stepper('mp', 'Eiweiß', 0, {steps:[1, 10], unit:'g'})}<input type="hidden" name="manual" id="f-manual" value=""><button type="button" class="btn ghost" data-act="food-manual">Nur diese Werte eintragen</button></div></details>`,
  {mod:'food', submit: foods.length ? 'Eintragen' : '', onSubmit: f => {
    const food = S.foods.find(x => x.id === f.food); if (!food) return false;
    addFoodEntry(food, num(f.g) || food.portion || 100);
  }, after: form => {
    const upd = () => { const food = S.foods.find(x => x.id === form.food?.value); if (!food) return; const g = num(form.g.value), k = g/100; $('#calc-out').textContent = `${fmt(g)} g = ${fmt(food.kcal*k)} kcal · E ${fmt(food.p*k,1)} · K ${fmt(food.c*k,1)} · F ${fmt(food.f*k,1)}`; };
    form.addEventListener('input', e => {
      if (e.target.name === 'food') { const food = S.foods.find(x => x.id === e.target.value); if (food) setField('g', rnd((food.portion || 100) * 1, 0)); setField('mult', '1'); }
      upd();
    }); upd(); }});
}
function shGoals() {
  const s = S.settings;
  sheet('Tagesziele', `${stepper('kcal','Kalorien',s.kcal,{steps:[50],unit:'kcal'})}${stepper('water','Wasser',s.water,{steps:[250],unit:'ml'})}${stepper('p','Eiweiß',s.p,{steps:[5],unit:'g'})}${stepper('c','Kohlenhydrate',s.c,{steps:[10],unit:'g'})}${stepper('f','Fett',s.f,{steps:[5],unit:'g'})}`,
  {mod:'food', onSubmit: f => { if (!needDb()) return false; save(one('settings').set({...S.settings, ...vals(f, ['kcal','p','c','f','water'])})); }});
}
function shFood(x) {
  sheet(x ? 'Lebensmittel bearbeiten' : 'Lebensmittel anlegen', `
    ${inp('name','Name',x?.name || '',{ph:'z. B. Magerquark'})}
    <p class="muted small" style="margin:0">Werte pro 100 g, wie auf der Verpackung.</p>
    ${stepper('kcal','kcal',x?.kcal ?? 100,{steps:[1,10]})}${stepper('p','Eiweiß',x?.p ?? 0,{steps:[0.5,5],dec:1,unit:'g'})}${stepper('c','Kohlenhydrate',x?.c ?? 0,{steps:[0.5,5],dec:1,unit:'g'})}${stepper('f','Fett',x?.f ?? 0,{steps:[0.5,5],dec:1,unit:'g'})}${stepper('portion','Portion',x?.portion ?? 100,{steps:[10,50],unit:'g'})}`,
  {mod:'food', onSubmit: f => {
    if (!f.name.trim()) { toast('Bitte einen Namen eintragen.'); return false; }
    const data = {name: f.name.trim(), ...vals(f, ['kcal','p','c','f','portion'])};
    x ? updItem('foods', x.id, data) : addItem('foods', data);
  }, onDelete: x && (() => delItem('foods', x.id))});
}
function eatDish(date) {
  const r = dishFor(date); if (!r) return;
  if (S.dayDate !== date) { subDay(date); setTimeout(() => eatDish2(r.dish), 600); return; }
  eatDish2(r.dish);
}
function eatDish2(d) {
  if (S.day.entries.some(e => e.dish === d.id)) return toast('Schon eingetragen.');
  S.day.entries = [...S.day.entries, {name: d.name, dish: d.id, kcal: d.kcal, p: d.p, c: d.c, f: d.f}]; touchDay();
  toast(`${d.name} eingetragen.`);
}
function shDishPick(date) {
  const L = dishList(), cur = dishFor(date);
  sheet(fDateLong(date), `<div class="list">${L.map(d => `<div class="item"><button type="button" class="main" data-act="dish-set" data-v="${date}" data-id="${d.id}"><div class="t">${esc(d.name)}${d.id === cur?.dish.id ? ' <span class="pill acc">geplant</span>' : ''}</div><div class="s num">${fmt(d.kcal)} kcal · ${fmt(d.p)} g Eiweiß</div></button></div>`).join('')}</div>
    ${cur?.fixed ? '<button type="button" class="btn ghost" data-act="dish-reset" data-v="'+date+'">Zurück zur normalen Rotation</button>' : ''}
    ${date === today() ? '<button type="button" class="btn ghost" data-act="dish-eat" data-v="'+date+'">Heutiges Gericht als gegessen eintragen</button>' : ''}`, {mod:'food', submit:''});
}
function shDish(d) {
  sheet(d ? 'Gericht bearbeiten' : 'Gericht hinzufügen', `
    ${inp('name','Name',d?.name || '',{ph:'z. B. Hähnchen-Reis-Bowl'})}
    <p class="muted small" style="margin:0">Nährwerte pro Portion.</p>
    ${stepper('kcal','kcal',d?.kcal ?? 800,{steps:[10,50]})}${stepper('p','Eiweiß',d?.p ?? 50,{steps:[1,5],unit:'g'})}${stepper('c','Kohlenhydrate',d?.c ?? 80,{steps:[1,5],unit:'g'})}${stepper('f','Fett',d?.f ?? 25,{steps:[1,5],unit:'g'})}
    <label>Zutaten (eine pro Zeile)<textarea name="ingr" id="f-ingr">${esc(arr(d?.ingr).join('\n'))}</textarea></label>`,
  {mod:'food', onSubmit: f => {
    if (!f.name.trim()) { toast('Bitte einen Namen eintragen.'); return false; }
    const data = {name: f.name.trim(), ...vals(f, ['kcal','p','c','f']), ingr: f.ingr.split('\n').map(x => x.trim()).filter(Boolean)};
    if (d) updItem('dishes', d.id, data); else addItem('dishes', {...data, order: Math.max(0, ...S.dishes.map(x => x.order || 0)) + 1});
  }, onDelete: d && (() => delItem('dishes', d.id))});
}

/* Baukasten: Mahlzeit aus Lebensmitteln zusammenstellen */
const foodById = id => S.foods.find(f => f.id === id);
const partsTotals = parts => parts.reduce((t, {food, g}) => { const f = foodById(food); if (!f) return t; const k = g / 100; t.kcal += f.kcal*k; t.p += f.p*k; t.c += f.c*k; t.f += f.f*k; return t; }, {kcal:0, p:0, c:0, f:0});
const roundT = t => ({kcal: Math.round(t.kcal), p: Math.round(t.p), c: Math.round(t.c), f: Math.round(t.f)});
const numDe = n => String(rnd(n, 1)).replace('.', ',');
const ingrOf = parts => parts.map(({food, g}) => { const f = foodById(food); if (!f) return null; return `${f.name} ${f.unit ? `${numDe(g / (f.portion || 100))} ${f.unit}` : `${fmt(g)} g`}`; }).filter(Boolean);
const comboParts = f => S.foods.map(fd => ({food: fd.id, g: Math.round(num(f['c_' + fd.id]) * (fd.portion || 100))})).filter(p => p.g > 0);
function autoName(parts) {
  const ns = [...parts].sort((a, b) => partsTotals([b]).kcal - partsTotals([a]).kcal).map(p => foodById(p.food)?.name).filter(Boolean);
  return ns.length > 1 ? `${ns[0]} mit ${ns.slice(1, 3).join(' und ')}` : ns[0] || 'Eigene Mahlzeit';
}
const cstep = (id, v) => `<div class="cstep"><button type="button" data-act="step" data-t="c_${id}" data-d="-0.5" aria-label="weniger">−</button><output id="o-c_${id}">${fmt(v, 1)}</output><button type="button" data-act="step" data-t="c_${id}" data-d="0.5" aria-label="mehr">+</button><input type="hidden" name="c_${id}" id="f-c_${id}" value="${v}" data-dec="1" data-min="0"></div>`;
function shCombo(dish, asDish = false) {
  const foods = [...S.foods].sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name, 'de'));
  if (!foods.length) return toast('Lege zuerst unter „Nährwerte“ Lebensmittel an.');
  const cur = {}; arr(dish?.parts).forEach(p => { const f = foodById(p.food); if (f) cur[p.food] = rnd(p.g / (f.portion || 100), 1); });
  const mode = dish ? 'edit' : asDish ? 'new' : 'eat';
  sheet(dish ? 'Gericht bearbeiten' : asDish ? 'Neues Gericht' : 'Mahlzeit zusammenstellen', `
    ${inp('name', 'Name (optional)', dish?.name || '', {ph: 'wird sonst automatisch vergeben'})}
    <p class="muted small" style="margin:0">Mit + und − stellst du die Portionen ein (je ½ Portion).</p>
    <div class="card" style="padding:2px 14px"><div class="list">${foods.map(f => `<div class="item"><div class="main"><div class="t">${esc(f.name)}</div><div class="s">1 Portion = ${esc(f.plabel || fmt(f.portion || 100) + ' g')} · ${fmt(f.kcal * (f.portion || 100) / 100)} kcal</div></div>${cstep(f.id, cur[f.id] || 0)}</div>`).join('')}</div></div>
    <div class="note num" id="combo-sum" style="margin:0;font-weight:600"></div>
    ${mode === 'eat' ? '<button type="button" class="btn ghost" data-act="combo-save">Stattdessen als Gericht in die Rotation</button>' : ''}`,
  {mod: 'food', submit: mode === 'eat' ? 'Gegessen eintragen' : mode === 'new' ? 'In die Rotation' : 'Speichern', onSubmit: f => {
    const parts = comboParts(f); if (!parts.length) { toast('Wähle mindestens ein Lebensmittel.'); return false; }
    const name = f.name.trim() || autoName(parts), t = roundT(partsTotals(parts));
    if (mode === 'edit') return void updItem('dishes', dish.id, {name, parts, ingr: ingrOf(parts), ...t});
    if (mode === 'new') { addItem('dishes', {name, parts, ingr: ingrOf(parts), ...t, order: Math.max(0, ...S.dishes.map(x => x.order || 0)) + 1}); return void toast(`${name} ist jetzt in der Rotation.`); }
    ensureToday(); S.day.entries = [...S.day.entries, {name, ...t}]; touchDay(); toast(`${name} eingetragen.`);
  }, onDelete: dish && (() => delItem('dishes', dish.id)),
  after: form => { const upd = () => { const parts = comboParts(Object.fromEntries(new FormData(form))), t = partsTotals(parts); $('#combo-sum').textContent = parts.length ? `Summe: ${fmt(t.kcal)} kcal · E ${fmt(t.p)} g · K ${fmt(t.c)} g · F ${fmt(t.f)} g` : 'Noch nichts ausgewählt.'; }; form.addEventListener('input', upd); upd(); }});
}
function cookIdeas() {
  const have = new Set(S.pantry.map(i => i.name.toLowerCase()));
  return dishList().filter(d => arr(d.parts).length).map(d => {
    const names = d.parts.map(p => foodById(p.food)?.name).filter(Boolean), miss = names.filter(n => !have.has(n.toLowerCase()));
    return {d, miss, ok: names.length - miss.length};
  }).filter(x => x.ok > 0).sort((a, b) => a.miss.length - b.miss.length || b.ok - a.ok).slice(0, 6);
}

/* car */
function shTrip(t) {
  const odo = t?.startKm ?? lastOdo(), dist = t ? t.endKm - t.startKm : 10;
  sheet(t ? 'Fahrt bearbeiten' : 'Fahrt eintragen', `
    ${datePicks(t?.date || today())}
    ${odo > 0 ? stepper('startKm', 'km-Stand Start', odo, {steps:[1, 100]}) : inp('startKm', 'Aktueller Kilometerstand (einmalig)', '', {dec:1, ph:'z. B. 52.000'})}
    ${fld('Strecke', picks('distp', [['5','5 km'],['10','10 km'],['20','20 km'],['30','30 km'],['50','50 km'],['100','100 km']], String(dist), {hidden:false}))}
    ${stepper('dist', 'Strecke genau', dist, {steps:[1, 10], unit:'km'})}
    ${fld('Zweck', picks('note', PURPOSES.map(p => [p, p]), t?.note || 'Arbeit'))}
    <p class="muted small num" style="margin:0;font-weight:700" id="dist-out"></p>`,
  {mod:'car', onSubmit: f => {
    const s = num(String(f.startKm).replace(/\./g, '')), d = num(f.dist);
    if (!(s > 0) || !(d > 0)) { toast('Bitte Kilometerstand und Strecke einstellen.'); return false; }
    const data = {date: f.date || today(), startKm: s, endKm: s + d, note: f.note, from: t?.from || '', to: t?.to || ''};
    t ? updItem('trips', t.id, data) : addItem('trips', data);
  }, onDelete: t && (() => delItem('trips', t.id)),
  after: form => { const upd = () => { const s = num(String(form.startKm.value).replace(/\./g, '')), d = num(form.dist.value); $('#dist-out').textContent = s > 0 && d > 0 ? `Neuer km-Stand: ${fmt(s + d)}` : ''; }; form.addEventListener('input', upd); upd(); }});
}
function shFuel(x) {
  const last = [...S.fuel].sort((a,b) => (b.odo||0) - (a.odo||0))[0];
  const odo = x?.odo ?? lastOdo(), liters = x?.liters ?? last?.liters ?? 40, ppl = x ? (x.liters ? x.cost / x.liters : 1.75) : (last?.liters ? last.cost / last.liters : 1.75);
  sheet(x ? 'Tankstopp bearbeiten' : 'Tankstopp', `
    ${datePicks(x?.date || today())}
    ${odo > 0 ? stepper('odo', 'Kilometerstand', odo, {steps:[10, 100]}) : inp('odo', 'Kilometerstand', '', {dec:1, ph:'z. B. 52.400'})}
    ${stepper('liters', 'Liter', rnd(liters, 1), {steps:[0.5, 5], dec:1, unit:'l'})}
    ${stepper('ppl', 'Preis pro Liter', rnd(ppl, 3), {steps:[0.01, 0.1], dec:3, unit:'€'})}
    ${fld('Füllung', picks('full', [['1','Vollgetankt'],['0','Teilfüllung']], x?.full === false ? '0' : '1'))}
    <p class="muted small num" style="margin:0;font-weight:700" id="ppl-out"></p>`,
  {mod:'car', onSubmit: f => {
    const l = num(f.liters), data = {date: f.date || today(), odo: num(String(f.odo).replace(/\./g, '')), liters: l, cost: rnd(l * num(f.ppl), 2), full: f.full !== '0'};
    if (!data.odo || !data.liters) { toast('Bitte Kilometerstand und Liter einstellen.'); return false; }
    x ? updItem('fuel', x.id, data) : addItem('fuel', data);
  }, onDelete: x && (() => delItem('fuel', x.id)),
  after: form => { const upd = () => { const l = num(form.liters.value), p = num(form.ppl.value); $('#ppl-out').textContent = `Betrag: ${fmt(l * p, 2)} €`; }; form.addEventListener('input', upd); upd(); }});
}

/* ---------- Sofort-Aktionen mit Rückgängig ---------- */
function quickRun(km) {
  km = km || rotation()[nextRunIdx()];
  const sec = Math.round(km * avgPace()), id = addNow('runs', {date: today(), km, sec, note: ''}); if (!id) return;
  toast(`Lauf ${fmt(km, km % 1 ? 1 : 0)} km in ${fDur(sec)} eingetragen`, {undo: () => delItem('runs', id), edit: () => shRun(find('runs', id))});
}
function liftDefaultTitle() { const p = S.plan[WD[new Date().getDay()]]; return p?.type === 'kraft' && p.text ? p.text : liftTitles()[0] || 'Krafttraining'; }
function quickLift(title) {
  title = title || liftDefaultTitle(); const rows = liftRows(title), ex = rows.map(e => exMeta({...e, log: arr(e.targets).map(reps => ({reps, kg: e.kg || 0}))}));
  if (!ex.length) return shLift();
  const id = addNow('lifts', {date: today(), title, ex}); if (!id) return;
  const ups = rows.filter(e => e.up === 'kg').length;
  toast(`${title.replace(/ · .*/, '')} eingetragen${ups ? `, ${ups}× mehr Gewicht` : ''}`, {undo: () => delItem('lifts', id), edit: () => shLift(find('lifts', id))});
}
function eatToday() {
  const r = dishFor(today()); if (!r) return;
  ensureToday(); const d = r.dish;
  if (S.day.entries.some(e => e.dish === d.id)) return toast('Schon eingetragen.');
  S.day.entries = [...S.day.entries, {name: d.name, dish: d.id, kcal: d.kcal, p: d.p, c: d.c, f: d.f}]; touchDay();
  toast(`${d.name} eingetragen`, {undo: () => { S.day.entries = S.day.entries.filter(e => e.dish !== d.id); touchDay(); }});
}
function choreDone(c) {
  const t = today(); if (c.last === t && c.kind !== 'waesche') return toast('Heute schon erledigt.');
  const prev = {last: c.last || '', doneAt: c.doneAt || 0, hist: arr(c.hist)};
  updItem('chores', c.id, {last: t, doneAt: Date.now(), hist: [t, ...arr(c.hist)].slice(0, 12)});
  toast(c.kind === 'waesche' ? `${c.name}: gewaschen` : c.every > 0 ? `${c.name}: erledigt, wieder in ${c.every} Tagen` : `${c.name}: erledigt`, {undo: () => updItem('chores', c.id, prev)});
}
function quickFood(f) {
  addFoodEntry(f, f.portion || 100);
  toast(`${f.name} eingetragen (${f.plabel || fmt(f.portion || 100) + ' g'})`, {undo: () => { const i = S.day.entries.map(e => e.name).lastIndexOf(f.name); if (i >= 0) { S.day.entries = S.day.entries.filter((_, k) => k !== i); touchDay(); } }});
}

/* ---------- Foto-Erkennung ---------- */
const PHOTO_ERR = {
  credit: 'Foto-Erkennung pausiert: API-Guthaben oder Monatslimit erreicht. Trag die Mahlzeit über den Baukasten ein.',
  permission: 'Der API-Schlüssel darf dieses Modell nicht nutzen.',
  missing: 'Die Foto-Erkennung ist noch nicht eingerichtet.',
  key: 'Der API-Schlüssel stimmt nicht. Bitte in GitHub prüfen.',
  rate: 'Gerade zu viele Anfragen. Versuch es in einer Minute noch einmal.',
  offline: 'Keine Verbindung. Foto-Erkennung braucht Internet.',
  refusal: 'Dieses Foto konnte nicht ausgewertet werden.',
  empty: 'Auf dem Foto wurde kein Essen erkannt.'
};
let photoRun = 0;
function pickPhoto() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'environment');
  inp.onchange = () => { const f = inp.files?.[0]; if (f) analyzeFood(f); };
  inp.click();
}
function shrinkImage(file, max = 1280) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.82).split(',')[1]);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Bild')); };
    img.src = url;
  });
}
const photoTotals = items => items.reduce((t, i) => { t.kcal += i.kcal; t.p += i.p; t.c += i.c; t.f += i.f; return t; }, {kcal:0, p:0, c:0, f:0});
function photoItem(i, g = i.g) {
  const fd = i.food && foodById(i.food);
  if (fd) { const k = g / 100; return {...i, g, kcal: fd.kcal*k, p: fd.p*k, c: fd.c*k, f: fd.f*k}; }
  const k = i.g0 > 0 ? g / i.g0 : 1;
  return {...i, g, kcal: i.kcal0*k, p: i.p0*k, c: i.c0*k, f: i.f0*k};
}
async function analyzeFood(file, text = '') {
  const run = ++photoRun;
  sheet(text ? 'Wird geschätzt' : 'Foto wird ausgewertet', `<div class="thinking" style="padding:18px 0"><span class="dots"><i></i><i></i><i></i></span>${text ? `Claude schätzt „${esc(text)}“ …` : 'Claude schaut sich dein Essen an …'}</div><p class="muted small" style="margin:0">Das dauert meist ${text ? '5 bis 15' : '10 bis 30'} Sekunden.</p>`, {mod:'food', submit:''});
  let image = '';
  if (!text) { try { image = await shrinkImage(file); } catch { closeSheet(); return toast('Das Foto konnte nicht gelesen werden.'); } }
  const foods = S.foods.map(f => ({id: f.id, name: f.name, portion: f.portion || 100, plabel: f.plabel || ''}));
  const res = await (window.TW?.analyzePhoto?.(text ? {text, foods} : {image, mediaType: 'image/jpeg', foods}) ?? Promise.resolve({error: 'missing'}));
  if (run !== photoRun || !$('#sheet-root').innerHTML) return;
  closeSheet();
  if (res.error === 'limit') return toast(res.detail || 'Monatslimit erreicht.');
  if (res.error) {
    const msg = PHOTO_ERR[res.error] || (text ? 'Die Schätzung hat nicht geklappt.' : 'Die Foto-Erkennung hat nicht geklappt.');
    if (!res.detail) return toast(msg);
    return sheet(text ? 'Essen schätzen' : 'Foto-Erkennung', `<p style="margin:0">${esc(msg)}</p><div class="fld"><span class="lab">Antwort von Claude</span><p class="note num" style="margin:0;user-select:text;-webkit-user-select:text">${esc(res.detail)}</p></div><p class="muted small" style="margin:0">Du kannst den Text markieren und kopieren.</p>`, {mod:'food', submit:'OK', onSubmit: () => {}});
  }
  const r = res.result || {};
  const items = arr(r.items).filter(i => num(i.grams) > 0).map(i => {
    const food = foodById(String(i.food_id || '')) ? String(i.food_id) : '';
    return photoItem({food, name: food ? foodById(food).name : String(i.name || 'Unbekannt'), g: Math.round(num(i.grams)), g0: num(i.grams), kcal0: num(i.kcal), p0: num(i.p), c0: num(i.c), f0: num(i.f)});
  });
  if (!items.length) return toast(r.note ? String(r.note) : text ? 'Daraus konnte kein Essen erkannt werden.' : PHOTO_ERR.empty);
  ensureToday();
  const t = roundT(photoTotals(items)), pid = 'ph' + Date.now();
  const cleanItems = items.map(i => ({...i, kcal: rnd(i.kcal, 1), p: rnd(i.p, 1), c: rnd(i.c, 1), f: rnd(i.f, 1)}));
  const entry = {name: String(r.title || (text ? text : 'Mahlzeit (Foto)')), ...t, photo: !text, typed: !!text, pid, conf: String(r.confidence || ''), note: String(r.note || ''), items: cleanItems};
  S.day.entries = [...S.day.entries, entry]; touchDay();
  if (text && db) save(col('aimeals').doc(slug(text)).set({text, title: entry.name, ...t, items: cleanItems, note: entry.note, uses: 1, ts: Date.now()}));
  toast(`${text ? '✍️' : '📷'} ${entry.name}: ${fmt(t.kcal)} kcal, ${fmt(t.p)} g Eiweiß`, {undo: () => { S.day.entries = S.day.entries.filter(e => e.pid !== pid); touchDay(); }, edit: () => shPhotoEdit(pid)});
}
function reAddEstimate(m) {
  ensureToday(); const pid = 'ph' + Date.now();
  S.day.entries = [...S.day.entries, {name: m.title, kcal: m.kcal, p: m.p, c: m.c, f: m.f, typed: true, pid, note: m.note || '', items: arr(m.items)}]; touchDay();
  updItem('aimeals', m.id, {uses: (m.uses || 0) + 1, ts: Date.now()});
  toast(`✍️ ${m.title}: ${fmt(m.kcal)} kcal`, {undo: () => { S.day.entries = S.day.entries.filter(e => e.pid !== pid); touchDay(); }, edit: () => shPhotoEdit(pid)});
}
const aiLeft = () => S.aiusage.limit ? (S.aiusage.month === today().slice(0, 7) ? Math.max(0, S.aiusage.limit - (S.aiusage.n || 0)) : S.aiusage.limit) : null;
const typeBox = () => `<form class="addbar" data-form="typed"><input id="typed-in" placeholder="z. B. 2 Leberkäswecken" autocomplete="off" enterkeyhint="send" maxlength="300"><button class="btn acc" style="--accent:var(--food)" type="submit">Schätzen</button></form>`;
const recentEstimates = (n = 8) => { const m = [...S.aimeals].sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, n); return m.length ? `<div class="qchips">${m.map(x => `<button type="button" class="qc" data-act="typed-again" data-id="${x.id}">${esc(x.title)}<small>${fmt(x.kcal)} kcal</small></button>`).join('')}</div>` : ''; };
function shPhotoEdit(pid) {
  const e = S.day.entries.find(x => x.pid === pid); if (!e) return;
  const items = arr(e.items);
  sheet(e.typed ? 'Eintrag anpassen' : 'Foto-Eintrag anpassen', `
    ${inp('name', 'Name', e.name)}
    ${e.note ? `<p class="note" style="margin:0">${esc(e.note)}</p>` : ''}
    ${items.map((i, k) => stepper(`pg${k}`, esc(i.name), Math.round(i.g), {steps:[10, 50], unit:'g'})).join('')}
    <div class="note num" id="photo-sum" style="margin:0;font-weight:600"></div>`,
  {mod:'food', onSubmit: f => {
    const nx = items.map((i, k) => photoItem(i, num(f[`pg${k}`]))).filter(i => i.g > 0);
    const t = roundT(photoTotals(nx));
    S.day.entries = S.day.entries.map(x => x.pid === pid ? {...x, name: f.name.trim() || x.name, ...t, items: nx.map(i => ({...i, kcal: rnd(i.kcal, 1), p: rnd(i.p, 1), c: rnd(i.c, 1), f: rnd(i.f, 1)}))} : x);
    touchDay(); toast('Foto-Eintrag angepasst');
  }, onDelete: () => { S.day.entries = S.day.entries.filter(x => x.pid !== pid); touchDay(); },
  after: form => { const upd = () => { const f = Object.fromEntries(new FormData(form)); const t = photoTotals(items.map((i, k) => photoItem(i, num(f[`pg${k}`])))); $('#photo-sum').textContent = `Summe: ${fmt(t.kcal)} kcal · E ${fmt(t.p)} g · K ${fmt(t.c)} g · F ${fmt(t.f)} g`; }; form.addEventListener('input', upd); upd(); }});
}

/* ---------- Einrichtung beim ersten Start (neues Konto) ---------- */
const needsSetup = () => S.status === 'ready' && window.TW?.loaded?.() !== false && ['settings', 'plan', 'lifts', 'runs', 'foods'].every(n => S.got.has(n)) && !S.hasSettings && !Object.keys(S.plan).length && !S.lifts.length && !S.runs.length && !S.foods.length;
const GOALS = [['aufbau', 'Muskeln aufbauen'], ['halten', 'Gewicht halten'], ['ab', 'Abnehmen']];
const ACTS = [['1.4', 'Wenig<small>Bürojob, kaum Sport</small>'], ['1.6', 'Mittel<small>3 bis 4x Sport</small>'], ['1.8', 'Viel<small>fast täglich Sport</small>']];
const DAYTYPES = [['kraft', 'Kraft'], ['lauf', 'Lauf'], ['ruhe', 'Ruhe'], ['', 'frei']];
function setupGoals(o) {
  const kg = num(o.kg), bmr = 10 * kg + 6.25 * num(o.cm) - 5 * num(o.age) + (o.sex === 'm' ? 5 : -161);
  const r = (v, s) => Math.round(v / s) * s;
  const kcal = r(bmr * num(o.act) + ({aufbau: 300, halten: 0, ab: -400}[o.goal] || 0), 50);
  const p = r(kg * (o.goal === 'halten' ? 1.8 : 2), 5), f = r(kg * 0.9, 5);
  return {kcal, p, f, c: Math.max(0, r((kcal - p * 4 - f * 9) / 4, 10)), water: r(kg * 35, 250)};
}
function vSetup() {
  const o = S.ob || {step: 1}, kraftDays = ORDER.filter(k => o['pl_' + k] === 'kraft');
  const head = (n, t, sub) => `<header class="top"><div><div class="eyebrow"><i></i>Einrichtung · Schritt ${n} von 4</div><h1>${t}</h1></div></header>${sub ? `<p class="muted" style="margin:-6px 0 14px">${sub}</p>` : ''}`;
  const nav = (next = 'Weiter') => `<div class="row-actions" style="margin-top:6px">${o.step > 1 && o.step < 5 ? '<button type="button" class="btn ghost" data-act="ob-back">Zurück</button>' : ''}<button type="button" class="btn acc" style="flex:1" data-act="ob-next">${next}</button></div>`;
  let body = '';
  if (o.step === 1) body = head(1, 'Über dich', 'Willkommen bei Tagwerk. Ein paar Angaben, damit deine Tagesziele passen.') + `<section class="card stack">
      ${fld('Geschlecht', picks('sex', [['w', 'weiblich'], ['m', 'männlich']], o.sex || ''))}
      <div class="grid2" style="grid-template-columns:1fr 1fr 1fr">${inp('age', 'Alter', o.age || '', {dec: true, ph: 'Jahre'})}${inp('cm', 'Größe', o.cm || '', {dec: true, ph: 'cm'})}${inp('kg', 'Gewicht', o.kg || '', {dec: true, ph: 'kg'})}</div>
      ${fld('Dein Ziel', picks('goal', GOALS, o.goal || ''))}
      ${fld('Wie aktiv bist du?', picks('act', ACTS, o.act || ''))}</section>${nav()}`;
  else if (o.step === 2) { const g = o.goals || (o.goals = setupGoals(o)); body = head(2, 'Tagesziele', 'Berechnet aus deinen Angaben. Passe an, was nicht stimmt. Später geht das unter Essen › Ziele anpassen.') + `<section class="card stack" style="gap:8px">
      ${stepper('kcal', 'Kalorien', g.kcal, {steps: [50], unit: 'kcal'})}${stepper('p', 'Eiweiß', g.p, {steps: [5], unit: 'g'})}${stepper('c', 'Kohlenhydrate', g.c, {steps: [10], unit: 'g'})}${stepper('f', 'Fett', g.f, {steps: [5], unit: 'g'})}${stepper('water', 'Wasser', g.water, {steps: [250], unit: 'ml'})}</section>${nav()}`; }
  else if (o.step === 3) body = head(3, 'Deine Trainingswoche', 'Was machst du an welchem Tag? Nicht sicher: einfach „frei“ lassen, du kannst es jederzeit ändern.') + `<section class="card stack" style="gap:12px">
      ${ORDER.map(k => fld(WDN[k], picks('pl_' + k, DAYTYPES, o['pl_' + k] || ''))).join('')}
      ${inp('rot', 'Laufstrecken in km (nur wenn du läufst, mit Komma trennen)', o.rot || '', {ph: 'z. B. 5, 8, 10'})}</section>${nav()}`;
  else if (o.step === 4) body = head(4, kraftDays.length ? 'Deine Krafttrainings' : 'Fast geschafft', kraftDays.length ? 'Jeder Krafttag bekommt einen eigenen Plan. Gib ihm einen Schwerpunkt, die Übungen trägst du danach ein.' : 'Alles bereit. Deine Listen starten leer und füllen sich, während du die App nutzt.') +
      (kraftDays.length ? `<section class="card stack">${kraftDays.map((k, i) => inp('foc_' + k, `${WDN[k]} · Plan ${String.fromCharCode(65 + i)}`, o['foc_' + k] || '', {ph: 'z. B. Oberkörper, Beine, Ganzkörper'})).join('')}</section>` : '') + nav('Einrichtung abschließen');
  else body = `<header class="top"><div><div class="eyebrow"><i></i>Fertig</div><h1>Los geht's 🎉</h1></div></header><section class="card stack" style="gap:10px">
      <p style="margin:0">Deine Ziele und dein Wochenplan sind gespeichert. So machst du weiter:</p>
      <div class="list">${[
        kraftDays.length ? ['🏋️', 'Übungen eintragen', 'Training › Kraft: Plan nach links wischen oder „Bearbeiten“'] : null,
        ['🥗', 'Lebensmittel anlegen', 'Einstellungen (Zahnrad) › Lebensmittel und Nährwerte'],
        ['📸', 'Essen per Foto oder Text', `Essen › Ernährung, ${S.aiusage.limit || 50} Erkennungen pro Monat`],
        ['🔔', 'Mitteilungen', 'App zum Home-Bildschirm hinzufügen, dann in den Einstellungen aktivieren'],
      ].filter(Boolean).map(([i, t, s]) => `<div class="item"><span style="font-size:22px">${i}</span><div class="main"><div class="t">${t}</div><div class="s">${s}</div></div></div>`).join('')}</div></section>
      <button type="button" class="btn acc wide" data-act="ob-done">Zur App</button>`;
  return `<form id="ob-form" class="stack" onsubmit="return false">${body}</form>`;
}
function setupRead() { S.ob ||= {step: 1}; const f = $('#ob-form'); if (f) Object.assign(S.ob, Object.fromEntries(new FormData(f))); }
function setupNext() {
  setupRead(); const o = S.ob;
  if (o.step === 1) {
    if (!o.sex || !o.goal || !o.act) return toast('Bitte Geschlecht, Ziel und Aktivität wählen.');
    if (!(num(o.age) >= 12 && num(o.age) <= 100 && num(o.cm) >= 120 && num(o.cm) <= 230 && num(o.kg) >= 35 && num(o.kg) <= 250)) return toast('Bitte Alter, Größe (cm) und Gewicht (kg) prüfen.');
    o.goals = null;
  }
  if (o.step === 2) o.goals = vals(o, ['kcal', 'p', 'c', 'f', 'water']);
  if (o.step === 3) {
    const rot = String(o.rot || '').split(/[;\s,]+/).map(num).filter(x => x > 0);
    if (ORDER.some(k => o['pl_' + k] === 'lauf') && !rot.length) return toast('Bitte trag deine Laufstrecken ein, z. B. 5, 8.');
  }
  if (o.step === 4) return setupSave();
  o.step++; render(); scrollTo(0, 0);
}
function setupSave() {
  if (!needDb()) return;
  const o = S.ob, rot = String(o.rot || '').split(/[;\s,]+/).map(num).filter(x => x > 0), plan = {templates: {}};
  let n = 0;
  ORDER.forEach(k => {
    const type = o['pl_' + k] || '';
    if (type !== 'kraft') return plan[k] = {type, text: ''};
    const foc = String(o['foc_' + k] || '').trim(), title = `Kraft ${String.fromCharCode(65 + n++)}${foc ? ' · ' + foc : ''}`;
    plan.templates[title] = []; plan[k] = {type, text: title};
  });
  if (rot.length) plan.rotation = rot;
  save(one('plan').set(plan));
  save(one('settings').set({...o.goals, body: {sex: o.sex, age: num(o.age), cm: num(o.cm), kg: num(o.kg), goal: o.goal, act: num(o.act), at: today()}, onboarded: true}));
  save(col('weights').doc(today()).set({date: today(), kg: num(o.kg), ts: Date.now()}));
  o.step = 5; render(); scrollTo(0, 0);
}

/* ---------- Garmin ---------- */
const G_ERR = {
  no_key: 'Garmin ist noch nicht verbunden.',
  garmin_key: 'Der Garmin-Schlüssel ist ungültig oder abgelaufen. Erstell in Garmin Connect einen neuen.',
  missing: 'Die Garmin-Verbindung ist noch nicht eingerichtet.',
  offline: 'Keine Verbindung.',
  auth: 'Bitte neu anmelden.'
};
const garminOn = () => !!S.garminsync.last;
const agoText = isoTs => { const m = Math.round((Date.now() - Date.parse(isoTs)) / 60000); return m < 1 ? 'gerade eben' : m < 60 ? `vor ${m} Min.` : m < 1440 ? `vor ${Math.round(m / 60)} Std.` : fDate(isoTs.slice(0, 10)); };
let gAutoAt = 0;
async function garminSync({quiet = false, days, dash = false} = {}) {
  if (S.gState === 'running' || !window.TW?.garminSync) return;
  S.gState = 'running'; S.gErr = ''; if (!quiet) render();
  const r = await window.TW.garminSync(days, dash);
  S.gState = 'idle';
  if (r.error) {
    S.gErr = r.error === 'no_key' || r.error === 'missing' ? '' : (G_ERR[r.error] || 'Garmin-Abruf hat nicht geklappt.') + (r.detail && !G_ERR[r.error] ? ` (${r.detail})` : '');
    if (['no_key', 'missing', 'not_owner'].includes(r.error)) S.gOff = true;
    if (!quiet) toast(G_ERR[r.error] || 'Garmin-Abruf hat nicht geklappt.');
    return render();
  }
  S.gOff = false;
  if (r.added) toast(`⌚ ${r.added} ${r.added === 1 ? 'neuer Lauf' : 'neue Läufe'} von Garmin${r.replaced ? `, ${r.replaced} Handeintrag ersetzt` : ''}`);
  else if (!quiet) toast('⌚ Alles aktuell, kein neuer Lauf');
  render();
}
const isMain = () => window.TW?.isMain?.() ?? true;
function garminAuto() {
  if (!isMain() || S.gOff || S.status !== 'ready' || !navigator.onLine || !['heute', 'train'].includes(S.tab)) return;
  const last = Date.parse(S.garminsync.last || 0) || 0;
  if (Date.now() - last < 15 * 60000 || Date.now() - gAutoAt < 15 * 60000) return;
  gAutoAt = Date.now(); garminSync({quiet: true});
}
function garminCard() {
  const g = S.garminsync;
  return `<section class="card"><div class="hero"><span class="ti" style="--m:var(--car)">${ICON.watch}</span><div style="flex:1;min-width:0"><div style="font-weight:600">Garmin Forerunner</div><div class="muted small">${S.gState === 'running' ? 'Rufe Garmin-Daten ab …' : g.last ? `Abgerufen ${agoText(g.last)}${g.total != null ? ` · ${g.total} Aktivitäten in 60 Tagen` : ''}` : 'Noch nicht abgerufen'}</div>${S.gErr ? `<div class="small" style="color:var(--danger)">${esc(S.gErr)}</div>` : ''}</div><button class="btn sm ghost" data-act="garmin-sync" ${S.gState === 'running' ? 'disabled' : ''}>Abrufen</button></div></section>`;
}

/* ---------- Plus-Knopf: Schnellmenü ---------- */
function shQuick() {
  const t = today(), df = dishFor(t), km = rotation()[nextRunIdx()], routes = CAR_ON && lastOdo() ? topRoutes() : [];
  const ran = S.runs.some(r => r.date === t), lifted = S.lifts.some(l => l.date === t), ate = df && S.day.entries.some(e => e.dish === df.dish.id);
  const tile = (act, v, icon, mod, label, sub, done) => `<button type="button" class="qtile ${done ? 'is-done' : ''}" data-act="${act}" ${v != null ? `data-v="${esc(v)}"` : ''}><span class="ti" style="--m:var(--${mod})">${ICON[icon]}</span><b>${label}</b><small>${done ? 'heute erledigt' : sub}</small></button>`;
  const sug = shopSuggest(S.shop.map(i => i.name)).slice(0, 12);
  sheet('Schnell eintragen', `
    <div class="qgrid">
      ${tile('q-water', 500, 'drop', 'home', '+500 ml', `Wasser · ${fmt(S.day.water)} ml`)}
      ${tile('q-run', km, 'train', 'train', `${fmt(km)} km`, 'Lauf erledigt', ran)}
      ${tile('q-lift', null, 'train', 'train', 'Kraft', 'Plan geschafft', lifted)}
      ${df ? tile('q-eat', null, 'food', 'food', 'Gegessen', esc(df.dish.name), ate) : ''}
      ${CAR_ON ? tile('q-trip', null, 'car', 'car', 'Fahrt', 'Strecke wählen') + tile('q-fuel', null, 'fuel', 'car', 'Tanken', 'Liter und Preis') : ''}
      ${tile('photo', null, 'food', 'food', 'Foto', 'Essen erkennen')}
      ${tile('q-weight', null, 'scale', 'train', 'Gewicht', lastWeight() ? `zuletzt ${fmt(lastWeight().kg, 1)} kg` : 'eintragen')}
      ${tile('q-shop', null, 'shop', 'shop', 'Einkauf', `${S.shop.filter(i => !i.done).length} offen`)}
    </div>
    <div class="fld"><span class="lab">Essen beschreiben</span>${typeBox()}${recentEstimates(6)}</div>
    ${routes.length ? `<div class="fld"><span class="lab">Häufige Fahrten · 1 Tipp</span><div class="qchips">${routes.map((r, i) => `<button type="button" class="qc" data-act="route-quick" data-v="${i}">${esc(r.label)}<small>${fmt(r.dist)} km</small></button>`).join('')}</div></div>` : ''}
    <div class="fld"><span class="lab">Gegessen · 1 Portion</span>${quickFoods(17)}</div>
    <div class="fld"><span class="lab">Auf die Einkaufsliste</span><div class="qchips">${sug.map(n => `<button type="button" class="qc" data-act="shop-quick" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>`, {submit: ''});
}

/* ---------- Wischgesten ---------- */
let sw = null, swallowClick = false;
document.addEventListener('touchstart', e => {
  const it = e.target.closest('.item[data-sr], .item[data-sl]'); if (!it || e.touches.length > 1) return;
  sw = {it, x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, on: false};
}, {passive: true});
document.addEventListener('touchmove', e => {
  if (!sw) return;
  const dx = e.touches[0].clientX - sw.x, dy = e.touches[0].clientY - sw.y;
  if (!sw.on) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; }
    if (Math.abs(dx) < 12) return;
    sw.on = true; const it = sw.it, bg = document.createElement('div');
    bg.className = 'swipe-bg'; bg.innerHTML = `<span>${esc(it.dataset.srl || 'Erledigt')}</span><span>${esc(it.dataset.sll || 'Löschen')}</span>`;
    bg.style.top = it.offsetTop + 'px'; bg.style.height = it.offsetHeight + 'px'; it.parentElement.insertBefore(bg, it); it.classList.add('swiping'); sw.bg = bg;
  }
  let d = dx; if (d > 0 && !sw.it.dataset.sr) d = 0; if (d < 0 && !sw.it.dataset.sl) d = 0;
  sw.dx = d; sw.it.style.transform = `translateX(${d}px)`;
  sw.bg.className = 'swipe-bg ' + (d > 0 ? 'r ' + (sw.it.dataset.src || '') : 'l ' + (sw.it.dataset.slc || '')) + (Math.abs(d) > 80 ? ' go' : '');
}, {passive: true});
document.addEventListener('touchend', () => {
  if (!sw) return; const s0 = sw; sw = null; if (!s0.on) return;
  swallowClick = true; setTimeout(() => { swallowClick = false; }, 350);
  const act = s0.dx > 80 ? s0.it.dataset.sr : s0.dx < -80 ? s0.it.dataset.sl : null;
  s0.it.style.transition = 'transform .2s'; s0.it.style.transform = '';
  setTimeout(() => { s0.bg?.remove(); s0.it.style.transition = ''; s0.it.classList.remove('swiping'); }, 200);
  if (act) ACT[act]?.(s0.it.dataset.v, s0.it);
});

/* ---------- actions ---------- */
const find = (n, id) => S[n].find(x => x.id === id);
async function addShop(name) {
  name = name.trim(); if (!name) return;
  if (S.shop.some(i => !i.done && i.name.toLowerCase() === name.toLowerCase())) return toast(`${name} steht schon auf der Liste.`);
  await addItem('shop', {name, done:false}); bumpShop(name);
}
async function addPantry(names) {
  const have = new Set(S.pantry.map(i => i.name.toLowerCase()));
  for (const name of names.map(x => x.trim()).filter(x => x && !have.has(x.toLowerCase()))) { have.add(name.toLowerCase()); await addItem('pantry', {name}); }
}
const ACT = {
  tab: v => { S.tab = v; store.set('tab', v); if (v !== 'food') ensureToday(); render(); scrollTo(0,0); },
  sub: v => { S.sub[S.tab] = v; store.set('sub', S.sub); if (S.tab === 'food' && v !== 'tag') ensureToday(); render(); },
  go: v => ACT.tab(v),
  settings: () => shSettings(),
  backup: () => backup(),
  'push-on': async () => { const r = await window.TW?.enablePush?.(); toast(r || 'Fertig'); const el = document.getElementById('push-state'); if (el) el.textContent = window.TW?.pushState?.() || ''; },
  import: () => window.TW?.importFile?.(),
  logout: () => window.TW?.logout?.(),
  'sheet-close': (v, el, ev) => { if (ev.target === el) closeSheet(); },
  'sheet-del': (v, el) => { if (!el.classList.contains('armed')) { el.classList.add('armed'); el.textContent = 'Wirklich löschen?'; return; } sheetCtx?.onDelete?.(); closeSheet(); },
  step: (v, el) => stepField(el.dataset.t, el.dataset.d),
  pick: (v, el) => { const t = el.dataset.t; setField(t, v);
    if (t === 'kmp') setField('km', v); if (t === 'distp') setField('dist', v);
    if (t === 'mult') { const food = S.foods.find(x => x.id === $('#f-food')?.value); if (food) setField('g', Math.round((food.portion || 100) * num(v))); } },
  'shop-quick': v => addShop(v),
  'auto-toggle': async () => { if (!needDb()) return; const next = {...S.autoshop, off: !S.autoshop.off}; S.autoshop = next; render(); await save(one('autoshop').set(next)); if (!next.off) scheduleSync(); },
  'shop-toggle': (v, el) => { const i = find('shop', el.dataset.id); if (i) updItem('shop', i.id, {done: !i.done, doneAt: Date.now()}); },
  'shop-del': (v, el) => delUndo('shop', el.dataset.id),
  'shop-clear': async () => { for (const i of S.shop.filter(i => i.done)) await delItem('shop', i.id); },
  'shop-to-pantry': async () => { const done = S.shop.filter(i => i.done); await addPantry(done.map(i => i.name)); for (const i of done) await delItem('shop', i.id); toast(`${done.length} Sachen im Vorrat`); },
  'plan-edit': () => shPlan(),
  'lift-new': () => shLift(), 'lift-edit': (v, el) => shLift(find('lifts', el.dataset.id)),
  'lift-title': v => { const snap = liftSnapshot(); shLift(liftDraft.l, {title: v, date: snap.date, rows: liftRows(v)}); },
  'ex-del': v => { const snap = liftSnapshot(); snap.rows.splice(Number(v), 1); shLift(liftDraft.l, {title: liftDraft.title, date: snap.date, rows: snap.rows}); },
  'ex-add': () => { const name = $('#ex-new').value.trim(); if (!name) return; const snap = liftSnapshot(); snap.rows.push({name, sets:3, reps:10, kg:0}); shLift(liftDraft.l, {title: liftDraft.title, date: snap.date, rows: snap.rows}); },
  'run-new': () => shRun(), 'run-edit': (v, el) => shRun(find('runs', el.dataset.id)),
  'chore-new': () => shChore(), 'wash-every': () => shWashEvery(), 'chore-del': (v, el) => delUndo('chores', el.dataset.id), 'chore-edit': (v, el) => shChore(find('chores', el.dataset.id)),
  'chore-done': (v, el) => { const c = find('chores', el.dataset.id); if (c) choreDone(c); },
  quick: () => shQuick(),
  photo: () => { closeSheet(); pickPhoto(); },
  'photo-edit': v => shPhotoEdit(v),
  'typed-again': (v, el) => { const m = find('aimeals', el.dataset.id); if (m) { closeSheet(); reAddEstimate(m); } },
  'q-water': () => { closeSheet(); ensureToday(); S.day.water = (S.day.water || 0) + 500; touchDay(); toast('+500 ml Wasser', {undo: () => { S.day.water = Math.max(0, S.day.water - 500); touchDay(); }}); },
  'q-run': v => { closeSheet(); quickRun(num(v)); }, 'q-lift': () => { closeSheet(); quickLift(); }, 'q-eat': () => { closeSheet(); eatToday(); },
  'q-trip': () => shTrip(), 'q-fuel': () => shFuel(),
  'run-del': (v, el) => delUndo('runs', el.dataset.id, 'Lauf'), 'lift-del': (v, el) => delUndo('lifts', el.dataset.id, 'Krafteinheit'),
  'trip-del': (v, el) => delUndo('trips', el.dataset.id, 'Fahrt'), 'fuel-del': (v, el) => delUndo('fuel', el.dataset.id, 'Tankstopp'),
  'review-done': v => { needDb() && save(one('weekreview').set({last: v})); toast('Woche abgeschlossen. Auf eine gute neue Woche!'); },
  'toast-undo': () => { const f = toastCtx?.undo; hideToast(); f?.(); },
  'toast-edit': () => { const f = toastCtx?.edit; hideToast(); f?.(); },
  'wo-start': v => woStart(v || liftDefaultTitle()),
  'wo-resume': () => { S.tab = 'train'; S.sub.train = 'kraft'; store.set('tab', 'train'); store.set('sub', S.sub); render(); scrollTo(0, 0); },
  'wo-set': () => { const w = S.workout; if (!w) return; const e = w.ex[w.cur], reps = Math.round(num($('#f-w_reps')?.value)), kg = rnd(num($('#f-w_kg')?.value), 2);
    if (!(reps > 0)) return toast('Bitte Wiederholungen einstellen.');
    const drop = !!S.wDraft?.drop;
    e.log.push({reps, kg, t: Date.now(), ...(drop ? {drop: true} : {})}); w.lastSetAt = Date.now(); S.wDraft = null;
    if (!drop && workSets(e) >= e.sets) { const nx = w.ex.findIndex((x, i) => i > w.cur && workSets(x) < x.sets); if (nx >= 0) { toast(`${e.name} fertig. Weiter mit ${w.ex[nx].name}`); w.cur = nx; } }
    woSave(); render(); },
  'wo-undo': v => { const w = S.workout; if (!w) return; const e = w.ex[w.cur], k = Number(v), x = e.log[k]; e.log.splice(k, 1); S.wDraft = null; woSave(); render();
    toast(x.drop ? 'Dropsatz entfernt' : 'Satz entfernt', {undo: () => { e.log.splice(k, 0, x); S.wDraft = null; woSave(); render(); }}); },
  'ob-next': () => setupNext(),
  'ob-back': () => { setupRead(); S.ob.step = Math.max(1, S.ob.step - 1); render(); scrollTo(0, 0); },
  'ob-done': () => { S.ob = null; S.tab = 'heute'; store.set('tab', 'heute'); render(); scrollTo(0, 0); },
  'plan-prev': v => { S.planPrev = S.planPrev === v ? null : v; render(); },
  'wo-drop': () => { const w = S.workout; if (!w) return; const e = w.ex[w.cur], d = woDraft(), last = e.log[e.log.length - 1]; if (!last) return;
    if (d.drop) { S.wDraft = null; return render(); }
    const st = e.step || 2.5; d.drop = true; d.kg = Math.max(0, Math.round(last.kg * 0.8 / st) * st); d.reps = last.reps; render(); },
  'wo-go': v => { if (!S.workout) return; S.workout.cur = Number(v); S.wDraft = null; woSave(); render(); scrollTo(0, 0); },
  'wo-finish': () => woFinish(),
  'wo-cancel': (v, el) => { if (!el.classList.contains('armed')) { el.classList.add('armed'); el.textContent = 'Wirklich verwerfen?'; return; } S.workout = null; S.wDraft = null; woSave(); clearInterval(woTick); render(); toast('Training verworfen'); },
  'ex-detail': v => shExercise(v),
  'plan-edit': v => shPlanEdit(v),
  'pe-swap': (v, el) => shExPick(el.dataset.t, Number(v)),
  'pe-add': (v, el) => shExPick(el.dataset.t, null),
  'pe-edit': (v, el) => shExEdit(el.dataset.t, Number(v)),
  'pe-del': (v, el) => { const t = el.dataset.t, list = planTpl(t), prev = planTpl(t), i = Number(v); if (list.length <= 1) return toast('Ein Plan braucht mindestens eine Übung.'); const [x] = list.splice(i, 1); savePlanTpl(t, list, `${x.name} entfernt`, prev); shPlanEdit(t); },
  'pe-up': (v, el) => { const t = el.dataset.t, list = planTpl(t), i = Number(v); [list[i - 1], list[i]] = [list[i], list[i - 1]]; savePlanTpl(t, list); shPlanEdit(t); },
  'pe-pick': (v, el) => pickExercise(v, el.dataset.t, el.dataset.m === 'workout' ? Number(el.dataset.i) : (el.dataset.i === '' ? null : Number(el.dataset.i)), el.dataset.m),
  'pe-pick-own': (v, el) => pickExercise($('#pe-own')?.value || '', el.dataset.t, el.dataset.m === 'workout' ? Number(el.dataset.i) : (el.dataset.i === '' ? null : Number(el.dataset.i)), el.dataset.m),
  'wo-swap': v => shExPick(S.workout?.title, Number(v), 'workout'),
  'garmin-sync': () => garminSync({dash: true}),
  'g-day': v => gDaySheet(v),
  'ana-ex': v => { S.anaEx = v; store.set('anaEx', v); render(); },
  'weight-new': () => shWeight(),
  'q-weight': () => shWeight(),
  'q-shop': () => { closeSheet(); ACT.tab('shop'); },
  'run-quick': v => quickRun(num(v)), 'lift-quick': v => quickLift(v), 'eat-today': () => eatToday(),
  foods: () => shFoods(),
  'food-add': () => shFoodAdd(), goals: () => shGoals(),
  'food-quick': (v, el) => { const f = find('foods', el.dataset.id); if (f) quickFood(f); },
  'food-manual': () => { const k = num($('#f-mk').value), p = num($('#f-mp').value); if (!k) return toast('Stelle zuerst die Kalorien ein.'); ensureToday(); S.day.entries = [...S.day.entries, {name:'Sonstiges', kcal:k, p, c:0, f:0}]; touchDay(); closeSheet(); },
  water: v => { ensureToday(); S.day.water = Math.max(0, (S.day.water || 0) + Number(v)); touchDay(); },
  'entry-del': v => { const i = Number(v), e = S.day.entries[i]; if (!e) return; S.day.entries = S.day.entries.filter((_, k) => k !== i); touchDay(); toast(`${e.name} entfernt`, {undo: () => { S.day.entries = [...S.day.entries.slice(0, i), e, ...S.day.entries.slice(i)]; touchDay(); }}); },
  day: v => { const d = addDays(S.dayDate, Number(v)); if (d > today()) return; subDay(d); render(); },
  week: v => { S.weekStart = addDays(S.weekStart, Number(v)); render(); },
  'dish-pick': v => shDishPick(v),
  'dish-next': v => { const L = dishList(), cur = dishFor(v); if (!cur) return; const i = L.findIndex(d => d.id === cur.dish.id); const nx = L[(i + 1) % L.length]; needDb() && save(col('meals').doc(v).set({date: v, dish: nx.id})); },
  'dish-set': (v, el) => { needDb() && save(col('meals').doc(v).set({date: v, dish: el.dataset.id})); closeSheet(); },
  'dish-reset': v => { needDb() && save(col('meals').doc(v).delete()); closeSheet(); },
  'dish-eat': v => { closeSheet(); v === today() ? eatToday() : eatDish(v); },
  'dish-new': () => shCombo(), 'dish-edit': (v, el) => { const d = find('dishes', el.dataset.id); if (d) arr(d.parts).length ? shCombo(d) : shDish(d); },
  combo: () => shCombo(), 'combo-new': () => shCombo(null, true),
  'combo-save': () => { const f = Object.fromEntries(new FormData($('#sheet-form'))), parts = comboParts(f); if (!parts.length) return toast('Wähle mindestens ein Lebensmittel.');
    const name = f.name.trim() || autoName(parts); addItem('dishes', {name, parts, ingr: ingrOf(parts), ...roundT(partsTotals(parts)), order: Math.max(0, ...S.dishes.map(x => x.order || 0)) + 1}); closeSheet(); toast(`${name} ist jetzt in der Rotation.`); },
  'cook-today': (v, el) => { const t = today(); needDb() && save(col('meals').doc(t).set({date: t, dish: el.dataset.id})); toast('Steht heute im Kochplan. Die Tage danach rotieren ab dort weiter.'); },
  'week-shop': async () => {
    const days = [...Array(7)].map((_, i) => addDays(S.weekStart, i)).filter(d => d >= today());
    const pantry = S.pantry.map(p => p.name.toLowerCase());
    const items = [...new Set(days.flatMap(d => arr(dishFor(d)?.dish.ingr)))].filter(x => !pantry.includes(splitIngr(x).name.toLowerCase()));
    const have = new Set(S.shop.filter(i => !i.done).map(i => i.name.toLowerCase()));
    let n = 0; for (const name of items) if (!have.has(name.toLowerCase())) { await addItem('shop', {name, done:false}); n++; }
    toast(n ? `${n} Zutaten für ${days.length} Tage auf der Liste` : 'Alles steht schon auf der Liste');
  },
  'pantry-quick': v => addPantry([v]),
  'pantry-del': (v, el) => delUndo('pantry', el.dataset.id),
  'pantry-clear': (v, el) => { if (!el.dataset.armed) { el.dataset.armed = '1'; el.textContent = 'Wirklich alle löschen?'; return; } S.pantry.forEach(i => delItem('pantry', i.id)); },
  ropt: (v, el) => { S.rOpt[el.dataset.t] = v; render(); },
  'recipe-go': () => suggestRecipe(),
  'recipe-stop': () => rCtl?.abort(),
  'recipe-open': (v, el) => { const r = find('recipes', el.dataset.id); if (r) { S.recipe = r; render(); setTimeout(() => document.getElementById('recipe')?.scrollIntoView({behavior:'smooth'}), 80); } },
  'recipe-del': (v, el) => { if (S.recipe?.id === el.dataset.id) S.recipe = null; delItem('recipes', el.dataset.id); },
  'recipe-save': async () => { const r = S.recipe; if (!r) return; const {id, ts, ...data} = r; if (await addItem('recipes', data)) toast('Rezept gespeichert.'); },
  'recipe-rot': async () => { const r = S.recipe; if (!r) return; if (await addItem('dishes', {name: r.title, kcal: r.kcal, p: r.p, c: r.c, f: r.f, ingr: arr(r.ingredients).map(i => `${i.item} ${i.amount}`.trim()), order: Math.max(0, ...S.dishes.map(x => x.order || 0)) + 1})) toast('Gericht ist jetzt in der Kochplan-Rotation.'); },
  'recipe-shop': async () => { const r = S.recipe; if (!r) return; const have = new Set(S.shop.filter(i => !i.done).map(i => i.name.toLowerCase())); const items = arr(r.missing).filter(x => !have.has(String(x).toLowerCase())); for (const name of items) await addItem('shop', {name, done:false}); toast(items.length ? `${items.length} Zutaten auf der Einkaufsliste` : 'Steht schon alles auf der Liste'); },
  'recipe-used': () => { const r = S.recipe; if (!r) return; const u = new Set(arr(r.uses).map(x => String(x).toLowerCase())); const hit = S.pantry.filter(i => u.has(i.name.toLowerCase())); hit.forEach(i => delItem('pantry', i.id)); toast(hit.length ? `${hit.length} Sachen aus dem Vorrat entfernt` : 'Nichts Passendes im Vorrat gefunden'); },
  'recipe-eat': () => { const r = S.recipe; if (!r) return; ensureToday(); setTimeout(() => { S.day.entries = [...S.day.entries, {name: r.title, kcal: r.kcal, p: r.p, c: r.c, f: r.f}]; touchDay(); toast('Als gegessen eingetragen (1 Portion).'); }, S.dayDirty ? 0 : 300); },
  'lm-new': () => shFood(), 'lm-edit': (v, el) => shFood(find('foods', el.dataset.id)),
  'trip-new': () => shTrip(), 'trip-edit': (v, el) => shTrip(find('trips', el.dataset.id)),
  'route-quick': v => { const r = topRoutes()[Number(v)], s = lastOdo(); if (!r || !s) return; closeSheet(); const id = addNow('trips', {date: today(), startKm: s, endKm: s + r.dist, note: r.note, from: r.from, to: r.to}); if (id) toast(`${r.label}: ${fmt(r.dist)} km eingetragen`, {undo: () => delItem('trips', id), edit: () => shTrip(find('trips', id))}); },
  'fuel-new': () => shFuel(), 'fuel-edit': (v, el) => shFuel(find('fuel', el.dataset.id))
};
document.addEventListener('click', ev => {
  if (swallowClick) { ev.preventDefault(); ev.stopPropagation(); return; }
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const fn = ACT[el.dataset.act]; if (!fn) return;
  if (el.dataset.act !== 'sheet-close') ev.preventDefault();
  fn(el.dataset.v, el, ev);
});
document.addEventListener('submit', ev => {
  const tf = ev.target.closest('[data-form="typed"]');
  if (tf) { ev.preventDefault(); const el = tf.querySelector('input'), text = el.value.trim(); if (!text) return;
    const known = S.aimeals.find(m => m.text.toLowerCase() === text.toLowerCase());
    el.value = ''; el.blur();
    if (known) { closeSheet(); return reAddEstimate(known); }
    analyzeFood(null, text); return; }
  const pf = ev.target.closest('[data-form="pantry"]');
  if (pf) { ev.preventDefault(); const el = pf.querySelector('input'); const names = el.value.split(/[,;\n]/); el.value = ''; addPantry(names); return; }
  const f = ev.target.closest('[data-form="shop"]'); if (!f) return;
  ev.preventDefault();
  const el = f.querySelector('input'), name = el.value; el.value = ''; addShop(name);
});
document.addEventListener('input', e => { const id = e.target?.id; if (S.workout && S.wDraft && (id === 'f-w_reps' || id === 'f-w_kg')) S.wDraft[id === 'f-w_reps' ? 'reps' : 'kg'] = num(e.target.value); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheetCtx) closeSheet(); });

boot();
})();
