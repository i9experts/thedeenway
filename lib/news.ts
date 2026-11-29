import "server-only";
import { dbConfigured, pool } from "./db";
import { todayKarachi, type PublicPost } from "./newsShared";

export type Post = { id: number; kind: "news" | "event"; title: string; summary: string; body: string; image: string; date: string; time: string; location: string; campus: string | null; link: string; published: boolean; created_at: Date };

const g = globalThis as unknown as { postsReady?: Promise<void> };
async function ready() {
  if (!g.postsReady) {
    g.postsReady = pool()
      .query(
        `CREATE TABLE IF NOT EXISTS posts (
          id SERIAL PRIMARY KEY,
          kind TEXT NOT NULL,
          title TEXT NOT NULL,
          summary TEXT NOT NULL DEFAULT '',
          body TEXT NOT NULL DEFAULT '',
          image TEXT NOT NULL DEFAULT '',
          date TEXT NOT NULL,
          time TEXT NOT NULL DEFAULT '',
          location TEXT NOT NULL DEFAULT '',
          campus TEXT,
          link TEXT NOT NULL DEFAULT '',
          published BOOLEAN NOT NULL DEFAULT TRUE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`,
      )
      .then(() => undefined)
      .catch((e) => {
        g.postsReady = undefined;
        throw e;
      });
  }
  return g.postsReady;
}

export async function listPosts(onlyPublished = false): Promise<Post[]> {
  await ready();
  return (await pool().query<Post>(`SELECT * FROM posts ${onlyPublished ? "WHERE published" : ""} ORDER BY date DESC, id DESC`)).rows;
}

export async function getPost(id: number): Promise<Post | null> {
  await ready();
  return (await pool().query<Post>("SELECT * FROM posts WHERE id = $1", [id])).rows[0] ?? null;
}

export type PostInput = Omit<Post, "id" | "created_at" | "image"> & { image?: string };

export async function createPost(p: PostInput & { image: string }) {
  await ready();
  await pool().query("INSERT INTO posts (kind,title,summary,body,image,date,time,location,campus,link,published) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)", [p.kind, p.title, p.summary, p.body, p.image, p.date, p.time, p.location, p.campus, p.link, p.published]);
}

export async function updatePost(id: number, p: PostInput) {
  await ready();
  await pool().query("UPDATE posts SET kind=$2,title=$3,summary=$4,body=$5,image=COALESCE($6,image),date=$7,time=$8,location=$9,campus=$10,link=$11,published=$12 WHERE id=$1", [id, p.kind, p.title, p.summary, p.body, p.image ?? null, p.date, p.time, p.location, p.campus, p.link, p.published]);
}

export async function deletePost(id: number): Promise<Post | null> {
  await ready();
  return (await pool().query<Post>("DELETE FROM posts WHERE id = $1 RETURNING *", [id])).rows[0] ?? null;
}

const toPublic = (p: Post, today: string): PublicPost => ({ id: p.id, kind: p.kind, title: p.title, summary: p.summary, image: p.image, date: p.date, time: p.time, location: p.location, campus: p.campus, link: p.link, upcoming: p.kind === "event" && p.date >= today });

/** For public pages: never throws. Upcoming events first (soonest first), then everything else newest first. */
export async function publicPosts(): Promise<PublicPost[]> {
  if (!dbConfigured()) return [];
  try {
    const today = todayKarachi();
    const all = (await listPosts(true)).map((p) => toPublic(p, today));
    const upcoming = all.filter((p) => p.upcoming).sort((a, b) => a.date.localeCompare(b.date));
    return [...upcoming, ...all.filter((p) => !p.upcoming)];
  } catch (e) {
    console.error("news: database error", e);
    return [];
  }
}

export async function publicPost(id: number): Promise<Post | null> {
  if (!dbConfigured()) return null;
  try {
    const p = await getPost(id);
    return p && p.published ? p : null;
  } catch (e) {
    console.error("news: database error", e);
    return null;
  }
}
