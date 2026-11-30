import "server-only";
import { dbConfigured, pool } from "./db";
import { campuses as builtinCampuses, fees as builtinFees, site, type CampusId } from "./site";
import { todayKarachi } from "./newsShared";
import { DEFAULT_WHATSAPP, type WhatsAppSetting } from "./whatsappShared";
import { DEFAULT_MAPS, type MapsSetting } from "./mapsShared";
import { DEFAULT_ANALYTICS, type AnalyticsSetting } from "./analyticsShared";
import { SPD_UNTIL, telOf, type AllSettings, type FeeRow, type Notice } from "./settingsShared";

// Site settings edited in the admin panel. One row per setting; anything not set uses the value built into the website.
const g = globalThis as unknown as { settingsReady?: Promise<void>; settingsCache?: { at: number; data: AllSettings } };
async function ready() {
  if (!g.settingsReady) {
    g.settingsReady = pool()
      .query("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())")
      .then(() => undefined)
      .catch((e) => {
        g.settingsReady = undefined;
        throw e;
      });
  }
  return g.settingsReady;
}

/** Never throws: with no database (or a database error) every setting is simply "not set". */
export async function getSettings(): Promise<AllSettings> {
  if (!dbConfigured()) return {};
  const c = g.settingsCache;
  if (c && Date.now() - c.at < 30_000) return c.data;
  try {
    await ready();
    const { rows } = await pool().query<{ key: string; value: unknown }>("SELECT key, value FROM settings");
    const data = Object.fromEntries(rows.map((r) => [r.key, r.value])) as AllSettings;
    g.settingsCache = { at: Date.now(), data };
    return data;
  } catch (e) {
    console.error("settings: database error", e);
    return c?.data ?? {};
  }
}

/** `null` removes the setting, so the website goes back to its built-in value. */
export async function saveSetting<K extends keyof AllSettings>(key: K, value: AllSettings[K] | null) {
  await ready();
  if (value === null) await pool().query("DELETE FROM settings WHERE key = $1", [key]);
  else await pool().query("INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = NOW()", [key, JSON.stringify(value)]);
  g.settingsCache = undefined;
}

const notPast = (until: string) => !until || until >= todayKarachi();

export async function liveCampuses() {
  const s = await getSettings();
  return builtinCampuses.map((c) => {
    const o = s[`campus_${c.id as CampusId}`];
    if (!o) return c;
    const wa = o.whatsapp.replace(/\D/g, "");
    return { ...c, address: o.address, phones: o.phones.map((p) => ({ display: p, tel: telOf(p) })), whatsapp: wa.startsWith("0") ? `92${wa.slice(1)}` : wa, mapQuery: o.mapQuery || (o.address === c.address ? c.mapQuery : o.address) };
  });
}
export type LiveCampus = Awaited<ReturnType<typeof liveCampuses>>[number];

export async function liveFees(): Promise<{ rows: readonly FeeRow[]; note: string }> {
  const f = (await getSettings()).fees;
  return f ? { rows: f.rows, note: f.note } : { rows: builtinFees, note: "" };
}
/** The floating WhatsApp button: the saved choices, or on for every campus. */
export async function liveWhatsApp(): Promise<WhatsAppSetting> {
  return { ...DEFAULT_WHATSAPP, ...((await getSettings()).whatsapp ?? {}) };
}
/** Embedded Google Maps: the saved choices, or on for both pages using each campus's map search. */
export async function liveMaps(): Promise<MapsSetting> {
  return { ...DEFAULT_MAPS, ...((await getSettings()).maps ?? {}) };
}
/** Google Analytics: off until staff enter a Measurement ID and switch it on. */
export async function liveAnalytics(): Promise<AnalyticsSetting> {
  return { ...DEFAULT_ANALYTICS, ...((await getSettings()).analytics ?? {}) };
}
export async function liveEmail() {
  return (await getSettings()).contact?.email || site.email;
}
export async function liveHours(builtin: string[]) {
  const h = (await getSettings()).contact?.hours;
  return h && h.length > 0 ? h : builtin;
}
export async function liveNotice(): Promise<Notice | null> {
  const n = (await getSettings()).notice;
  return n && n.on && n.text && notPast(n.until) ? n : null;
}
/** The banner on the home page. `builtin` is the Students Performance Day banner in the visitor's language. */
export async function liveEvent(builtin: { eyebrow: string; title: string; text: string; cta: string }) {
  const e = (await getSettings()).event;
  if (!e || e.mode === "builtin") return notPast(SPD_UNTIL) ? { ...builtin, href: "/spd-2026/index.html" } : null;
  if (e.mode === "off" || !e.title || !notPast(e.until)) return null;
  return { eyebrow: e.eyebrow, title: e.title, text: e.text, cta: e.cta, href: e.href };
}
