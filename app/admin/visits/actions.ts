"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { saveSetting } from "@/lib/settings";
import { validDay } from "@/lib/settingsShared";
import { deleteVisit, updateVisit } from "@/lib/visits";
import { VISIT_STATUSES, type VisitStatus } from "@/lib/visitsShared";
import { CAMPUS_IDS } from "@/lib/admissionsShared";

async function requireAdmin() {
  if (!(await isAdmin("enquiries"))) redirect("/admin?e=session");
}
const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

export async function saveVisit(f: FormData) {
  await requireAdmin();
  const status = text(f, "status", 20), day = text(f, "day", 10);
  if (!(VISIT_STATUSES as readonly string[]).includes(status) || !validDay(day)) redirect("/admin/visits?error=date");
  await updateVisit(Number(f.get("id")), { status: status as VisitStatus, day, slot: text(f, "slot", 60), note: text(f, "note", 2000) });
  revalidatePath("/admin/visits");
  redirect("/admin/visits?saved=1");
}

export async function removeVisit(f: FormData) {
  await requireAdmin();
  await deleteVisit(Number(f.get("id")));
  revalidatePath("/admin/visits");
  redirect("/admin/visits?deleted=1");
}

export async function saveVisitSettings(f: FormData) {
  await requireAdmin();
  const lines = (k: string, max: number, each: number) => String(f.get(k) ?? "").split(/\r?\n/).map((l) => l.trim().slice(0, each)).filter(Boolean).slice(0, max);
  const open = f.get("open") === "on";
  const days = [0, 1, 2, 3, 4, 5, 6].filter((d) => f.get(`day${d}`) === "on");
  const slots = [...new Set(lines("slots", 8, 60))];
  const campuses = CAMPUS_IDS.filter((c) => f.get(`campus_${c}`) === "on");
  const closed = [...new Set(lines("closed", 60, 10))];
  if (closed.some((d) => !validDay(d))) redirect("/admin/visits?error=closed#settings");
  if (open && (days.length === 0 || slots.length === 0 || campuses.length === 0)) redirect("/admin/visits?error=empty#settings");
  await saveSetting("visits", { open, days, slots, campuses, closed: closed.sort(), note: text(f, "note", 300) });
  revalidatePath("/", "layout");
  redirect("/admin/visits?saved=settings#settings");
}
