import { googlePlaces, googleSetting } from "@/lib/google";
import { isLocale } from "@/lib/i18n";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Google ratings and reviews for the home page. Empty when the section is switched off.
export async function GET(req: Request) {
  const l = new URL(req.url).searchParams.get("locale") ?? "en";
  const s = await googleSetting();
  const places = s.on && s.home ? await googlePlaces(isLocale(l) ? l : "en") : [];
  return Response.json({ places }, { headers: { "Cache-Control": "no-store" } });
}
