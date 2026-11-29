import { notify } from "@/lib/alerts";
import enDict from "@/content/en";
import { dbConfigured } from "@/lib/db";
import { addMessage } from "@/lib/messages";
import { TOPICS, type Topic } from "@/lib/contactShared";
import { CAMPUS_IDS, phoneDigits } from "@/lib/admissionsShared";
import { isLocale } from "@/lib/i18n";
import { limited } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: object, status = 200) => Response.json(body, { status });

export async function POST(req: Request) {
  if (!dbConfigured()) return json({ error: "server" }, 503);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limited(`contact:${ip}`, 5, 60 * 60 * 1000)) return json({ error: "many" }, 429);
  if (Number(req.headers.get("content-length") ?? 0) > 20000) return json({ error: "server" }, 413);
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return json({ error: "server" }, 400);
  }
  const get = (k: string, max: number) => String(b[k] ?? "").trim().slice(0, max);
  if (get("website", 100)) return json({ ok: true }); // bots only

  const name = get("name", 120), phone = get("phone", 20), email = get("email", 160), body = get("message", 3000);
  const invalid: string[] = [];
  if (!name) invalid.push("name");
  const digits = phoneDigits(phone);
  if (digits.length < 10 || digits.length > 13) invalid.push("phone");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) invalid.push("email");
  if (body.length < 10) invalid.push("message");
  if (invalid.length) return json({ error: "fix", invalid }, 422);

  const topic = get("topic", 20), campus = get("campus", 20), locale = get("locale", 5);
  try {
    await addMessage({ name, phone, email, body, topic: ((TOPICS as readonly string[]).includes(topic) ? topic : "general") as Topic, campus: (CAMPUS_IDS as readonly string[]).includes(campus) ? campus : null, locale: isLocale(locale) ? locale : "en" });
    void notify("message", { who: name, campus: (CAMPUS_IDS as readonly string[]).includes(campus) ? campus : null, campusName: enDict.campusNames[campus as keyof typeof enDict.campusNames], detail: `Topic: ${topic || "general"}.` });
    return json({ ok: true });
  } catch (e) {
    console.error("contact: could not save message", e);
    return json({ error: "server" }, 500);
  }
}
