import type { NextRequest } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { addDoc } from "@/lib/downloads";
import { DOC_CATEGORIES, type DocCategory } from "@/lib/downloadsShared";
import { uploadsConfigured } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX = 25 * 1024 * 1024;
const back = (query: string) => new Response(null, { status: 303, headers: { Location: `/admin/downloads?${query}` } });

export async function POST(req: NextRequest) {
  if (!(await isAdmin("content"))) return new Response(null, { status: 303, headers: { Location: "/admin?e=session" } });
  if (!dbConfigured() || !uploadsConfigured()) return back("error=setup");
  if (Number(req.headers.get("content-length") ?? 0) > MAX + 1024 * 1024) return back("error=size");
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return back("error=read");
  }
  const file = form.get("file");
  const title = String(form.get("title") ?? "").trim().slice(0, 160);
  if (!(file instanceof File) || file.size === 0 || !title) return back("error=required");
  if (file.size > MAX) return back("error=size");
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!["pdf", "docx", "xlsx", "pptx"].includes(ext)) return back("error=type");
  // Check the file really is what its name says: PDFs start with %PDF, modern Office files are zip archives (PK).
  const data = Buffer.from(await file.arrayBuffer());
  const head = data.subarray(0, 4).toString("latin1");
  if (ext === "pdf" ? !head.startsWith("%PDF") : !head.startsWith("PK")) return back("error=type");

  const dir = path.join(process.env.UPLOAD_DIR!, "docs");
  await mkdir(dir, { recursive: true });
  const name = `${randomBytes(16).toString("hex")}.${ext}`;
  await writeFile(path.join(dir, name), data);
  const cat = String(form.get("category") ?? "");
  await addDoc({
    title,
    description: String(form.get("description") ?? "").trim().slice(0, 300),
    category: (DOC_CATEGORIES as readonly string[]).includes(cat) ? (cat as DocCategory) : "other",
    file: name,
    ext,
    size: data.length,
    published: form.get("published") === "on",
  });
  revalidatePath("/admin/downloads");
  return back("added=1");
}
