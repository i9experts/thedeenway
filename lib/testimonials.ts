import "server-only";
import { pool } from "./db";

export type Testimonial = { id: number; quote: string; name: string; relation: string; campus: string | null; published: boolean; position: number };

const g = globalThis as unknown as { testimonialsReady?: Promise<void> };
async function ready() {
  if (!g.testimonialsReady) {
    g.testimonialsReady = pool()
      .query(
        `CREATE TABLE IF NOT EXISTS testimonials (
          id SERIAL PRIMARY KEY,
          quote TEXT NOT NULL,
          name TEXT NOT NULL,
          relation TEXT NOT NULL DEFAULT '',
          campus TEXT,
          published BOOLEAN NOT NULL DEFAULT TRUE,
          position INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`,
      )
      .then(() => undefined)
      .catch((e) => {
        g.testimonialsReady = undefined;
        throw e;
      });
  }
  return g.testimonialsReady;
}

export async function listTestimonials(onlyPublished = false): Promise<Testimonial[]> {
  await ready();
  const { rows } = await pool().query<Testimonial>(`SELECT * FROM testimonials ${onlyPublished ? "WHERE published" : ""} ORDER BY position, id`);
  return rows;
}

type Input = Pick<Testimonial, "quote" | "name" | "relation" | "campus" | "published">;

export async function createTestimonial(t: Input) {
  await ready();
  await pool().query(
    "INSERT INTO testimonials (quote, name, relation, campus, published, position) VALUES ($1,$2,$3,$4,$5, COALESCE((SELECT MAX(position) + 1 FROM testimonials), 0))",
    [t.quote, t.name, t.relation, t.campus, t.published],
  );
}

export async function updateTestimonial(id: number, t: Input) {
  await ready();
  await pool().query("UPDATE testimonials SET quote=$2, name=$3, relation=$4, campus=$5, published=$6 WHERE id=$1", [id, t.quote, t.name, t.relation, t.campus, t.published]);
}

export async function deleteTestimonial(id: number) {
  await ready();
  await pool().query("DELETE FROM testimonials WHERE id = $1", [id]);
}

export async function moveTestimonial(id: number, direction: -1 | 1) {
  const list = await listTestimonials();
  const i = list.findIndex((x) => x.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    for (let k = 0; k < list.length; k++) await client.query("UPDATE testimonials SET position = $2 WHERE id = $1", [list[k].id, k]);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}
