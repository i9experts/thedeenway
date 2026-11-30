"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { saveSetting } from "@/lib/settings";
import { validDay, validLink, type AllSettings, type FeeRow } from "@/lib/settingsShared";
import { validPlaceId } from "@/lib/googleShared";
import { embedFromPaste } from "@/lib/mapsShared";
import { validMeasurementId } from "@/lib/analyticsShared";
import { fees as builtinFees, type CampusId } from "@/lib/site";
import { CAMPUS_IDS } from "@/lib/admissionsShared";
import { removeUpload } from "@/lib/uploads";
import { createSlide, deleteSlide, listSlides, moveSlide } from "@/lib/slides";
import enDict from "@/content/en";

async function requireAdmin() {
  if (!(await isAdmin("settings"))) redirect("/admin?e=session");
}
const done = (section: string) => {
  revalidatePath("/", "layout");
  redirect(`/admin/settings?saved=${section}#${section}`);
};
const fail = (section: string, code: string): never => redirect(`/admin/settings?error=${code}&at=${section}#${section}`);
const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
const lines = (f: FormData, k: string, max: number, each: number) => String(f.get(k) ?? "").split(/\r?\n/).map((l) => l.trim().slice(0, each)).filter(Boolean).slice(0, max);

export async function saveNotice(f: FormData) {
  await requireAdmin();
  const on = f.get("on") === "on", msg = text(f, "text", 200), link = text(f, "link", 300), until = text(f, "until", 10);
  if (on && !msg) fail("notice", "text");
  if (link && !validLink(link)) fail("notice", "link");
  if (until && !validDay(until)) fail("notice", "date");
  await saveSetting("notice", { on, text: msg, link, tone: f.get("tone") === "urgent" ? "urgent" : "info", until });
  done("notice");
}

export async function saveEvent(f: FormData) {
  await requireAdmin();
  const m = text(f, "mode", 10);
  const mode = m === "custom" || m === "off" ? m : "builtin";
  const title = text(f, "title", 160), cta = text(f, "cta", 40), href = text(f, "href", 300), until = text(f, "until", 10);
  if (mode === "custom") {
    if (!title) fail("event", "title");
    if ((cta || href) && !(cta && validLink(href))) fail("event", "link");
    if (until && !validDay(until)) fail("event", "date");
  }
  await saveSetting("event", { mode, eyebrow: text(f, "eyebrow", 80), title, text: text(f, "text", 400), cta, href, until });
  done("event");
}

export async function saveFees(f: FormData) {
  await requireAdmin();
  const rows: FeeRow[] = [];
  for (const b of builtinFees) {
    const a = Number(text(f, `${b.stage}_admission`, 9)), m = Number(text(f, `${b.stage}_monthly`, 9));
    if (![a, m].every((n) => Number.isInteger(n) && n >= 0 && n <= 10_000_000) || text(f, `${b.stage}_admission`, 9) === "" || text(f, `${b.stage}_monthly`, 9) === "") fail("fees", "amount");
    rows.push({ stage: b.stage, admission: a, monthly: m });
  }
  await saveSetting("fees", { note: text(f, "note", 200), rows });
  done("fees");
}

export async function saveContact(f: FormData) {
  await requireAdmin();
  const email = text(f, "email", 160);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("contact", "email");
  await saveSetting("contact", { email, hours: lines(f, "hours", 6, 100) });
  done("contact");
}

export async function saveCampus(f: FormData) {
  await requireAdmin();
  const id = text(f, "campus", 20) as CampusId;
  if (!(CAMPUS_IDS as readonly string[]).includes(id)) redirect("/admin/settings");
  const at = `campus-${id}`;
  const address = text(f, "address", 200), phones = lines(f, "phones", 3, 30), whatsapp = text(f, "whatsapp", 30);
  const digits = (s: string) => s.replace(/\D/g, "").length;
  if (!address) fail(at, "address");
  if (phones.length === 0 || phones.some((p) => digits(p) < 10 || digits(p) > 13)) fail(at, "phone");
  if (digits(whatsapp) < 10 || digits(whatsapp) > 13) fail(at, "whatsapp");
  await saveSetting(`campus_${id}`, { address, phones, whatsapp, mapQuery: text(f, "mapQuery", 200) });
  done(at);
}

export async function saveGoogle(f: FormData) {
  await requireAdmin();
  const places: Record<string, string> = {};
  for (const c of CAMPUS_IDS) {
    // Accepts a bare Place ID, or one pasted with spaces around it.
    const id = text(f, `place_${c}`, 300);
    if (!id) continue;
    if (!validPlaceId(id)) fail("google", "place");
    places[c] = id;
  }
  const on = f.get("on") === "on";
  if (on && Object.keys(places).length === 0) fail("google", "noplace");
  await saveSetting("google", { on, home: f.get("home") === "on", places });
  done("google");
}

export async function saveWhatsApp(f: FormData) {
  await requireAdmin();
  const on = f.get("on") === "on";
  const campuses = CAMPUS_IDS.filter((c) => f.get(`campus_${c}`) === "on");
  if (on && campuses.length === 0) fail("whatsapp", "nocampus");
  await saveSetting("whatsapp", { on, campuses, greeting: text(f, "greeting", 160), message: text(f, "message", 300) });
  done("whatsapp");
}

export async function saveMaps(f: FormData) {
  await requireAdmin();
  const embeds: Record<string, string> = {};
  for (const c of CAMPUS_IDS) {
    const src = embedFromPaste(String(f.get(`embed_${c}`) ?? "").slice(0, 4000));
    if (src === null) fail("maps", "embed");
    if (src) embeds[c] = src!;
  }
  await saveSetting("maps", { on: f.get("on") === "on", campusesPage: f.get("campusesPage") === "on", contactPage: f.get("contactPage") === "on", embeds });
  done("maps");
}

export async function saveAnalytics(f: FormData) {
  await requireAdmin();
  const id = text(f, "id", 30).toUpperCase();
  const on = f.get("on") === "on";
  if (id && !validMeasurementId(id)) fail("analytics", "gaid");
  if (on && !id) fail("analytics", "noid");
  await saveSetting("analytics", { on, id, consent: f.get("consent") === "on" });
  done("analytics");
}

/** Removes a setting so the website goes back to its built-in value. */
export async function resetSetting(f: FormData) {
  await requireAdmin();
  const key = text(f, "key", 30);
  const allowed = ["notice", "event", "fees", "contact", "whatsapp", "maps", ...CAMPUS_IDS.map((c) => `campus_${c}`)];
  if (!allowed.includes(key)) redirect("/admin/settings");
  await saveSetting(key as keyof AllSettings, null);
  done(key.replace("_", "-"));
}

// ---- Hero slides ----
const slidesDone = (q: string) => {
  revalidatePath("/", "layout");
  redirect(`/admin/settings/slides${q}`);
};
export async function removeSlide(f: FormData) {
  await requireAdmin();
  const gone = await deleteSlide(Number(f.get("id")));
  if (gone?.photo.startsWith("/media/")) await removeUpload(gone.photo);
  slidesDone("?deleted=1");
}
export async function reorderSlide(f: FormData) {
  await requireAdmin();
  await moveSlide(Number(f.get("id")), f.get("dir") === "up" ? -1 : 1);
  slidesDone("");
}
/** Copies the slides that ship with the website (English) into the list, so staff can edit them. */
export async function importBuiltinSlides() {
  await requireAdmin();
  const have = new Set((await listSlides()).map((x) => x.title));
  let added = 0;
  for (const b of enDict.heroSlides) {
    if (have.has(b.title)) continue;
    await createSlide({ eyebrow: b.eyebrow, title: b.title, body: b.text, cta: b.cta, href: b.href, photo: `site:${b.image}`, published: true, until: b.href.startsWith("/spd-2026") ? "2026-12-19" : null });
    added++;
  }
  slidesDone(`?added=${added}`);
}
