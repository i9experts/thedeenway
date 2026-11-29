import { publicPosts } from "@/lib/news";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ posts: (await publicPosts()).slice(0, 3) }, { headers: { "Cache-Control": "no-store" } });
}
