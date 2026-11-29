import { publicGallery } from "@/lib/gallery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Photos for the home-page section.
export async function GET() {
  return Response.json({ photos: (await publicGallery(true)).slice(0, 9) }, { headers: { "Cache-Control": "no-store" } });
}
