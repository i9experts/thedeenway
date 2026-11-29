import "server-only";
import { getSettings } from "./settings";
import { CAMPUS_IDS } from "./admissionsShared";
import { validPlaceId, type GooglePlace, type GoogleReview, type GoogleSetting } from "./googleShared";

// Live ratings and reviews from Google (Places API, Place Details).
// Needs GOOGLE_PLACES_API_KEY in Railway. Each campus's Place ID is entered in the admin panel under Settings.
// Google returns at most five reviews per place. Results are kept in memory for an hour to keep the
// site fast and the Google bill small; nothing is stored in the database.

const TTL = 60 * 60 * 1000;
type Entry = { at: number; place: Omit<GooglePlace, "campus"> | null; error: string };
const g = globalThis as unknown as { googleCache?: Map<string, Entry> };
const cache = () => (g.googleCache ??= new Map());

export const googleKeySet = () => Boolean(process.env.GOOGLE_PLACES_API_KEY);
export async function googleSetting(): Promise<GoogleSetting> {
  return { on: false, home: true, places: {}, ...((await getSettings()).google ?? {}) };
}

const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const httpsOnly = (v: unknown) => (/^https:\/\//.test(str(v)) ? str(v) : "");

async function fetchPlace(id: string, lang: string): Promise<Entry> {
  try {
    const res = await fetch(`${process.env.GOOGLE_PLACES_URL || "https://places.googleapis.com"}/v1/places/${encodeURIComponent(id)}?languageCode=${lang}`, {
      headers: { "X-Goog-Api-Key": process.env.GOOGLE_PLACES_API_KEY!, "X-Goog-FieldMask": "id,displayName,rating,userRatingCount,googleMapsUri,reviews" },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!res.ok) {
      const body = (await res.text()).slice(0, 300);
      let msg = body;
      try {
        msg = JSON.parse(body).error?.message ?? body;
      } catch {}
      return { at: Date.now(), place: null, error: `Google answered ${res.status}: ${String(msg).slice(0, 200)}` };
    }
    const d = (await res.json()) as Record<string, any>;
    const reviews: GoogleReview[] = (Array.isArray(d.reviews) ? d.reviews : []).slice(0, 5).map((r: Record<string, any>) => ({
      author: str(r.authorAttribution?.displayName).slice(0, 80),
      authorUrl: httpsOnly(r.authorAttribution?.uri),
      photo: httpsOnly(r.authorAttribution?.photoUri),
      rating: Math.max(0, Math.min(5, Math.round(num(r.rating)))),
      text: str(r.text?.text ?? r.originalText?.text).slice(0, 2000),
      when: str(r.relativePublishTimeDescription).slice(0, 60),
      url: httpsOnly(r.googleMapsUri),
    }));
    return {
      at: Date.now(),
      error: "",
      place: { name: str(d.displayName?.text).slice(0, 120), rating: num(d.rating), count: num(d.userRatingCount), mapsUrl: httpsOnly(d.googleMapsUri) || `https://www.google.com/maps/place/?q=place_id:${id}`, writeUrl: `https://search.google.com/local/writereview?placeid=${id}`, reviews },
    };
  } catch (e) {
    return { at: Date.now(), place: null, error: `Could not reach Google: ${String((e as Error)?.message ?? e).slice(0, 200)}` };
  }
}

async function place(id: string, lang: string, fresh = false): Promise<Entry> {
  const key = `${id}|${lang}`;
  const hit = cache().get(key);
  // A failure is retried after five minutes; a success is kept for an hour.
  if (!fresh && hit && Date.now() - hit.at < (hit.place ? TTL : 5 * 60 * 1000)) return hit;
  const next = await fetchPlace(id, lang);
  // If Google is briefly unreachable, keep showing the last good answer.
  if (!next.place && hit?.place) return hit;
  cache().set(key, next);
  return next;
}

/** For public pages: never throws. Empty when switched off, not set up, or Google has nothing. */
export async function googlePlaces(lang: string): Promise<GooglePlace[]> {
  const s = await googleSetting();
  if (!s.on || !googleKeySet()) return [];
  // Always in the usual campus order.
  const ids = CAMPUS_IDS.map((c) => [c, s.places[c] ?? ""] as const).filter(([, id]) => validPlaceId(id));
  const out = await Promise.all(ids.map(async ([campus, id]) => ({ campus, e: await place(id, lang) })));
  return out.filter((x) => x.e.place && x.e.place.count > 0).map((x) => ({ campus: x.campus, ...x.e.place! }));
}

/** For the admin panel: asks Google now and says what came back for one Place ID. */
export async function checkPlace(id: string) {
  if (!googleKeySet()) return { ok: false, detail: "The Google API key is not set in Railway yet." };
  const e = await place(id, "en", true);
  return e.place ? { ok: true, detail: `${e.place.name || "Listing found"} · ${e.place.rating.toFixed(1)} from ${e.place.count} reviews` } : { ok: false, detail: e.error };
}
