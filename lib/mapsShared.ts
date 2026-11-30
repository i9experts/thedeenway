// Shared by the server and the browser.
export type MapsSetting = { on: boolean; campusesPage: boolean; contactPage: boolean; embeds: Record<string, string> };
export const DEFAULT_MAPS: MapsSetting = { on: true, campusesPage: true, contactPage: true, embeds: {} };

/**
 * Staff paste either Google's whole "Embed a map" code (<iframe src="…">) or just its link.
 * Returns the link when it is a genuine Google Maps embed address, "" when the box was empty, null when it is something else.
 */
export function embedFromPaste(raw: string): string | null {
  const s = raw.trim();
  if (!s) return "";
  const src = (/<iframe[^>]*\ssrc=["']([^"']+)["']/i.exec(s)?.[1] ?? s).replace(/&amp;/g, "&").trim();
  return /^https:\/\/www\.google\.com\/maps\/embed\?pb=[A-Za-z0-9!%._~:+,;=&@\-]+$/.test(src) && src.length <= 2500 ? src : null;
}

/** The address a map frame loads: the pasted embed if there is one, otherwise a Google Maps search for the campus. */
export function mapSrc(c: { id: string; mapQuery: string }, embeds: Record<string, string>, lang: string) {
  return embeds[c.id] || `https://www.google.com/maps?q=${encodeURIComponent(c.mapQuery)}&hl=${lang}&z=16&output=embed`;
}

export const mapsText = {
  en: { title: "Find us on the map", map: "Map", open: "Open in Google Maps" },
  ur: { title: "نقشے پر ہمیں تلاش کریں", map: "نقشہ", open: "گوگل میپس میں کھولیں" },
  ar: { title: "موقعنا على الخريطة", map: "خريطة", open: "افتح في خرائط Google" },
};
export type MapsText = (typeof mapsText)["en"];
