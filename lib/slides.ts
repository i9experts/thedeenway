import "server-only";
import { dbConfigured, pool } from "./db";
import { img } from "./site";
import { todayKarachi } from "./newsShared";
import { lifeImg } from "./lifeShared";
import { SPD_UNTIL, type HeroSlide } from "./settingsShared";

export type Slide = { id: number; eyebrow: string; title: string; body: string; cta: string; href: string; photo: string; published: boolean; until: string | null; position: number };
type Builtin = { image: string; eyebrow: string; title: string; text: string; cta: string; href: string };

const COLS = "id, eyebrow, title, body, cta, href, photo, published, to_char(show_until, 'YYYY-MM-DD') AS until, position";
const g = globalThis as unknown as { slidesReady?: Promise<void> };
async function ready() {
  if (!g.slidesReady) {
    g.slidesReady = pool()
      .query(
        `CREATE TABLE IF NOT EXISTS hero_slides (
          id SERIAL PRIMARY KEY, eyebrow TEXT NOT NULL DEFAULT '', title TEXT NOT NULL, body TEXT NOT NULL DEFAULT '', cta TEXT NOT NULL DEFAULT '', href TEXT NOT NULL DEFAULT '/',
          photo TEXT NOT NULL, published BOOLEAN NOT NULL DEFAULT TRUE, show_until DATE, position INTEGER NOT NULL DEFAULT 0, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
      )
      .then(() => undefined)
      .catch((e) => {
        g.slidesReady = undefined;
        throw e;
      });
  }
  return g.slidesReady;
}

export async function listSlides(): Promise<Slide[]> {
  await ready();
  return (await pool().query<Slide>(`SELECT ${COLS} FROM hero_slides ORDER BY position, id`)).rows;
}
export async function getSlide(id: number): Promise<Slide | null> {
  await ready();
  return (await pool().query<Slide>(`SELECT ${COLS} FROM hero_slides WHERE id = $1`, [id])).rows[0] ?? null;
}
type Input = Pick<Slide, "eyebrow" | "title" | "body" | "cta" | "href" | "published" | "until">;
export async function createSlide(a: Input & { photo: string }) {
  await ready();
  await pool().query("INSERT INTO hero_slides (eyebrow, title, body, cta, href, photo, published, show_until, position) VALUES ($1,$2,$3,$4,$5,$6,$7,$8, COALESCE((SELECT MAX(position) + 1 FROM hero_slides), 0))", [a.eyebrow, a.title, a.body, a.cta, a.href, a.photo, a.published, a.until]);
}
/** Leaves the photo unchanged when `photo` is undefined. */
export async function updateSlide(id: number, a: Input & { photo?: string }) {
  await ready();
  await pool().query("UPDATE hero_slides SET eyebrow=$2, title=$3, body=$4, cta=$5, href=$6, photo=COALESCE($7, photo), published=$8, show_until=$9 WHERE id=$1", [id, a.eyebrow, a.title, a.body, a.cta, a.href, a.photo ?? null, a.published, a.until]);
}
export async function deleteSlide(id: number): Promise<{ photo: string } | null> {
  await ready();
  return (await pool().query<{ photo: string }>("DELETE FROM hero_slides WHERE id = $1 RETURNING photo", [id])).rows[0] ?? null;
}
export async function moveSlide(id: number, direction: -1 | 1) {
  const list = await listSlides();
  const i = list.findIndex((x) => x.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    for (let k = 0; k < list.length; k++) await client.query("UPDATE hero_slides SET position = $2 WHERE id = $1", [list[k].id, k]);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

/** A slide is live when it is switched on and its "show until" date has not passed. */
export const slideLive = (s: Slide, today = todayKarachi()) => s.published && (!s.until || s.until >= today);

/**
 * Slides for the home page: never throws and never returns an empty list.
 * Staff slides when at least one is live; otherwise the slides built into the website.
 */
export async function publicSlides(builtin: readonly Builtin[]): Promise<HeroSlide[]> {
  const today = todayKarachi();
  if (dbConfigured()) {
    try {
      const live = (await listSlides()).filter((s) => slideLive(s, today));
      if (live.length > 0) return live.map((s) => ({ src: lifeImg(s.photo)?.src ?? img("assembly"), eyebrow: s.eyebrow, title: s.title, text: s.body, cta: s.cta, href: s.href }));
    } catch (e) {
      console.error("hero slides: database error", e);
    }
  }
  // The Students Performance Day slide retires itself after the event.
  return builtin.filter((b) => !b.href.startsWith("/spd-2026") || today <= SPD_UNTIL).map((b) => ({ src: img(b.image), eyebrow: b.eyebrow, title: b.title, text: b.text, cta: b.cta, href: b.href }));
}
