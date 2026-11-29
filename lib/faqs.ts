import "server-only";
import { dbConfigured, pool } from "./db";
import type { FaqCat, PublicFaq } from "./faqShared";

export type Faq = { id: number; question: string; answer: string; category: FaqCat; published: boolean; show_on_home: boolean; position: number };

const g = globalThis as unknown as { faqsReady?: Promise<void> };
async function ready() {
  if (!g.faqsReady) {
    g.faqsReady = pool()
      .query(
        `CREATE TABLE IF NOT EXISTS faqs (
          id SERIAL PRIMARY KEY, question TEXT NOT NULL, answer TEXT NOT NULL, category TEXT NOT NULL DEFAULT 'general',
          published BOOLEAN NOT NULL DEFAULT TRUE, show_on_home BOOLEAN NOT NULL DEFAULT FALSE, position INTEGER NOT NULL DEFAULT 0, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
      )
      .then(() => undefined)
      .catch((e) => {
        g.faqsReady = undefined;
        throw e;
      });
  }
  return g.faqsReady;
}

export async function listFaqs(): Promise<Faq[]> {
  await ready();
  return (await pool().query<Faq>("SELECT * FROM faqs ORDER BY position, id")).rows;
}
type Input = Pick<Faq, "question" | "answer" | "category" | "published" | "show_on_home">;
export async function createFaq(f: Input) {
  await ready();
  await pool().query("INSERT INTO faqs (question, answer, category, published, show_on_home, position) VALUES ($1,$2,$3,$4,$5, COALESCE((SELECT MAX(position) + 1 FROM faqs), 0))", [f.question, f.answer, f.category, f.published, f.show_on_home]);
}
export async function updateFaq(id: number, f: Input) {
  await ready();
  await pool().query("UPDATE faqs SET question=$2, answer=$3, category=$4, published=$5, show_on_home=$6 WHERE id=$1", [id, f.question, f.answer, f.category, f.published, f.show_on_home]);
}
export async function deleteFaq(id: number) {
  await ready();
  await pool().query("DELETE FROM faqs WHERE id = $1", [id]);
}
export async function moveFaq(id: number, direction: -1 | 1) {
  const list = await listFaqs();
  const i = list.findIndex((x) => x.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    for (let k = 0; k < list.length; k++) await client.query("UPDATE faqs SET position = $2 WHERE id = $1", [list[k].id, k]);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

/**
 * For public pages: never throws. While staff have added nothing, shows the admissions questions
 * that ship with the website (in the visitor's language).
 */
export async function publicFaqs(builtin: { q: string; a: string }[], homeOnly = false): Promise<PublicFaq[]> {
  if (dbConfigured()) {
    try {
      const all = await listFaqs();
      if (all.length > 0) {
        const pub = all.filter((f) => f.published);
        const pick = homeOnly ? pub.filter((f) => f.show_on_home) : pub;
        return pick.map((f) => ({ key: `f${f.id}`, q: f.question, a: f.answer, category: f.category }));
      }
    } catch (e) {
      console.error("faqs: database error", e);
    }
  }
  return builtin.map((b, i) => ({ key: `b${i}`, q: b.q, a: b.a, category: "admissions" as FaqCat }));
}
