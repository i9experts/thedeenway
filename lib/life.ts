import "server-only";
import { dbConfigured, pool } from "./db";
import { builtinLife, type LifeCat, type PublicLife } from "./lifeShared";

export type LifeItem = { id: number; title: string; body: string; category: LifeCat; photo: string; published: boolean; show_on_home: boolean; position: number };

const g = globalThis as unknown as { lifeReady?: Promise<void> };
async function ready() {
  if (!g.lifeReady) {
    g.lifeReady = pool()
      .query(
        `CREATE TABLE IF NOT EXISTS life_items (
          id SERIAL PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL DEFAULT '', category TEXT NOT NULL DEFAULT 'clubs', photo TEXT NOT NULL DEFAULT '',
          published BOOLEAN NOT NULL DEFAULT TRUE, show_on_home BOOLEAN NOT NULL DEFAULT FALSE, position INTEGER NOT NULL DEFAULT 0, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
      )
      .then(() => undefined)
      .catch((e) => {
        g.lifeReady = undefined;
        throw e;
      });
  }
  return g.lifeReady;
}

export async function listLife(): Promise<LifeItem[]> {
  await ready();
  return (await pool().query<LifeItem>("SELECT * FROM life_items ORDER BY position, id")).rows;
}
export async function getLife(id: number): Promise<LifeItem | null> {
  await ready();
  return (await pool().query<LifeItem>("SELECT * FROM life_items WHERE id = $1", [id])).rows[0] ?? null;
}
type Input = Pick<LifeItem, "title" | "body" | "category" | "published" | "show_on_home">;
export async function createLife(a: Input & { photo: string }) {
  await ready();
  await pool().query("INSERT INTO life_items (title, body, category, photo, published, show_on_home, position) VALUES ($1,$2,$3,$4,$5,$6, COALESCE((SELECT MAX(position) + 1 FROM life_items), 0))", [a.title, a.body, a.category, a.photo, a.published, a.show_on_home]);
}
/** Leaves the photo unchanged when `photo` is undefined. */
export async function updateLife(id: number, a: Input & { photo?: string }) {
  await ready();
  await pool().query("UPDATE life_items SET title=$2, body=$3, category=$4, photo=COALESCE($5, photo), published=$6, show_on_home=$7 WHERE id=$1", [id, a.title, a.body, a.category, a.photo ?? null, a.published, a.show_on_home]);
}
export async function deleteLife(id: number): Promise<{ photo: string } | null> {
  await ready();
  return (await pool().query<{ photo: string }>("DELETE FROM life_items WHERE id = $1 RETURNING photo", [id])).rows[0] ?? null;
}
export async function moveLife(id: number, direction: -1 | 1) {
  const list = await listLife();
  const i = list.findIndex((x) => x.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    for (let k = 0; k < list.length; k++) await client.query("UPDATE life_items SET position = $2 WHERE id = $1", [list[k].id, k]);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

/**
 * For public pages: never throws. While staff have added nothing, shows the four activities
 * that ship with the website (in the visitor's language).
 */
export async function publicLife(builtin: { title: string; text: string; image: string }[], homeOnly = false): Promise<PublicLife[]> {
  if (dbConfigured()) {
    try {
      const all = await listLife();
      if (all.length > 0) return all.filter((x) => x.published && (!homeOnly || x.show_on_home)).map((x) => ({ key: `l${x.id}`, title: x.title, text: x.body, category: x.category, photo: x.photo }));
    } catch (e) {
      console.error("student life: database error", e);
    }
  }
  return builtinLife(builtin);
}
