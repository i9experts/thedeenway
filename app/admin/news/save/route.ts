import type { NextRequest } from "next/server";
import { createWriteStream } from "node:fs";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { createPost, getPost, updatePost } from "@/lib/news";
import { SITE_PHOTOS } from "@/lib/newsShared";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, removeUpload, uploadDir, uploadsConfigured } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CAMPUSES = new Set(["fatima", "ansari", "faisalabad"]);
const back = (query: string) => new Response(null, { status: 303, headers: { Location: `/admin/news?${query}` } });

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
  const kind = get("kind", 10);
  const title = get("title", 160);
  const date = get("date", 10);
  if ((kind !== "news" && kind !== "event") || !title || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return back("error=required");
  // Links: a page on this site (/…) or a full web address. Nothing else (no javascript: etc.).
  const link = get("link", 300);
  if (link && !/^(\/(?!\/)|https?:\/\/)/i.test(link)) return back("error=link");

  const idRaw = get("id", 12);
  const existing = idRaw ? await getPost(Number(idRaw)) : null;
  if (idRaw && !existing) return back("error=missing");

  let image: string | undefined;
  const file = form.get("photo");
  const pick = get("sitePhoto", 40);
  if (file instanceof File && file.size > 0) {
    const ext = IMAGE_TYPES[file.type];
    if (!ext) return back("error=type");
    if (file.size > MAX_IMAGE_BYTES) return back("error=size");
    if (!uploadsConfigured()) return back("error=uploads");
    const name = `${randomBytes(16).toString("hex")}.${ext}`;
    await pipeline(Readable.fromWeb(file.stream() as import("node:stream/web").ReadableStream), createWriteStream(path.join(await uploadDir(), name)));
    image = `/media/${name}`;
  } else if ((SITE_PHOTOS as readonly string[]).includes(pick)) {
    image = `/images/${pick}-1600.webp`;
  } else if (form.get("removePhoto") === "on") {
    image = "";
  }

  const campusRaw = get("campus", 20);
  const data = { kind: kind as "news" | "event", title, summary: get("summary", 300), body: get("body", 6000), date, time: get("time", 60), location: get("location", 160), campus: CAMPUSES.has(campusRaw) ? campusRaw : null, link, published: form.get("published") === "on" };
  if (existing) {
    await updatePost(existing.id, { ...data, image });
    if (image !== undefined && existing.image.startsWith("/media/") && existing.image !== image) await removeUpload(existing.image);
  } else {
    await createPost({ ...data, image: image ?? "" });
  }
  revalidatePath("/", "layout");
  return back(existing ? "saved=1" : "added=1");
}
