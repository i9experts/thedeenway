import "server-only";
import { dbConfigured, pool } from "./db";
import type { AlumStatus, PublicAlum } from "./alumniShared";

export type Alum = {
  id: number; name: string; grad_year: number | null; campus: string | null; now_text: string; story: string; photo: string;
  phone: string; email: string; source: "staff" | "self"; consent: boolean; status: AlumStatus; featured: boolean; position: number; created_at: Date;
};

const g = globalThis as unknown as { alumniReady?: Promise<void> };
async function ready() {
  if (!g.alumniReady) {
    g.alumniReady = pool()
      .query(
        `CREATE TABLE IF NOT EXISTS alumni (
          id SERIAL PRIMARY KEY, name TEXT NOT NULL, grad_year INTEGER, campus TEXT, now_text TEXT NOT NULL DEFAULT '', story TEXT NOT NULL DEFAULT '', photo TEXT NOT NULL DEFAULT '',
          phone TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', source TEXT NOT NULL DEFAULT 'staff', consent BOOLEAN NOT NULL DEFAULT TRUE,
          status TEXT NOT NULL DEFAULT 'pending', featured BOOLEAN NOT NULL DEFAULT FALSE, position INTEGER NOT NULL DEFAULT 0, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
      )
      .then(() => undefined)
      .catch((e) => {
        g.alumniReady = undefined;
        throw e;
      });
  }
  return g.alumniReady;
}

export async function listAlumni(status?: string): Promise<Alum[]> {
  await ready();
  return status
    ? (await pool().query<Alum>("SELECT * FROM alumni WHERE status = $1 ORDER BY position, id", [status])).rows
    : (await pool().query<Alum>("SELECT * FROM alumni ORDER BY position, id")).rows;
}
export async function getAlum(id: number): Promise<Alum | null> {
  await ready();
  return (await pool().query<Alum>("SELECT * FROM alumni WHERE id = $1", [id])).rows[0] ?? null;
}

type Input = Pick<Alum, "name" | "grad_year" | "campus" | "now_text" | "story" | "phone" | "email">;
const NEXT = "COALESCE((SELECT MAX(position) + 1 FROM alumni), 0)";

/** A former student registering through the website. Always waits for review. */
export async function registerAlum(a: Input & { consent: boolean }) {
  await ready();
  await pool().query(`INSERT INTO alumni (name, grad_year, campus, now_text, story, phone, email, source, consent, status, position) VALUES ($1,$2,$3,$4,$5,$6,$7,'self',$8,'pending', ${NEXT})`, [a.name, a.grad_year, a.campus, a.now_text, a.story, a.phone, a.email, a.consent]);
}
export async function createAlum(a: Input & { photo: string; status: AlumStatus; featured: boolean }) {
  await ready();
  await pool().query(`INSERT INTO alumni (name, grad_year, campus, now_text, story, phone, email, photo, status, featured, source, consent, position) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'staff',TRUE, ${NEXT})`, [a.name, a.grad_year, a.campus, a.now_text, a.story, a.phone, a.email, a.photo, a.status, a.featured]);
}
/** Leaves the photo unchanged when `photo` is undefined. */
export async function updateAlum(id: number, a: Input & { photo?: string; status: AlumStatus; featured: boolean }) {
  await ready();
  await pool().query("UPDATE alumni SET name=$2, grad_year=$3, campus=$4, now_text=$5, story=$6, phone=$7, email=$8, photo=COALESCE($9, photo), status=$10, featured=$11 WHERE id=$1", [id, a.name, a.grad_year, a.campus, a.now_text, a.story, a.phone, a.email, a.photo ?? null, a.status, a.featured]);
}
export async function setAlumStatus(id: number, status: AlumStatus) {
  await ready();
  await pool().query("UPDATE alumni SET status = $2 WHERE id = $1", [id, status]);
}
export async function deleteAlum(id: number): Promise<Alum | null> {
  await ready();
  return (await pool().query<Alum>("DELETE FROM alumni WHERE id = $1 RETURNING *", [id])).rows[0] ?? null;
}
export async function moveAlum(id: number, direction: -1 | 1) {
  const list = await listAlumni();
  const i = list.findIndex((x) => x.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    for (let k = 0; k < list.length; k++) await client.query("UPDATE alumni SET position = $2 WHERE id = $1", [list[k].id, k]);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

/** For public pages: never throws; only published profiles, without contact details. */
export async function publicAlumni(featuredOnly = false): Promise<PublicAlum[]> {
  if (!dbConfigured()) return [];
  try {
    const all = await listAlumni("published");
    return (featuredOnly ? all.filter((a) => a.featured) : all).map((a) => ({ id: a.id, name: a.name, year: a.grad_year, campus: a.campus, now: a.now_text, story: a.story, photo: a.photo }));
  } catch (e) {
    console.error("alumni: database error", e);
    return [];
  }
}
