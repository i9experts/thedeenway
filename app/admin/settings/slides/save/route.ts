import type { NextRequest } from "next/server";
import { createWriteStream } from "node:fs";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { createSlide, getSlide, updateSlide } from "@/lib/slides";
import { validDay, validLink } from "@/lib/settingsShared";
import { SITE_PHOTOS } from "@/lib/newsShared";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, removeUpload, uploadDir, uploadsConfigured } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const back = (query: string) => new Response(null, { status: 303, headers: { Location: `/admin/settings/slides?${query}` } });

// Creates a hero slide, or updates one when `id` is present. Photo: an upload, or one of the website's own photos.
export async function POST(req: NextRequest) {
  if (!(await isAdmin("settings"))) return new Response(null, { status: 303, headers: { Location: "/admin?e=session" } });
  if (!dbConfigured()) return back("error=setup");
  if (Number(req.headers.get("content-length") ?? 0) > MAX_IMAGE_BYTES + 1024 * 1024) return back("error=size");
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return back("error=read");
  }
  const get = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const title = get("title", 90);
  if (!title) return back("error=title");
  const cta = get("cta", 40), href = get("href", 300), until = get("until", 10);
  if (!cta || !validLink(href)) return back("error=link");
  if (until && !validDay(until)) return back("error=date");
  const idRaw = get("id", 12);
  const existing = idRaw ? await getSlide(Number(idRaw)) : null;
  if (idRaw && !existing) return back("error=missing");

  let photo: string | undefined;
  const file = form.get("photo");
  const site = get("sitePhoto", 40);
  if (file instanceof File && file.size > 0) {
    const ext = IMAGE_TYPES[file.type];
    if (!ext) return back("error=type");
    if (file.size > MAX_IMAGE_BYTES) return back("error=size");
    if (!uploadsConfigured()) return back("error=uploads");
    const fileName = `${randomBytes(16).toString("hex")}.${ext}`;
    await pipeline(Readable.fromWeb(file.stream() as import("node:stream/web").ReadableStream), createWriteStream(path.join(await uploadDir(), fileName)));
    photo = `/media/${fileName}`;
  } else if ((SITE_PHOTOS as readonly string[]).includes(site)) {
    photo = `site:${site}`;
  }
  if (!existing && !photo) return back("error=photo");

  const data = { eyebrow: get("eyebrow", 80), title, body: get("body", 220), cta, href, published: form.get("published") === "on", until: until || null };
  if (existing) {
    await updateSlide(existing.id, { ...data, photo });
    if (photo !== undefined && existing.photo.startsWith("/media/") && existing.photo !== photo) await removeUpload(existing.photo);
  } else {
    await createSlide({ ...data, photo: photo! });
  }
  revalidatePath("/", "layout");
  return back(existing ? "saved=1" : "added=1");
}
