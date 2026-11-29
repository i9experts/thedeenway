import "server-only";
import { pool } from "./db";
import { getSettings } from "./settings";
import { DEFAULT_VISITS, type VisitSetting, type VisitStatus } from "./visitsShared";

export type Visit = { id: number; name: string; phone: string; email: string; campus: string; day: string; slot: string; grade: string; message: string; status: VisitStatus; note: string; locale: string; created_at: Date };

const COLS = "id, name, phone, email, campus, to_char(visit_on, 'YYYY-MM-DD') AS day, slot, grade, message, status, note, locale, created_at";
const g = globalThis as unknown as { visitsReady?: Promise<void> };
async function ready() {
  if (!g.visitsReady) {
    g.visitsReady = pool()
      .query(
        `CREATE TABLE IF NOT EXISTS visits (
          id SERIAL PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', campus TEXT NOT NULL, visit_on DATE NOT NULL, slot TEXT NOT NULL DEFAULT '',
          grade TEXT NOT NULL DEFAULT '', message TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'new', note TEXT NOT NULL DEFAULT '', locale TEXT NOT NULL DEFAULT 'en', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
      )
      .then(() => undefined)
      .catch((e) => {
        g.visitsReady = undefined;
        throw e;
      });
  }
  return g.visitsReady;
}

/** How visits are offered right now: the saved settings, or the starting values. Never throws. */
export async function liveVisits(): Promise<VisitSetting> {
  return { ...DEFAULT_VISITS, ...((await getSettings()).visits ?? {}) };
}

/** Saves a request. A repeat of the same phone, campus and day is not stored twice (returns false). */
export async function addVisit(v: Pick<Visit, "name" | "phone" | "email" | "campus" | "day" | "slot" | "grade" | "message" | "locale">) {
  await ready();
  const dup = await pool().query("SELECT 1 FROM visits WHERE right(regexp_replace(phone, '\\D', '', 'g'), 10) = right(regexp_replace($1, '\\D', '', 'g'), 10) AND campus = $2 AND visit_on = $3 AND status IN ('new','confirmed') LIMIT 1", [v.phone, v.campus, v.day]);
  if (dup.rowCount) return false;
  await pool().query("INSERT INTO visits (name, phone, email, campus, visit_on, slot, grade, message, locale) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)", [v.name, v.phone, v.email, v.campus, v.day, v.slot, v.grade, v.message, v.locale]);
  return true;
}

/** Upcoming visits first (soonest at the top), then past ones (most recent first). */
export async function listVisits(f: { status?: string; campus?: string }, today: string): Promise<Visit[]> {
  await ready();
  const where: string[] = [];
  const args: string[] = [today];
  if (f.status) where.push(`status = $${args.push(f.status)}`);
  if (f.campus) where.push(`campus = $${args.push(f.campus)}`);
  return (await pool().query<Visit>(`SELECT ${COLS} FROM visits ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY (visit_on < $1), CASE WHEN visit_on >= $1 THEN visit_on END ASC, visit_on DESC, id DESC LIMIT 500`, args)).rows;
}
export async function countNewVisits(): Promise<number> {
  await ready();
  return Number((await pool().query<{ n: string }>("SELECT count(*) AS n FROM visits WHERE status = 'new'")).rows[0].n);
}
export async function updateVisit(id: number, v: { status: VisitStatus; day: string; slot: string; note: string }) {
  await ready();
  await pool().query("UPDATE visits SET status=$2, visit_on=$3, slot=$4, note=$5 WHERE id=$1", [id, v.status, v.day, v.slot, v.note]);
}
export async function deleteVisit(id: number) {
  await ready();
  await pool().query("DELETE FROM visits WHERE id = $1", [id]);
}
