"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentStaff, endSession, isAdmin, masterEnabled, masterEpoch, masterHash, startSession } from "@/lib/auth";
import { saveSetting } from "@/lib/settings";
import { sendTestAlert } from "@/lib/alerts";
import { bumpSessions, countActiveOwners, createStaff, deleteStaff, getStaff, passwordIsCorrect, setAlerts, setPassword, updateStaff } from "@/lib/staff";
import { ALERT_KINDS, MIN_PASSWORD, ROLES, type Role } from "@/lib/staffShared";
import { CAMPUS_IDS } from "@/lib/admissionsShared";

const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
const back = (q: string): never => redirect(`/admin/staff?${q}`);

async function owner() {
  if (!(await isAdmin("staff"))) redirect("/admin?e=session");
  return (await currentStaff())!;
}
/** Stops the last way in from being removed: with the master password off, one active owner must remain. */
async function wouldLockOut(targetId: number) {
  const t = await getStaff(targetId);
  if (!t || t.role !== "owner" || !t.active) return false;
  return !(await masterEnabled()) && (await countActiveOwners()) <= 1;
}

export async function addStaff(f: FormData) {
  await owner();
  const name = text(f, "name", 120), email = text(f, "email", 160), role = text(f, "role", 20), password = String(f.get("password") ?? "");
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !(ROLES as readonly string[]).includes(role)) back("error=fields");
  if (password.length < MIN_PASSWORD || password.length > 200) back("error=password");
  if (!(await createStaff({ name, email, role: role as Role, password }))) back("error=exists");
  revalidatePath("/admin/staff");
  back("added=1");
}

export async function saveStaff(f: FormData) {
  const me = await owner();
  const id = Number(f.get("id")), name = text(f, "name", 120), role = text(f, "role", 20), active = f.get("active") === "on";
  const t = await getStaff(id);
  if (!t || !name || !(ROLES as readonly string[]).includes(role)) back("error=fields");
  const changesAccess = role !== t!.role || active !== t!.active;
  if (id === me.id && changesAccess) back("error=self");
  if (changesAccess && (role !== "owner" || !active) && (await wouldLockOut(id))) back("error=lastowner");
  await updateStaff(id, { name, role: role as Role, active });
  revalidatePath("/admin/staff");
  back("saved=1");
}

export async function resetStaffPassword(f: FormData) {
  const me = await owner();
  const id = Number(f.get("id")), password = String(f.get("password") ?? "");
  if (id === me.id) back("error=selfpw");
  if (password.length < MIN_PASSWORD || password.length > 200) back("error=password");
  if (!(await getStaff(id))) back("error=fields");
  await setPassword(id, password, true);
  back("reset=1");
}

export async function removeStaff(f: FormData) {
  const me = await owner();
  const id = Number(f.get("id"));
  if (id === me.id) back("error=self");
  if (await wouldLockOut(id)) back("error=lastowner");
  await deleteStaff(id);
  revalidatePath("/admin/staff");
  back("deleted=1");
}

/** Switches sign-in with the master password off or on. Off needs a personal owner account, so nobody is locked out. */
export async function setMasterPassword(f: FormData) {
  const me = await owner();
  if (f.get("mode") === "off") {
    if (me.master || (await countActiveOwners()) < 1) back("error=master");
    await saveSetting("master_off", { hash: masterHash() });
  } else {
    await saveSetting("master_off", null);
    await saveSetting("master_epoch", { n: (await masterEpoch()) + 1 });
  }
  back("saved=master");
}

// ---- My account (any signed-in person, including someone choosing their first password) ----
async function me() {
  const s = await currentStaff();
  if (!s) redirect("/admin?e=session");
  if (s.master) redirect("/admin/account");
  return s;
}

export async function changeMyPassword(f: FormData) {
  const s = await me();
  const current = String(f.get("current") ?? ""), next = String(f.get("next") ?? ""), again = String(f.get("again") ?? "");
  const first = s.mustChange ? "&first=1" : "";
  if (!(await passwordIsCorrect(s.id, current))) redirect(`/admin/account?error=current${first}`);
  if (next.length < MIN_PASSWORD || next.length > 200) redirect(`/admin/account?error=short${first}`);
  if (next !== again) redirect(`/admin/account?error=match${first}`);
  if (next === current) redirect(`/admin/account?error=same${first}`);
  // Every other device is signed out; this one gets a fresh session.
  const version = await setPassword(s.id, next, false);
  await startSession(s.id, version);
  redirect(s.mustChange ? "/admin/home?welcome=1" : "/admin/account?saved=password");
}

export async function saveMyAlerts(f: FormData) {
  const s = await me();
  if (s.mustChange) redirect("/admin/account?first=1");
  const campus = text(f, "campus", 20);
  await setAlerts(s.id, ALERT_KINDS.filter((k) => f.get(`alert_${k}`) === "on"), (CAMPUS_IDS as readonly string[]).includes(campus) ? campus : null);
  redirect("/admin/account?saved=alerts");
}

export async function sendMyTestAlert() {
  const s = await me();
  if (s.mustChange) redirect("/admin/account?first=1");
  const problem = await sendTestAlert({ email: s.email, name: s.name });
  redirect(problem ? `/admin/account?error=test&detail=${encodeURIComponent(problem.slice(0, 200))}` : "/admin/account?saved=test");
}

export async function signOutEverywhere() {
  const s = await me();
  await bumpSessions(s.id);
  await endSession();
  redirect("/admin");
}
