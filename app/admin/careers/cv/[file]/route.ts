import { readFile } from "node:fs/promises";
import path from "node:path";
import { isAdmin } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Applicants' CVs are private: only signed-in staff can open them.
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  if (!(await isAdmin("enquiries"))) return new Response("Sign in required", { status: 401 });
  const { file } = await params;
  const m = /^[a-f0-9]{32}\.(pdf|docx)$/.exec(file);
  if (!m || !process.env.UPLOAD_DIR) return new Response("Not found", { status: 404 });
  try {
    const data = await readFile(path.join(process.env.UPLOAD_DIR, "cv", file));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": m[1] === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `${m[1] === "pdf" ? "inline" : "attachment"}; filename="cv.${m[1]}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
