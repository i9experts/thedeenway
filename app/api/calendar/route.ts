import { publicCalendar } from "@/lib/calendar";
import { todayKarachi } from "@/lib/newsShared";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// The next few dates, for the home page.
export async function GET() {
  const today = todayKarachi();
  const items = (await publicCalendar()).filter((i) => i.end >= today).slice(0, 4);
  return Response.json({ items, today }, { headers: { "Cache-Control": "no-store" } });
}
