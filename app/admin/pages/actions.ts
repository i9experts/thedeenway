"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { saveSetting } from "@/lib/settings";
import { MAX_SECTIONS, isPageKey } from "@/lib/landingShared";

async function requireAdmin() {
  if (!(await isAdmin("content"))) redirect("/admin?e=session");
}
const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

export async function savePage(f: FormData) {
  await requireAdmin();
  const key = text(f, "key", 30);
  if (!isPageKey(key)) redirect("/admin/pages");
  const sections = [];
  for (let i = 0; i < MAX_SECTIONS; i++) {
    const title = text(f, `title${i}`, 120), body = text(f, `text${i}`, 2000);
    // A section needs both its heading and its text; a half-filled one is refused so nothing is lost silently.
    if (!title && !body) continue;
    if (!title || !body) redirect(`/admin/pages?error=section&at=${key}#${key}`);
    sections.push({ title, text: body });
  }
  await saveSetting(`page_${key}`, { on: f.get("on") === "on", intro: text(f, "intro", 400), sections });
  revalidatePath("/", "layout");
  redirect(`/admin/pages?saved=${key}#${key}`);
}

export async function resetPage(f: FormData) {
  await requireAdmin();
  const key = text(f, "key", 30);
  if (!isPageKey(key)) redirect("/admin/pages");
  await saveSetting(`page_${key}`, null);
  revalidatePath("/", "layout");
  redirect(`/admin/pages?saved=${key}#${key}`);
}
