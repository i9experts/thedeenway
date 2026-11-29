import "server-only";
import { dbConfigured, pool } from "./db";
import type { AchCat, PublicAchievement } from "./achievementsShared";

export type Achievement = { id: number; title: string; detail: string; category: AchCat; day: string; who: string; campus: string | null; photo: string; published: boolean; featured: boolean };

const COLS = "id, title, detail, category, to_char(achieved_on, 'YYYY-MM-DD') AS day, who, campus, photo, published, featured";
const g = globalThis as unknown as { achievementsReady?: Promise<void> };
async function ready() {
  if (!g.achievementsReady) {
    g.achievementsReady = pool()
      .query(
        `CREATE TABLE IF NOT EXISTS achievements (
          id SERIAL PRIMARY KEY, title TEXT NOT NULL, detail TEXT NOT NULL DEFAULT '', category TEXT NOT NULL DEFAULT 'school', achieved_on DATE NOT NULL,
          who TEXT NOT NULL DEFAULT '', campus TEXT, photo TEXT NOT NULL DEFAULT '', published BOOLEAN NOT NULL DEFAULT TRUE, featured BOOLEAN NOT NULL DEFAULT FALSE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
      )
      .then(() => undefined)
      .catch((e) => {
        g.achievementsReady = undefined;
        throw e;
      });
  }
  return g.achievementsReady;
}

/** Newest first. */
export async function listAchievements(): Promise<Achievement[]> {
  await ready();
  return (await pool().query<Achievement>(`SELECT ${COLS} FROM achievements ORDER BY achieved_on DESC, id DESC`)).rows;
}
export async function getAchievement(id: number): Promise<Achievement | null> {
  await ready();
  return (await pool().query<Achievement>(`SELECT ${COLS} FROM achievements WHERE id = $1`, [id])).rows[0] ?? null;
}
type Input = Omit<Achievement, "id" | "photo">;
export async function createAchievement(a: Input & { photo: string }) {
  await ready();
  await pool().query("INSERT INTO achievements (title, detail, category, achieved_on, who, campus, photo, published, featured) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)", [a.title, a.detail, a.category, a.day, a.who, a.campus, a.photo, a.published, a.featured]);
}
/** Leaves the photo unchanged when `photo` is undefined. */
export async function updateAchievement(id: number, a: Input & { photo?: string }) {
  await ready();
  await pool().query("UPDATE achievements SET title=$2, detail=$3, category=$4, achieved_on=$5, who=$6, campus=$7, photo=COALESCE($8, photo), published=$9, featured=$10 WHERE id=$1", [id, a.title, a.detail, a.category, a.day, a.who, a.campus, a.photo ?? null, a.published, a.featured]);
}
export async function deleteAchievement(id: number): Promise<{ photo: string } | null> {
  await ready();
  return (await pool().query<{ photo: string }>("DELETE FROM achievements WHERE id = $1 RETURNING photo", [id])).rows[0] ?? null;
}

/** For public pages: never throws; published entries only. */
export async function publicAchievements(featuredOnly = false): Promise<PublicAchievement[]> {
  if (!dbConfigured()) return [];
  try {
    return (await listAchievements()).filter((a) => a.published && (!featuredOnly || a.featured)).map(({ published: _p, featured: _f, ...rest }) => rest);
  } catch (e) {
    console.error("achievements: database error", e);
    return [];
  }
}
