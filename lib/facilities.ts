import "server-only";
import { dbConfigured, pool } from "./db";
import { builtinFacilities, type PublicFacility } from "./facilitiesShared";

export type Facility = { id: number; title: string; body: string; campus: string | null; photo: string; published: boolean; position: number };

const g = globalThis as unknown as { facilitiesReady?: Promise<void> };
async function ready() {
  if (!g.facilitiesReady) {
    g.facilitiesReady = pool()
      .query(
        `CREATE TABLE IF NOT EXISTS facilities (
          id SERIAL PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL DEFAULT '', campus TEXT, photo TEXT NOT NULL DEFAULT '',
          published BOOLEAN NOT NULL DEFAULT TRUE, position INTEGER NOT NULL DEFAULT 0, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
      )
      .then(() => undefined)
      .catch((e) => {
        g.facilitiesReady = undefined;
        throw e;
      });
  }
  return g.facilitiesReady;
}

export async function listFacilities(): Promise<Facility[]> {
  await ready();
  return (await pool().query<Facility>("SELECT * FROM facilities ORDER BY position, id")).rows;
}
export async function getFacility(id: number): Promise<Facility | null> {
  await ready();
  return (await pool().query<Facility>("SELECT * FROM facilities WHERE id = $1", [id])).rows[0] ?? null;
}
type Input = Pick<Facility, "title" | "body" | "campus" | "published">;
export async function createFacility(a: Input & { photo: string }) {
  await ready();
  await pool().query("INSERT INTO facilities (title, body, campus, photo, published, position) VALUES ($1,$2,$3,$4,$5, COALESCE((SELECT MAX(position) + 1 FROM facilities), 0))", [a.title, a.body, a.campus, a.photo, a.published]);
}
/** Leaves the photo unchanged when `photo` is undefined. */
export async function updateFacility(id: number, a: Input & { photo?: string }) {
  await ready();
  await pool().query("UPDATE facilities SET title=$2, body=$3, campus=$4, photo=COALESCE($5, photo), published=$6 WHERE id=$1", [id, a.title, a.body, a.campus, a.photo ?? null, a.published]);
}
export async function deleteFacility(id: number): Promise<{ photo: string } | null> {
  await ready();
  return (await pool().query<{ photo: string }>("DELETE FROM facilities WHERE id = $1 RETURNING photo", [id])).rows[0] ?? null;
}
export async function moveFacility(id: number, direction: -1 | 1) {
  const list = await listFacilities();
  const i = list.findIndex((x) => x.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    for (let k = 0; k < list.length; k++) await client.query("UPDATE facilities SET position = $2 WHERE id = $1", [list[k].id, k]);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

/**
 * For public pages: never throws. While staff have added nothing, shows the four facilities
 * that ship with the website (in the visitor's language).
 */
export async function publicFacilities(builtin: { title: string; text: string; image: string }[]): Promise<PublicFacility[]> {
  if (dbConfigured()) {
    try {
      const all = await listFacilities();
      if (all.length > 0) return all.filter((x) => x.published).map((x) => ({ key: `f${x.id}`, title: x.title, text: x.body, campus: x.campus, photo: x.photo }));
    } catch (e) {
      console.error("facilities: database error", e);
    }
  }
  return builtinFacilities(builtin);
}
