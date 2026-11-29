import { publicLife } from "@/lib/life";
import { getDict } from "@/content";
import { isLocale } from "@/lib/i18n";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Activities for the home-page "School life" section.
export async function GET(req: Request) {
  const l = new URL(req.url).searchParams.get("locale") ?? "en";
  const items = await publicLife(getDict(isLocale(l) ? l : "en").home.life, true);
  return Response.json({ items: items.slice(0, 6) }, { headers: { "Cache-Control": "no-store" } });
}
