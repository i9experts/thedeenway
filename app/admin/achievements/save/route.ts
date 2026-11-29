import type { NextRequest } from "next/server";
import { createWriteStream } from "node:fs";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { createAchievement, getAchievement, updateAchievement } from "@/lib/achievements";
import { ACH_CATS, type AchCat } from "@/lib/achievementsShared";
import { CAMPUS_IDS } from "@/lib/admissionsShared";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, removeUpload, uploadDir, uploadsConfigured } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const back = (query: string) => new Response(null, { status: 303, headers: { Location: `/admin/achievements?${query}` } });

// Creates an achievement, or updates one when `id` is present. Optional photo upload.
export async function POST(req: NextRequest) {
  if (!(await isAdmin("content"))) return new Response(null, { status: 303, headers: { Location: "/admin?e=session" } });
  if (!dbConfigured()) return back("error=setup");
  if (Number(req.headers.get("content-length") ?? 0) > MAX_IMAGE_BYTES + 1024 * 1024) return back("error=size");
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return back("error=read");
  }
  const get = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const title = get("title", 160);
  if (!title) return back("error=title");
  const day = get("day", 10);
  const parsed = new Date(day + "T00:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== day || day < "1990-01-01" || parsed.getTime() > Date.now() + 86400000) return back("error=date");
  const idRaw = get("id", 12);
  const existing = idRaw ? await getAchievement(Number(idRaw)) : null;
  if (idRaw && !existing) return back("error=missing");

  let photo: string | undefined;
  const file = form.get("photo");
  if (file instanceof File && file.size > 0) {
    const ext = IMAGE_TYPES[file.type];
    if (!ext) return back("error=type");
    if (file.size > MAX_IMAGE_BYTES) return back("error=size");
    if (!uploadsConfigured()) return back("error=uploads");
    const fileName = `${randomBytes(16).toString("hex")}.${ext}`;
    await pipeline(Readable.fromWeb(file.stream() as import("node:stream/web").ReadableStream), createWriteStream(path.join(await uploadDir(), fileName)));
    photo = `/media/${fileName}`;
  } else if (form.get("removePhoto") === "on") {
    photo = "";
  }

  const cat = get("category", 20), campus = get("campus", 20);
  const data = { title, detail: get("detail", 1500), category: ((ACH_CATS as readonly string[]).includes(cat) ? cat : "school") as AchCat, day, who: get("who", 160), campus: (CAMPUS_IDS as readonly string[]).includes(campus) ? campus : null, published: form.get("published") === "on", featured: form.get("featured") === "on" };
  if (existing) {
    await updateAchievement(existing.id, { ...data, photo });
    if (photo !== undefined && existing.photo.startsWith("/media/") && existing.photo !== photo) await removeUpload(existing.photo);
  } else {
    await createAchievement({ ...data, photo: photo ?? "" });
  }
  revalidatePath("/admin/achievements");
  return back(existing ? "saved=1" : "added=1");
}
