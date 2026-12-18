// Tagwerk: Läufe aus Garmin Connect (Personal API) holen und in die eigene Datenbank schreiben.
// Der Garmin-Schlüssel liegt nur hier als Secret GARMIN_API_KEY.
// Adressen laut Garmins offiziellem Client github.com/garmin/connect-personal-api-python.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const GARMIN = "https://personal.connectapi.garmin.com";
const TOKEN_PATH = "/personalapitoken-service/personal-api/personal-api-key/token";
let cached: { key: string; token: string; exp: number } | null = null;

function jwtExp(t: string): number {
  try {
    const p = t.split(".")[1];
    const s = atob(p.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - p.length % 4) % 4));
    return Number(JSON.parse(s).exp) || 0;
  } catch { return 0; }
}
async function garminToken(key: string): Promise<string> {
  const now = Date.now() / 1000;
  if (cached && cached.key === key && cached.exp - now > 3600) return cached.token;
  const r = await fetch(GARMIN + TOKEN_PATH, { method: "POST", headers: { Accept: "*/*", Authorization: `ApiKey ${key}` } });
  const text = (await r.text()).trim();
  if (r.status === 500 && !text) throw Object.assign(new Error("Garmin gibt Supabase-Servern seit Dezember keinen Token mehr (HTTP 500). Der tägliche Abruf um 9 Uhr läuft deshalb über GitHub und hinterlegt den Token für den Tag."), { code: "garmin_blocked" });
  if (!r.ok) throw Object.assign(new Error(`Token HTTP ${r.status}: ${text.slice(0, 200)}`), { code: r.status === 401 || r.status === 403 ? "garmin_key" : "garmin" });
  cached = { key, token: text, exp: jwtExp(text) || now + 3600 };
  return text;
}
// Garmin sperrt Token-Abrufe aus Rechenzentren (Supabase, AWS). GitHub-Server bekommen ihn noch:
// Die Action garmin.yml holt ihn täglich und schickt ihn mit. Er wird im Dokument garmintoken gemerkt (24 h gültig).
const sha256 = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))).map((b) => b.toString(16).padStart(2, "0")).join("");
// deno-lint-ignore no-explicit-any
async function tokenFor(sb: any, uid: string, key: string, given?: string): Promise<string> {
  const now = Date.now() / 1000;
  if (given && given.split(".").length === 3) {
    const exp = jwtExp(given) || now + 20 * 3600;
    cached = { key, token: given, exp };
    await sb.from("docs").upsert({ user_id: uid, path: "garmintoken", data: { token: given, exp, at: new Date().toISOString() }, updated_at: new Date().toISOString() });
    return given;
  }
  if (cached && cached.key === key && cached.exp - now > 120) return cached.token;
  const { data } = await sb.from("docs").select("data").eq("user_id", uid).eq("path", "garmintoken").maybeSingle();
  const st = (data as { data?: { token?: string; exp?: number } } | null)?.data;
  if (st?.token && Number(st.exp) - now > 120) { cached = { key, token: st.token, exp: Number(st.exp) }; return st.token; }
  return await garminToken(key);
}
const iso = (d: Date) => d.toISOString().slice(0, 10);


// ---------- Dashboard-Daten (Schlaf, HRV, Body Battery, Stress, Schritte, Zonen, VO2max, Belastung) ----------
const berlin = (d = new Date()) => d.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const addD = (s: string, n: number) => { const d = new Date(s + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const nOrNull = (v: unknown) => (v == null || v === "" || !isFinite(Number(v)) ? null : Number(v));
// deno-lint-ignore no-explicit-any
type Any = any;
async function gget(token: string, path: string): Promise<Any> {
  const r = await fetch(GARMIN + path, { headers: { Accept: "application/json", Authorization: `Bearer ${token}` } });
  const t = await r.text();
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${t.slice(0, 120)}`);
  try { return JSON.parse(t); } catch { throw new Error("keine JSON-Antwort: " + t.slice(0, 80)); }
}
const listOf = (j: Any, ...k: string[]): Any[] => { if (Array.isArray(j)) return j; for (const x of k) if (Array.isArray(j?.[x])) return j[x]; return []; };
async function buildDash(token: string, acts: Any[], prev: Any): Promise<Any> {
  const t = berlin(), s = addD(t, -27), s90 = addD(t, -89);
  const errors: Record<string, string> = {}, keys: Record<string, string[]> = {};
  const run = async (name: string, fn: () => Promise<unknown>) => { try { return await fn(); } catch (e) { errors[name] = String((e as Error).message || e).slice(0, 160); return null; } };
  const out: Any = { at: new Date().toISOString(), day: t };

  // Schlaf: pro Nacht, ältere Nächte aus dem letzten Stand übernehmen
  const old = new Map<string, Any>((prev?.sleep || []).map((x: Any) => [x.d, x]));
  const days: string[] = []; for (let i = 27; i >= 0; i--) days.push(addD(t, -i));
  const need = days.filter((d) => !old.has(d) || d >= addD(t, -2));
  const fresh = new Map<string, Any>();
  for (let i = 0; i < need.length; i += 7) {
    await Promise.all(need.slice(i, i + 7).map((d) => run("sleep", async () => {
      const j = await gget(token, `/sleep-service/sleep/dailySleep?date=${d}`);
      const o = j?.dailySleepDTO || j || {};
      if (!keys.sleep) keys.sleep = Object.keys(o).slice(0, 40);
      if (!(Number(o.sleepTimeSeconds) > 0)) return;
      fresh.set(d, { d, score: nOrNull(o.sleepScores?.overall?.value), h: Math.round(Number(o.sleepTimeSeconds) / 36) / 100,
        deep: nOrNull(o.deepSleepSeconds), light: nOrNull(o.lightSleepSeconds), rem: nOrNull(o.remSleepSeconds), awake: nOrNull(o.awakeSleepSeconds),
        start: nOrNull(o.sleepStartTimestampLocal), end: nOrNull(o.sleepEndTimestampLocal), wake: nOrNull(o.awakeCount),
        rhr: nOrNull(j?.restingHeartRate ?? o.restingHeartRate), hrv: nOrNull(j?.avgOvernightHrv ?? o.avgOvernightHrv) });
    })));
  }
  out.sleep = days.map((d) => fresh.get(d) || old.get(d)).filter(Boolean);

  await Promise.all([
    run("hrv", async () => { const l = listOf(await gget(token, `/hrv-service/hrv/daily/${s}/${t}`), "hrvSummaries"); keys.hrv = l[0] ? Object.keys(l[0]) : [];
      out.hrv = l.map((x: Any) => ({ d: x.calendarDate, n: nOrNull(x.lastNightAvg), w: nOrNull(x.weeklyAvg), st: x.status || null })).filter((x: Any) => x.d); }),
    run("bb", async () => { const l = listOf(await gget(token, `/wellness-service/wellness/bodyBattery/reports/daily?startDate=${s}&endDate=${t}`)); keys.bb = l[0] ? Object.keys(l[0]) : [];
      out.bb = l.map((x: Any) => ({ d: x.date || x.calendarDate, up: nOrNull(x.charged), down: nOrNull(x.drained) })).filter((x: Any) => x.d); }),
    run("stress", async () => { const l = listOf(await gget(token, `/usersummary-service/stats/stress/daily/${addD(t, -55)}/${t}`)); keys.stress = l[0] ? Object.keys(l[0]) : [];
      out.stress = l.map((x: Any) => ({ d: x.calendarDate, v: nOrNull(x.values?.overallStressLevel ?? x.overallStressLevel ?? x.value) })).filter((x: Any) => x.d && x.v != null && x.v >= 0); }),
    run("steps", async () => { const l = listOf(await gget(token, `/usersummary-service/stats/steps/daily/${s}/${t}`)); keys.steps = l[0] ? Object.keys(l[0]) : [];
      out.steps = l.map((x: Any) => ({ d: x.calendarDate, n: nOrNull(x.totalSteps ?? x.steps), goal: nOrNull(x.stepGoal) })).filter((x: Any) => x.d); }),
    run("zones", async () => {
      let j: Any; try { j = await gget(token, `/biometric-service/heartRateZones/v2`); } catch { j = await gget(token, `/biometric-service/heartRateZones`); }
      const l = listOf(j, "heartRateZones", "zones"); const z = l.find((x: Any) => /RUN/i.test(String(x.sport))) || l.find((x: Any) => /DEFAULT/i.test(String(x.sport))) || l[0] || j;
      keys.zones = z ? Object.keys(z).slice(0, 30) : [];
      if (z?.zone2Floor != null) out.zones = { z1: z.zone1Floor, z2: z.zone2Floor, z3: z.zone3Floor, z4: z.zone4Floor, z5: z.zone5Floor, max: z.maxHeartRateUsed ?? null, lt: z.lactateThresholdHeartRateUsed ?? null };
    }),
    run("vo2", async () => { const l = listOf(await gget(token, `/metrics-service/metrics/maxmet/daily/${s90}/${t}`)); keys.vo2 = l[0] ? Object.keys(l[0]) : [];
      out.vo2 = l.map((x: Any) => { const g = x.generic || x; return { d: g.calendarDate, v: nOrNull(g.vo2MaxPreciseValue ?? g.vo2MaxValue) }; }).filter((x: Any) => x.d && x.v != null); }),
    run("ready", async () => { const l = listOf(await gget(token, `/metrics-service/metrics/trainingreadiness/${t}`)); keys.ready = l[0] ? Object.keys(l[0]).slice(0, 30) : [];
      const r = l.find((x: Any) => x.inputContext === "AFTER_WAKEUP_RESET") || l[0]; if (r) out.ready = { score: nOrNull(r.score), level: r.level || null }; }),
    run("status", async () => { const j = await gget(token, `/metrics-service/metrics/trainingstatus/aggregated/${t}`);
      const m = j?.mostRecentTrainingStatus?.latestTrainingStatusData || {}; const v: Any = Object.values(m)[0] || {}; const a = v.acuteTrainingLoadDTO || {};
      keys.status = Object.keys(v).slice(0, 30);
      out.status = { acute: nOrNull(a.dailyTrainingLoadAcute), chronic: nOrNull(a.dailyTrainingLoadChronic), ratio: nOrNull(a.dailyAcuteChronicWorkloadRatio), fb: v.trainingStatusFeedbackPhrase || null }; }),
  ]);
  const typeOf = (a: Any) => String(a?.activityType?.typeKey || a?.activityTypeDTO?.typeKey || a?.activityType || "");
  out.acts = acts.map((a: Any) => ({ id: String(a.activityId), start: String(a.startTimeLocal || ""), type: typeOf(a), name: a.activityName || "",
    km: Number(a.distance) > 0 ? Math.round(Number(a.distance) / 10) / 100 : 0, sec: Math.round(Number(a.duration || a.movingDuration || 0)),
    hr: a.averageHR ? Math.round(a.averageHR) : null, kcal: a.calories ? Math.round(a.calories) : null })).filter((a: Any) => a.start.slice(0, 10) >= addD(t, -40));
  out.errors = errors; out.keys = keys;
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const key = (Deno.env.get("GARMIN_API_KEY") || "").trim();
  if (!key) return json({ error: "no_key", detail: "Der Garmin-Schlüssel ist noch nicht hinterlegt." });

  let body: { days?: number; dash?: boolean; cron?: boolean; garminToken?: string } = {};
  try { body = await req.json(); } catch { /* leer ist ok */ }
  const days = Math.min(365, Math.max(1, Number(body.days) || 60));
  // deno-lint-ignore no-explicit-any
  let sb: any, uid: string;
  const cronSig = req.headers.get("x-tagwerk-cron") || "";
  if (cronSig) {
    // Täglicher Abruf aus der GitHub Action: Signatur aus dem Garmin-Schlüssel, Daten des Hauptkontos
    if (cronSig !== await sha256("tagwerk-cron:" + key)) return json({ error: "auth", detail: "Falsche Signatur." }, 401);
    sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: ul, error: le } = await sb.auth.admin.listUsers({ perPage: 1000 });
    if (le) return json({ error: "auth", detail: le.message }, 500);
    // deno-lint-ignore no-explicit-any
    const owner = (ul?.users || []).filter((x: any) => x.created_at && x.created_at < "2026-11-24T00:00:00Z").sort((a: any, b: any) => a.created_at.localeCompare(b.created_at))[0];
    if (!owner) return json({ error: "auth", detail: "Kein Hauptkonto gefunden." }, 500);
    uid = owner.id; body.dash = true;
  } else {
    // Als angemeldeter Nutzer arbeiten (RLS schützt die Daten)
    const auth = req.headers.get("Authorization") || "";
    const apikey = req.headers.get("apikey") || Deno.env.get("SUPABASE_ANON_KEY") || "";
    sb = createClient(Deno.env.get("SUPABASE_URL")!, apikey, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
    const { data: u, error: ue } = await sb.auth.getUser(auth.replace(/^Bearer\s+/i, ""));
    if (ue || !u?.user) return json({ error: "auth", detail: "Nicht angemeldet." });
    uid = u.user.id;
    // Der Garmin-Schlüssel gehört dem Hauptkonto: weitere Konten dürfen ihn nicht nutzen
    if (!(u.user.created_at && u.user.created_at < "2026-11-24T00:00:00Z")) return json({ error: "not_owner", detail: "Garmin ist nur für das Hauptkonto eingerichtet." });
    delete body.garminToken;
  }

  try {
    const token = await tokenFor(sb, uid, key, body.garminToken);
    const end = new Date(), start = new Date(Date.now() - days * 864e5);
    const url = `${GARMIN}/activitylist-service/activities/search/activities?start=0&limit=100&startDate=${iso(start)}&endDate=${iso(end)}`;
    const r = await fetch(url, { headers: { Accept: "application/json", Authorization: `Bearer ${token}` } });
    const raw = await r.text();
    if (r.status === 401) { cached = null; await sb.from("docs").delete().eq("user_id", uid).eq("path", "garmintoken"); return json({ error: "garmin_key", detail: `Garmin lehnt den Zugang ab (401). ${raw.slice(0, 150)}` }); }
    if (!r.ok) return json({ error: "garmin", detail: `Garmin HTTP ${r.status}: ${raw.slice(0, 200)}` });
    let list: Record<string, unknown>[] = [];
    try { const j = JSON.parse(raw); list = Array.isArray(j) ? j : (j.activityList || j.activities || []); } catch { return json({ error: "garmin", detail: "Antwort von Garmin nicht lesbar: " + raw.slice(0, 150) }); }

    // deno-lint-ignore no-explicit-any
    const typeOf = (a: any) => String(a?.activityType?.typeKey || a?.activityTypeDTO?.typeKey || a?.activityType || "");
    // deno-lint-ignore no-explicit-any
    const runs = list.filter((a: any) => /running/i.test(typeOf(a)) && Number(a.distance) > 100);

    const { data: rows, error: re } = await sb.from("docs").select("path,data").eq("user_id", uid).like("path", "runs/items/%");
    if (re) return json({ error: "db", detail: re.message });
    const have = new Map((rows || []).map((x: { path: string; data: Record<string, unknown> }) => [x.path, x.data]));

    let added = 0, replaced = 0;
    const upserts: { user_id: string; path: string; data: Record<string, unknown>; updated_at: string }[] = [];
    const deletes: string[] = [];
    // deno-lint-ignore no-explicit-any
    for (const a of runs as any[]) {
      const path = `runs/items/g${a.activityId}`;
      if (have.has(path)) continue;
      const date = String(a.startTimeLocal || a.startTimeGMT || "").slice(0, 10) || iso(new Date());
      const km = Math.round(Number(a.distance) / 10) / 100;
      const sec = Math.round(Number(a.duration || a.movingDuration || a.elapsedDuration) || 0);
      if (!(sec > 0)) continue;
      // Von Hand eingetragenen Lauf am selben Tag mit ähnlicher Distanz ersetzen
      for (const [p, d] of have) {
        if (p.startsWith("runs/items/g") || d.date !== date) continue;
        if (Math.abs(Number(d.km) - km) / km < 0.2) { deletes.push(p); have.delete(p); replaced++; }
      }
      const data: Record<string, unknown> = {
        date, km, sec, note: "", source: "garmin", garminId: a.activityId, name: a.activityName || "",
        start: a.startTimeLocal || "", ts: Date.now(),
        ...(a.averageHR ? { hr: Math.round(a.averageHR) } : {}),
        ...(a.maxHR ? { hrMax: Math.round(a.maxHR) } : {}),
        ...(a.elevationGain != null ? { elev: Math.round(a.elevationGain) } : {}),
        ...(a.calories ? { kcal: Math.round(a.calories) } : {}),
        ...(a.averageRunningCadenceInStepsPerMinute ? { cad: Math.round(a.averageRunningCadenceInStepsPerMinute) } : {}),
      };
      upserts.push({ user_id: uid, path, data, updated_at: new Date().toISOString() });
      have.set(path, data); added++;
    }
    for (const p of deletes) await sb.from("docs").delete().eq("user_id", uid).eq("path", p);
    if (upserts.length) { const { error } = await sb.from("docs").upsert(upserts); if (error) return json({ error: "db", detail: error.message }); }
    // Dashboard höchstens alle 30 Minuten neu bauen (oder wenn die App es ausdrücklich will)
    let dashInfo: Record<string, unknown> = {};
    try {
      const { data: pd } = await sb.from("docs").select("data").eq("user_id", uid).eq("path", "garmindash").maybeSingle();
      const prev = (pd as { data?: Any } | null)?.data || null;
      const age = prev?.at ? Date.now() - Date.parse(prev.at) : Infinity;
      if (body.dash || age > 30 * 60e3 || prev?.day !== berlin()) {
        const dash = await buildDash(token, list, prev);
        await sb.from("docs").upsert({ user_id: uid, path: "garmindash", data: dash, updated_at: new Date().toISOString() });
        dashInfo = { dash: dash.at, dashErrors: Object.keys(dash.errors || {}) };
      }
    } catch (e) { dashInfo = { dashError: String((e as Error).message || e).slice(0, 200) }; }
    const status = { ...dashInfo, ...(cronSig ? { cron: new Date().toISOString() } : {}), last: new Date().toISOString(), added, replaced, found: runs.length, total: list.length, keys: list[0] ? Object.keys(list[0]).slice(0, 40) : [] };
    await sb.from("docs").upsert({ user_id: uid, path: "garminsync", data: status, updated_at: new Date().toISOString() });
    return json({ ok: true, ...status });
  } catch (e) {
    const err = e as Error & { code?: string };
    return json({ error: err.code || "garmin", detail: String(err.message || e).slice(0, 300) });
  }
});
