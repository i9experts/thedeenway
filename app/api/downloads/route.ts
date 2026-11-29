import { publicDocs } from "@/lib/downloads";
import { getDict } from "@/content";
import { isLocale } from "@/lib/i18n";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const l = new URL(req.url).searchParams.get("locale") ?? "en";
  const docs = await publicDocs(getDict(isLocale(l) ? l : "en").downloadNames);
  return Response.json({ docs: docs.slice(0, 4) }, { headers: { "Cache-Control": "no-store" } });
}
