import type { NextRequest } from "next/server";
import { createWriteStream } from "node:fs";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { createAlum, getAlum, updateAlum } from "@/lib/alumni";
import { ALUM_MIN_YEAR, ALUM_STATUSES, type AlumStatus } from "@/lib/alumniShared";
import { CAMPUS_IDS } from "@/lib/admissionsShared";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, removeUpload, uploadDir, uploadsConfigured } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const back = (query: string) => new Response(null, { status: 303, headers: { Location: `/admin/alumni?${query}` } });

// Creates an alumni profile, or updates one when `id` is present. Optional photo upload.
export async function POST(req: NextRequest) {
  if (!(await isAdmin("enquiries"))) return new Response(null, { status: 303, headers: { Location: "/admin?e=session" } });
  if (!dbConfigured()) return back("error=setup");
  if (Number(req.headers.get("content-length") ?? 0) > MAX_IMAGE_BYTES + 1024 * 1024) return back("error=size");
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return back("error=read");
  }
  const get = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const name = get("name", 120);
  if (!name) return back("error=name");
  const yearRaw = get("gradYear", 4);
  const year = yearRaw ? Number(yearRaw) : null;
  if (year !== null && (!Number.isInteger(year) || year < ALUM_MIN_YEAR || year > new Date().getFullYear())) return back("error=year");
  const idRaw = get("id", 12);
  const existing = idRaw ? await getAlum(Number(idRaw)) : null;
  if (idRaw && !existing) return back("error=missing");
  const statusRaw = get("status", 20);
  const status = ((ALUM_STATUSES as readonly string[]).includes(statusRaw) ? statusRaw : "hidden") as AlumStatus;
  // Someone who registered themselves is only shown publicly if they ticked the permission box.
  if (existing && existing.source === "self" && !existing.consent && status === "published") return back("error=consent");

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

  const campus = get("campus", 20);
  const data = { name, grad_year: year, campus: (CAMPUS_IDS as readonly string[]).includes(campus) ? campus : null, now_text: get("now", 200), story: get("story", 1500), phone: get("phone", 20), email: get("email", 160), status, featured: form.get("featured") === "on" };
  if (existing) {
    await updateAlum(existing.id, { ...data, photo });
    if (photo !== undefined && existing.photo.startsWith("/media/") && existing.photo !== photo) await removeUpload(existing.photo);
  } else {
    await createAlum({ ...data, photo: photo ?? "" });
  }
  revalidatePath("/admin/alumni");
  return back(existing ? "saved=1" : "added=1");
}
