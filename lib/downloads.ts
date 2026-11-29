import "server-only";
import { dbConfigured, pool } from "./db";
import { downloads as builtin } from "./site";
import { sizeLabel, type DocCategory, type PublicDoc } from "./downloadsShared";

/** `file` is a stored upload name (served through /dl/<id>) or a built-in path starting with /docs/. */
export type Doc = { id: number; title: string; description: string; category: DocCategory; file: string; ext: string; size: number; published: boolean; position: number; count: number };

const g = globalThis as unknown as { docsReady?: Promise<void> };
async function ready() {
  if (!g.docsReady) {
    g.docsReady = pool()
      .query(
        `CREATE TABLE IF NOT EXISTS documents (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          category TEXT NOT NULL DEFAULT 'other',
          file TEXT NOT NULL,
          ext TEXT NOT NULL,
          size INTEGER NOT NULL DEFAULT 0,
          published BOOLEAN NOT NULL DEFAULT TRUE,
          position INTEGER NOT NULL DEFAULT 0,
          count INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`,
      )
      .then(() => undefined)
      .catch((e) => {
        g.docsReady = undefined;
        throw e;
      });
  }
  return g.docsReady;
}

export async function listDocs(): Promise<Doc[]> {
  await ready();
  return (await pool().query<Doc>("SELECT * FROM documents ORDER BY position, id")).rows;
}

export async function getDoc(id: number): Promise<Doc | null> {
  await ready();
  return (await pool().query<Doc>("SELECT * FROM documents WHERE id = $1", [id])).rows[0] ?? null;
}

export async function addDoc(d: Pick<Doc, "title" | "description" | "category" | "file" | "ext" | "size" | "published">) {
  await ready();
  await pool().query(
    "INSERT INTO documents (title, description, category, file, ext, size, published, position) VALUES ($1,$2,$3,$4,$5,$6,$7, COALESCE((SELECT MAX(position) + 1 FROM documents), 0))",
    [d.title, d.description, d.category, d.file, d.ext, d.size, d.published],
  );
}

export async function updateDoc(id: number, d: Pick<Doc, "title" | "description" | "category" | "published">) {
  await ready();
  await pool().query("UPDATE documents SET title=$2, description=$3, category=$4, published=$5 WHERE id=$1", [id, d.title, d.description, d.category, d.published]);
}

export async function deleteDoc(id: number): Promise<Doc | null> {
  await ready();
  return (await pool().query<Doc>("DELETE FROM documents WHERE id = $1 RETURNING *", [id])).rows[0] ?? null;
}

export async function countDownload(id: number) {
  await pool().query("UPDATE documents SET count = count + 1 WHERE id = $1", [id]).catch(() => undefined);
}

export async function moveDoc(id: number, direction: -1 | 1) {
  const list = await listDocs();
  const i = list.findIndex((x) => x.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    for (let k = 0; k < list.length; k++) await client.query("UPDATE documents SET position = $2 WHERE id = $1", [list[k].id, k]);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

/** The four PDFs that ship with the website. */
export const BUILTIN_DOCS = [
  { id: "handbook", title: "Parents' Handbook 2025–26", category: "parents" as DocCategory },
  { id: "preprimary", title: "Pre-primary assessment syllabus", category: "admissions" as DocCategory },
  { id: "primary", title: "Primary diagnostic assessment outline", category: "admissions" as DocCategory },
  { id: "middle", title: "Middle School admission assessment outline", category: "admissions" as DocCategory },
].map((b) => {
  const f = builtin.find((x) => x.id === b.id)!;
  return { ...b, file: f.file, size: f.size };
});

/** For public pages: never throws. Shows the built-in PDFs (with localized names) while nothing has been added. */
export async function publicDocs(names: Record<string, string>): Promise<PublicDoc[]> {
  if (dbConfigured()) {
    try {
      const all = await listDocs();
      if (all.length > 0) {
        return all.filter((d) => d.published).map((d) => ({ key: `d${d.id}`, title: d.title, description: d.description, category: d.category, ext: d.ext, size: sizeLabel(d.size), href: `/dl/${d.id}` }));
      }
    } catch (e) {
      console.error("downloads: database error", e);
    }
  }
  return BUILTIN_DOCS.map((b) => ({ key: b.id, title: names[b.id] ?? b.title, description: "", category: b.category, ext: "pdf", size: b.size, href: b.file }));
}
