import "server-only";
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { pool } from "./db";
import { ALERT_KINDS, type AlertKind, type Role } from "./staffShared";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export type Staff = {
  id: number; name: string; email: string; role: Role; active: boolean; must_change: boolean; session_version: number;
  alerts: AlertKind[]; alert_campus: string | null; last_login_at: Date | null; created_at: Date;
};
// The password hash never leaves this file.
const COLS = "id, name, email, role, active, must_change, session_version, alerts, alert_campus, last_login_at, created_at";

const g = globalThis as unknown as { staffReady?: Promise<void> };
async function ready() {
  if (!g.staffReady) {
    g.staffReady = pool()
      .query(
        `CREATE TABLE IF NOT EXISTS staff (
          id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'editor',
          active BOOLEAN NOT NULL DEFAULT TRUE, must_change BOOLEAN NOT NULL DEFAULT TRUE, session_version INTEGER NOT NULL DEFAULT 1,
          alerts TEXT[] NOT NULL DEFAULT '{}', alert_campus TEXT, last_login_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
      )
      .then(() => undefined)
      .catch((e) => {
        g.staffReady = undefined;
        throw e;
      });
  }
  return g.staffReady;
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString("hex")}$${(await scrypt(password, salt, 64)).toString("hex")}`;
}
async function checkPassword(password: string, stored: string) {
  const [kind, salt, hash] = stored.split("$");
  if (kind !== "scrypt" || !salt || !hash) return false;
  const want = Buffer.from(hash, "hex");
  const got = await scrypt(password, Buffer.from(salt, "hex"), want.length);
  return timingSafeEqual(want, got);
}
// Checked when the email is unknown, so a wrong email takes as long as a wrong password.
const DUMMY = "scrypt$00000000000000000000000000000000$" + "0".repeat(128);

export const normEmail = (e: string) => e.trim().toLowerCase();

export async function listStaff(): Promise<Staff[]> {
  await ready();
  return (await pool().query<Staff>(`SELECT ${COLS} FROM staff ORDER BY active DESC, name, id`)).rows;
}
export async function getStaff(id: number): Promise<Staff | null> {
  await ready();
  return (await pool().query<Staff>(`SELECT ${COLS} FROM staff WHERE id = $1`, [id])).rows[0] ?? null;
}
/** The account for this email and password, or null. Inactive accounts cannot sign in. */
export async function verifyLogin(email: string, password: string): Promise<Staff | null> {
  await ready();
  const row = (await pool().query<Staff & { password_hash: string }>(`SELECT ${COLS}, password_hash FROM staff WHERE email = $1`, [normEmail(email)])).rows[0];
  const ok = await checkPassword(password, row?.password_hash ?? DUMMY);
  if (!row || !ok || !row.active) return null;
  await pool().query("UPDATE staff SET last_login_at = NOW() WHERE id = $1", [row.id]);
  const { password_hash: _h, ...staff } = row;
  return staff;
}
export async function passwordIsCorrect(id: number, password: string) {
  await ready();
  const row = (await pool().query<{ password_hash: string }>("SELECT password_hash FROM staff WHERE id = $1", [id])).rows[0];
  return row ? checkPassword(password, row.password_hash) : false;
}

/** Returns false when the email is already used. New accounts must choose their own password at first sign-in. */
export async function createStaff(s: { name: string; email: string; role: Role; password: string }) {
  await ready();
  const r = await pool().query("INSERT INTO staff (name, email, role, password_hash, alerts) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (email) DO NOTHING", [s.name, normEmail(s.email), s.role, await hashPassword(s.password), s.role === "editor" ? [] : [...ALERT_KINDS]]);
  return r.rowCount === 1;
}
/** Changing the role or switching the account off signs that person out everywhere. */
export async function updateStaff(id: number, s: { name: string; role: Role; active: boolean }) {
  await ready();
  await pool().query("UPDATE staff SET name=$2, session_version = session_version + (CASE WHEN role <> $3 OR active <> $4 THEN 1 ELSE 0 END), role=$3, active=$4 WHERE id=$1", [id, s.name, s.role, s.active]);
}
/** `byOwner`: a reset by an owner makes the person choose a new password at next sign-in. Either way, old sessions end. Returns the new session version. */
export async function setPassword(id: number, password: string, byOwner: boolean) {
  await ready();
  const r = await pool().query<{ session_version: number }>("UPDATE staff SET password_hash=$2, must_change=$3, session_version = session_version + 1 WHERE id=$1 RETURNING session_version", [id, await hashPassword(password), byOwner]);
  return r.rows[0]?.session_version ?? 0;
}
export async function setAlerts(id: number, alerts: AlertKind[], campus: string | null) {
  await ready();
  await pool().query("UPDATE staff SET alerts=$2, alert_campus=$3 WHERE id=$1", [id, alerts, campus]);
}
export async function deleteStaff(id: number) {
  await ready();
  await pool().query("DELETE FROM staff WHERE id = $1", [id]);
}
export async function countActiveOwners() {
  await ready();
  return Number((await pool().query<{ n: string }>("SELECT count(*) AS n FROM staff WHERE active AND role = 'owner'")).rows[0].n);
}
/** Ends every session of this account (they must sign in again everywhere). */
export async function bumpSessions(id: number) {
  await ready();
  await pool().query("UPDATE staff SET session_version = session_version + 1 WHERE id = $1", [id]);
}
