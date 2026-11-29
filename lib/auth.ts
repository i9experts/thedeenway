import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { dbConfigured } from "./db";
import { getSettings } from "./settings";
import { getStaff } from "./staff";
import { roleAreas, type Area, type Role } from "./staffShared";

// Who may use the admin panel:
//  - staff accounts (email + their own password), each with a role;
//  - the master password set in Railway as ADMIN_PASSWORD, which signs in as an owner. It is how the
//    first owner gets in, and the way back in if every owner is locked out. Owners can switch it off.
// The session cookie is HMAC-signed and names the account; every request re-checks the account in the
// database, so switching an account off or changing its password ends its sessions at once.

const COOKIE = "tds_admin";
const MAX_AGE = 60 * 60 * 12; // 12 hours

export type Session = { id: number; name: string; email: string; role: Role; areas: readonly Area[]; mustChange: boolean; master: boolean };

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length >= 10);
}

const g = globalThis as unknown as { sessionFallbackSecret?: string };
function secret() {
  const fromEnv = `${process.env.ADMIN_PASSWORD ?? ""}|${process.env.SESSION_SECRET ?? ""}`;
  if (fromEnv !== "|") return fromEnv;
  // Nothing configured: a random secret for this process, so cookies can never be forged.
  return (g.sessionFallbackSecret ??= randomBytes(32).toString("hex"));
}
function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("hex");
}
function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export const masterHash = () => createHash("sha256").update(`tds-master|${process.env.ADMIN_PASSWORD ?? ""}`).digest("hex");
/** False once an owner has switched the master password off. Changing ADMIN_PASSWORD in Railway switches it back on. */
export async function masterEnabled() {
  if (!adminConfigured()) return false;
  const off = (await getSettings()).master_off;
  return !off || off.hash !== masterHash();
}
/** Raised each time the master password is switched back on, so sessions from before it was switched off stay ended. */
export async function masterEpoch() {
  return (await getSettings()).master_epoch?.n ?? 0;
}
export function passwordMatches(input: string) {
  if (!adminConfigured()) return false;
  const a = createHmac("sha256", "cmp").update(input).digest();
  const b = createHmac("sha256", "cmp").update(process.env.ADMIN_PASSWORD!).digest();
  return timingSafeEqual(a, b);
}

/** `id` 0 is the master password (version = the master epoch); otherwise a staff account and its current session version. */
export async function startSession(id = 0, version = 0) {
  const body = `${id}.${version}.${Date.now() + MAX_AGE * 1000}`;
  (await cookies()).set(COOKIE, `${body}.${sign(body)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/admin", maxAge: MAX_AGE });
}
export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

/** The signed-in person, or null. Looked up once per request. */
export const currentStaff = cache(async (): Promise<Session | null> => {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 4) return null;
  const [id, version, expires, mac] = parts;
  if (!safeEqual(mac, sign(`${id}.${version}.${expires}`)) || !(Number(expires) > Date.now())) return null;
  if (id === "0") {
    if (!(await masterEnabled()) || version !== String(await masterEpoch())) return null;
    return { id: 0, name: "School owner", email: "", role: "owner", areas: roleAreas.owner, mustChange: false, master: true };
  }
  if (!dbConfigured()) return null;
  try {
    const s = await getStaff(Number(id));
    if (!s || !s.active || String(s.session_version) !== version) return null;
    return { id: s.id, name: s.name, email: s.email, role: s.role, areas: roleAreas[s.role] ?? [], mustChange: s.must_change, master: false };
  } catch (e) {
    console.error("auth: could not load the staff account", e);
    return null;
  }
});

/**
 * True when someone is signed in and may use `area` (any area when omitted).
 * A signed-in person who lacks the area, or who still has to choose their own password, is sent to the
 * right page instead of being told their session ended.
 */
export async function isAdmin(area?: Area) {
  const s = await currentStaff();
  if (!s) return false;
  if (s.mustChange) redirect("/admin/account?first=1");
  if (area && !s.areas.includes(area)) redirect("/admin/home?e=access");
  return true;
}

// Simple in-memory brute-force brake: 8 failed attempts per key (IP address or email) per 15 minutes.
const attempts = new Map<string, { count: number; until: number }>();
export function tooManyAttempts(key: string) {
  const a = attempts.get(key);
  return Boolean(a && a.count >= 8 && a.until > Date.now());
}
export function recordFailure(key: string) {
  const a = attempts.get(key);
  if (!a || a.until < Date.now()) attempts.set(key, { count: 1, until: Date.now() + 15 * 60 * 1000 });
  else a.count++;
  if (attempts.size > 5000) for (const [k, v] of attempts) if (v.until < Date.now()) attempts.delete(k);
}
export function clearFailures(key: string) {
  attempts.delete(key);
}
