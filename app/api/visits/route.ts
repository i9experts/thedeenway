import { notify } from "@/lib/alerts";
import enDict from "@/content/en";
import { dbConfigured } from "@/lib/db";
import { addVisit, liveVisits } from "@/lib/visits";
import { visitDayProblem } from "@/lib/visitsShared";
import { phoneDigits } from "@/lib/admissionsShared";
import { todayKarachi } from "@/lib/newsShared";
import { isLocale } from "@/lib/i18n";
import { limited } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: object, status = 200) => Response.json(body, { status });

// A family asking to visit a campus. Saved as a new request; staff confirm it by phone.
export async function POST(req: Request) {
  if (!dbConfigured()) return json({ error: "server" }, 503);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limited(`visit:${ip}`, 5, 60 * 60 * 1000)) return json({ error: "many" }, 429);
  if (Number(req.headers.get("content-length") ?? 0) > 20000) return json({ error: "server" }, 413);
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return json({ error: "server" }, 400);
  }
  const get = (k: string, max: number) => String(b[k] ?? "").trim().slice(0, max);
  if (get("website", 100)) return json({ ok: true }); // bots only

  const cfg = await liveVisits();
  if (!cfg.open) return json({ error: "closed" }, 409);
  const name = get("name", 120), phone = get("phone", 20), email = get("email", 160), campus = get("campus", 20), day = get("date", 10), slot = get("time", 60), locale = get("locale", 5);
  const invalid: Record<string, string> = {};
  if (!name) invalid.name = "required";
  const digits = phoneDigits(phone);
  if (digits.length < 10 || digits.length > 13) invalid.phone = "phone";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) invalid.email = "email";
  if (!cfg.campuses.includes(campus)) invalid.campus = "required";
  const problem = visitDayProblem(day, cfg, todayKarachi());
  if (problem) invalid.date = problem;
  if (!cfg.slots.includes(slot)) invalid.time = "required";
  if (Object.keys(invalid).length) return json({ error: "fix", invalid }, 422);

  try {
    const stored = await addVisit({ name, phone, email, campus, day, slot, grade: get("grade", 60), message: get("note", 1000), locale: isLocale(locale) ? locale : "en" });
    if (stored) void notify("visit", { who: name, campus, campusName: enDict.campusNames[campus as keyof typeof enDict.campusNames], detail: `Asked for ${day}, ${slot}.` });
    return json({ ok: true });
  } catch (e) {
    console.error("visits: could not save request", e);
    return json({ error: "server" }, 500);
  }
}
