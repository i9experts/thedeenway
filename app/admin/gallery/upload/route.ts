import type { NextRequest } from "next/server";
import { writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import path from "node:path";
import sharp from "sharp";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { addPhoto } from "@/lib/gallery";
import { uploadDir, uploadsConfigured } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILES = 30;
const MAX_EACH = 15 * 1024 * 1024;
const TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const back = (query: string) => new Response(null, { status: 303, headers: { Location: `/admin/gallery?${query}` } });

// Accepts several photos at once. Each is turned the right way up, shrunk to a sensible size and
// saved as WebP (a large version and a small one for the grid), so phone photos don't slow the site.
export async function POST(req: NextRequest) {
  if (!(await isAdmin("content"))) return new Response(null, { status: 303, headers: { Location: "/admin?e=session" } });
  if (!dbConfigured() || !uploadsConfigured()) return back("error=setup");
  if (Number(req.headers.get("content-length") ?? 0) > MAX_FILES * MAX_EACH) return back("error=size");
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return back("error=read");
  }
  const files = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return back("error=missing");
  if (files.length > MAX_FILES) return back("error=count");
  const album = String(form.get("album") ?? "").trim().slice(0, 60);
  const caption = String(form.get("caption") ?? "").trim().slice(0, 200);
  const show_on_home = form.get("showOnHome") === "on";
  const dir = await uploadDir();

  let added = 0;
  let skipped = 0;
  // Reverse so the first file chosen ends up first in the gallery.
  for (const file of [...files].reverse()) {
    if (!TYPES.has(file.type) || file.size > MAX_EACH) {
      skipped++;
      continue;
    }
    try {
      const input = Buffer.from(await file.arrayBuffer());
      const big = await sharp(input).rotate().resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
      const small = await sharp(input).rotate().resize({ width: 640, height: 640, fit: "inside", withoutEnlargement: true }).webp({ quality: 74 }).toBuffer();
      const a = `${randomBytes(16).toString("hex")}.webp`;
      const b = `${randomBytes(16).toString("hex")}.webp`;
      await writeFile(path.join(dir, a), big.data);
      await writeFile(path.join(dir, b), small);
      await addPhoto({ src: `/media/${a}`, thumb: `/media/${b}`, album, caption: files.length === 1 ? caption : "", w: big.info.width, h: big.info.height, show_on_home });
      added++;
    } catch (e) {
      console.error("gallery: could not process", file.name, e);
      skipped++;
    }
  }
  revalidatePath("/admin/gallery");
  return back(`added=${added}${skipped ? `&skipped=${skipped}` : ""}`);
}
