import { publicCalendar } from "@/lib/calendar";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
const compact = (iso: string) => iso.replace(/-/g, "");
function dayAfter(iso: string) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

// The whole calendar as a file phones and computers can add to their own calendar apps.
export async function GET() {
  const items = await publicCalendar();
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//The Deenway School//Academic Calendar//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:The Deenway School"];
  for (const i of items) {
    lines.push("BEGIN:VEVENT", `UID:${i.key}@thedeenwayschool.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${compact(i.start)}`, `DTEND;VALUE=DATE:${compact(dayAfter(i.end))}`, `SUMMARY:${esc(i.title)}`);
    if (i.note) lines.push(`DESCRIPTION:${esc(i.note)}`);
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return new Response(lines.join("\r\n") + "\r\n", { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="deenway-academic-calendar.ics"', "Cache-Control": "no-store" } });
}
