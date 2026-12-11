"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { deleteGuide, saveGuide } from "@/lib/guides";
import { slugify, validSlug } from "@/lib/guidesShared";
import { SITE_PHOTOS } from "@/lib/newsShared";
import { validDay } from "@/lib/settingsShared";

async function requireAdmin() {
  if (!(await isAdmin("content"))) redirect("/admin?e=session");
}
const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

export async function saveGuideForm(f: FormData) {
  await requireAdmin();
  const id = Number(f.get("id")) || null;
  const at = id ? `g${id}` : "new";
  const fail = (code: string): never => redirect(`/admin/guides?error=${code}&at=${at}#${at}`);
  const title = text(f, "title", 160), summary = text(f, "summary", 300), body = String(f.get("body") ?? "").trim().slice(0, 20000), date = text(f, "date", 10), image = text(f, "image", 40);
  if (!title || !body) fail("required");
  if (!validDay(date)) fail("date");
  const slug = text(f, "slug", 80) || slugify(title);
  if (!validSlug(slug)) fail("slug");
  if (image && !(SITE_PHOTOS as readonly string[]).includes(image)) fail("required");
  let ok = false;
  try {
    ok = await saveGuide(id, { slug, title, summary, body, image, date, published: f.get("published") === "on" });
  } catch (e) {
    console.error(e);
    fail("db");
  }
  if (!ok) fail("taken");
  revalidatePath("/", "layout");
  redirect(`/admin/guides?saved=1`);
}

export async function removeGuide(f: FormData) {
  await requireAdmin();
  await deleteGuide(Number(f.get("id")));
  revalidatePath("/", "layout");
  redirect("/admin/guides?deleted=1");
}
