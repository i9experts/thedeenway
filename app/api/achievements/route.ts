import { publicAchievements } from "@/lib/achievements";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Featured achievements for the home page.
export async function GET() {
  return Response.json({ achievements: (await publicAchievements(true)).slice(0, 6) }, { headers: { "Cache-Control": "no-store" } });
}
