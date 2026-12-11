import "server-only";
import { dbConfigured, pool } from "./db";
import { todayKarachi } from "./newsShared";
import { builtinGuides } from "@/content/guides";
import type { Guide, PublicGuide } from "./guidesShared";

const g = globalThis as unknown as { guidesReady?: Promise<void> };
async function ready() {
  if (!g.guidesReady) {
    g.guidesReady = (async () => {
      const db = pool();
      await db.query(
        `CREATE TABLE IF NOT EXISTS guides (
          id SERIAL PRIMARY KEY,
          slug TEXT NOT NULL UNIQUE,
          title TEXT NOT NULL,
          summary TEXT NOT NULL DEFAULT '',
          body TEXT NOT NULL DEFAULT '',
          image TEXT NOT NULL DEFAULT '',
          date TEXT NOT NULL,
          published BOOLEAN NOT NULL DEFAULT TRUE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`,
      );
      await db.query("CREATE TABLE IF NOT EXISTS guides_meta (key TEXT PRIMARY KEY)");
      // The built-in guides are copied in once only, so a guide staff delete stays deleted.
      const first = await db.query("INSERT INTO guides_meta (key) VALUES ('seeded') ON CONFLICT DO NOTHING RETURNING key");
      if (first.rowCount) {
        for (const b of builtinGuides) await db.query("INSERT INTO guides (slug,title,summary,body,image,date) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (slug) DO NOTHING", [b.slug, b.title, b.summary, b.body, b.image, b.date]);
      }
    })().catch((e) => {
      g.guidesReady = undefined;
      throw e;
    });
  }
  return g.guidesReady;
}

export async function listGuides(): Promise<Guide[]> {
  await ready();
  return (await pool().query<Guide>("SELECT * FROM guides ORDER BY date DESC, id DESC")).rows;
}
export type GuideInput = Pick<Guide, "slug" | "title" | "summary" | "body" | "image" | "date" | "published">;
/** Returns false when another guide already uses the web address. */
export async function saveGuide(id: number | null, x: GuideInput): Promise<boolean> {
  await ready();
  const clash = await pool().query("SELECT 1 FROM guides WHERE slug = $1 AND id <> $2", [x.slug, id ?? 0]);
  if (clash.rowCount) return false;
  const v = [x.slug, x.title, x.summary, x.body, x.image, x.date, x.published];
  if (id) await pool().query("UPDATE guides SET slug=$1,title=$2,summary=$3,body=$4,image=$5,date=$6,published=$7 WHERE id=$8", [...v, id]);
  else await pool().query("INSERT INTO guides (slug,title,summary,body,image,date,published) VALUES ($1,$2,$3,$4,$5,$6,$7)", v);
  return true;
}
export async function deleteGuide(id: number) {
  await ready();
  await pool().query("DELETE FROM guides WHERE id = $1", [id]);
}

/** For public pages: never throws. Guides marked to show whose date has arrived, newest first. */
export async function publicGuides(): Promise<PublicGuide[]> {
  const today = todayKarachi();
  if (!dbConfigured()) return builtinGuides.filter((b) => b.date <= today).sort((a, b) => b.date.localeCompare(a.date));
  try {
    return (await listGuides()).filter((x) => x.published && x.date <= today);
  } catch (e) {
    console.error("guides: database error", e);
    return [];
  }
}
export async function publicGuide(slug: string): Promise<PublicGuide | null> {
  return (await publicGuides()).find((x) => x.slug === slug) ?? null;
}
