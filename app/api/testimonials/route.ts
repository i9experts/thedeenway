import { dbConfigured } from "@/lib/db";
import { listTestimonials } from "@/lib/testimonials";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!dbConfigured()) return Response.json({ testimonials: [] });
  try {
    const rows = await listTestimonials(true);
    return Response.json(
      { testimonials: rows.map(({ id, quote, name, relation, campus }) => ({ id, quote, name, relation, campus })) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("testimonials: database error", e);
    return Response.json({ testimonials: [] });
  }
}
