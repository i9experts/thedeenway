import "server-only";
import { dbConfigured, pool } from "./db";
import { BUILTIN_GALLERY, type GalleryItem } from "./galleryShared";

export type Photo = { id: number; src: string; thumb: string; album: string; caption: string; w: number; h: number; show_on_home: boolean; position: number };

const g = globalThis as unknown as { galleryReady?: Promise<void> };
async function ready() {
  if (!g.galleryReady) {
    g.galleryReady = pool()
      .query(
        `CREATE TABLE IF NOT EXISTS gallery_photos (
          id SERIAL PRIMARY KEY,
          src TEXT NOT NULL,
          thumb TEXT NOT NULL,
          album TEXT NOT NULL DEFAULT '',
          caption TEXT NOT NULL DEFAULT '',
          w INTEGER NOT NULL DEFAULT 4,
          h INTEGER NOT NULL DEFAULT 3,
          show_on_home BOOLEAN NOT NULL DEFAULT TRUE,
          position INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`,
      )
      .then(() => undefined)
      .catch((e) => {
        g.galleryReady = undefined;
        throw e;
      });
  }
  return g.galleryReady;
}

export async function listPhotos(): Promise<Photo[]> {
  await ready();
  return (await pool().query<Photo>("SELECT * FROM gallery_photos ORDER BY position, id")).rows;
}

/** New photos go to the front. */
export async function addPhoto(p: Pick<Photo, "src" | "thumb" | "album" | "caption" | "w" | "h" | "show_on_home">) {
  await ready();
  await pool().query(
    "INSERT INTO gallery_photos (src, thumb, album, caption, w, h, show_on_home, position) VALUES ($1,$2,$3,$4,$5,$6,$7, COALESCE((SELECT MIN(position) - 1 FROM gallery_photos), 0))",
    [p.src, p.thumb, p.album, p.caption, p.w, p.h, p.show_on_home],
  );
}

export async function updatePhoto(id: number, p: Pick<Photo, "album" | "caption" | "show_on_home">) {
  await ready();
  await pool().query("UPDATE gallery_photos SET album=$2, caption=$3, show_on_home=$4 WHERE id=$1", [id, p.album, p.caption, p.show_on_home]);
}

export async function deletePhoto(id: number): Promise<Photo | null> {
  await ready();
  return (await pool().query<Photo>("DELETE FROM gallery_photos WHERE id = $1 RETURNING *", [id])).rows[0] ?? null;
}

export async function movePhoto(id: number, direction: -1 | 1) {
  const list = await listPhotos();
  const i = list.findIndex((x) => x.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    for (let k = 0; k < list.length; k++) await client.query("UPDATE gallery_photos SET position = $2 WHERE id = $1", [list[k].id, k]);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

/** For public pages: never throws. Falls back to the built-in school photos while the gallery is empty. */
export async function publicGallery(homeOnly = false): Promise<GalleryItem[]> {
  if (dbConfigured()) {
    try {
      const all = await listPhotos();
      if (all.length > 0) {
        const pick = homeOnly ? all.filter((p) => p.show_on_home) : all;
        return (homeOnly && pick.length === 0 ? all : pick).map(({ id, src, thumb, album, caption, w, h }) => ({ id, src, thumb, album, caption, w, h }));
      }
    } catch (e) {
      console.error("gallery: database error", e);
    }
  }
  return BUILTIN_GALLERY;
}
