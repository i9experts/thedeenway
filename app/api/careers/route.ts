import { notify } from "@/lib/alerts";
import { mkdir, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { dbConfigured } from "@/lib/db";
import { addCandidate, openJob } from "@/lib/careers";
import { MAX_CV_BYTES } from "@/lib/careersShared";
import { phoneDigits } from "@/lib/admissionsShared";
import { limited } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: object, status = 200) => Response.json(body, { status });

export async function POST(req: Request) {
  if (!dbConfigured()) return json({ error: "server" }, 503);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limited(`career:${ip}`, 5, 60 * 60 * 1000)) return json({ error: "many" }, 429);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_CV_BYTES + 1024 * 1024) return json({ error: "file" }, 413);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json({ error: "server" }, 400);
  }
  const get = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  if (get("website", 100)) return json({ ok: true }); // bots only

  const name = get("name", 120);
  const phone = get("phone", 20);
  const email = get("email", 160);
  const invalid: string[] = [];
  if (!name) invalid.push("name");
  const digits = phoneDigits(phone);
  if (digits.length < 10 || digits.length > 13) invalid.push("phone");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) invalid.push("email");
  if (!get("experience", 10)) invalid.push("experience");
  if (invalid.length) return json({ error: "fix", invalid }, 422);

  // A specific job must still be open; no job id means a general application.
  const jobId = get("jobId", 12);
  let job = null;
  if (jobId) {
    job = await openJob(Number(jobId));
    if (!job) return json({ error: "closed" }, 410);
  }

  let cv = "";
  let cvName = "";
  const file = form.get("cv");
  if (file instanceof File && file.size > 0) {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!["pdf", "docx"].includes(ext) || file.size > MAX_CV_BYTES) return json({ error: "file" }, 422);
    const data = Buffer.from(await file.arrayBuffer());
    const head = data.subarray(0, 4).toString("latin1");
    if (ext === "pdf" ? !head.startsWith("%PDF") : !head.startsWith("PK")) return json({ error: "file" }, 422);
    if (process.env.UPLOAD_DIR) {
      const dir = path.join(process.env.UPLOAD_DIR, "cv");
      await mkdir(dir, { recursive: true });
      cv = `${randomBytes(16).toString("hex")}.${ext}`;
      cvName = file.name.slice(0, 120);
      await writeFile(path.join(dir, cv), data);
    }
  }

  try {
    await addCandidate({ job_id: job?.id ?? null, job_title: job?.title ?? "General application", name, phone, email, city: get("city", 120), experience: get("experience", 2000), message: get("message", 2000), cv, cv_name: cvName });
    void notify("candidate", { who: name, campus: null, detail: `Applied for: ${job?.title ?? "General application"}.` });
    return json({ ok: true });
  } catch (e) {
    console.error("careers: could not save application", e);
    return json({ error: "server" }, 500);
  }
}
