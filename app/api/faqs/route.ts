import { publicFaqs } from "@/lib/faqs";
import { getDict } from "@/content";
import { isLocale } from "@/lib/i18n";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Questions for the home-page section.
export async function GET(req: Request) {
  const l = new URL(req.url).searchParams.get("locale") ?? "en";
  const faqs = await publicFaqs(getDict(isLocale(l) ? l : "en").admissions.faqs, true);
  return Response.json({ faqs: faqs.slice(0, 5) }, { headers: { "Cache-Control": "no-store" } });
}
