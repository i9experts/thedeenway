import { notify } from "@/lib/alerts";
import enDict from "@/content/en";
import { dbConfigured } from "@/lib/db";
import { publicAlumni, registerAlum } from "@/lib/alumni";
import { ALUM_MIN_YEAR } from "@/lib/alumniShared";
import { CAMPUS_IDS, phoneDigits } from "@/lib/admissionsShared";
import { limited } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: object, status = 200) => Response.json(body, { status });

// Featured alumni for the home page.
export async function GET() {
  return Response.json({ alumni: (await publicAlumni(true)).slice(0, 6) }, { headers: { "Cache-Control": "no-store" } });
}

// A former student joining the alumni network. Saved as "waiting for review"; never published automatically.
export async function POST(req: Request) {
  if (!dbConfigured()) return json({ error: "server" }, 503);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limited(`alumni:${ip}`, 5, 60 * 60 * 1000)) return json({ error: "many" }, 429);
  if (Number(req.headers.get("content-length") ?? 0) > 20000) return json({ error: "server" }, 413);
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return json({ error: "server" }, 400);
  }
  const get = (k: string, max: number) => String(b[k] ?? "").trim().slice(0, max);
  if (get("website", 100)) return json({ ok: true }); // bots only

  const name = get("name", 120), phone = get("phone", 20), email = get("email", 160), yearRaw = get("year", 4), campus = get("campus", 20);
  const invalid: string[] = [];
  if (!name) invalid.push("name");
  const digits = phoneDigits(phone);
  if (digits.length < 10 || digits.length > 13) invalid.push("phone");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) invalid.push("email");
  const year = yearRaw ? Number(yearRaw) : null;
  if (year !== null && (!Number.isInteger(year) || year < ALUM_MIN_YEAR || year > new Date().getFullYear())) invalid.push("year");
  if (invalid.length) return json({ error: "fix", invalid }, 422);

  try {
    await registerAlum({ name, phone, email, grad_year: year, campus: (CAMPUS_IDS as readonly string[]).includes(campus) ? campus : null, now_text: get("now", 200), story: get("story", 1500), consent: b.consent === true || b.consent === "on" });
    void notify("alumni", { who: name, campus: (CAMPUS_IDS as readonly string[]).includes(campus) ? campus : null, campusName: enDict.campusNames[campus as keyof typeof enDict.campusNames] });
    return json({ ok: true });
  } catch (e) {
    console.error("alumni: could not save registration", e);
    return json({ error: "server" }, 500);
  }
}
