import "server-only";
import { pool } from "./db";
import type { MsgStatus, Topic } from "./contactShared";

export type Message = { id: number; name: string; phone: string; email: string; topic: Topic; campus: string | null; body: string; locale: string; status: MsgStatus; note: string; created_at: Date };

const g = globalThis as unknown as { messagesReady?: Promise<void> };
async function ready() {
  if (!g.messagesReady) {
    g.messagesReady = pool()
      .query(
        `CREATE TABLE IF NOT EXISTS messages (
          id SERIAL PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', topic TEXT NOT NULL DEFAULT 'general', campus TEXT,
          body TEXT NOT NULL, locale TEXT NOT NULL DEFAULT 'en', status TEXT NOT NULL DEFAULT 'new', note TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
      )
      .then(() => undefined)
      .catch((e) => {
        g.messagesReady = undefined;
        throw e;
      });
  }
  return g.messagesReady;
}

export async function addMessage(m: Pick<Message, "name" | "phone" | "email" | "topic" | "campus" | "body" | "locale">) {
  await ready();
  await pool().query("INSERT INTO messages (name, phone, email, topic, campus, body, locale) VALUES ($1,$2,$3,$4,$5,$6,$7)", [m.name, m.phone, m.email, m.topic, m.campus, m.body, m.locale]);
}

export async function listMessages(f: { status?: string; topic?: string; campus?: string }): Promise<Message[]> {
  await ready();
  const where: string[] = [];
  const args: string[] = [];
  if (f.status) where.push(`status = $${args.push(f.status)}`);
  if (f.topic) where.push(`topic = $${args.push(f.topic)}`);
  if (f.campus) where.push(`campus = $${args.push(f.campus)}`);
  return (await pool().query<Message>(`SELECT * FROM messages ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT 500`, args)).rows;
}

export async function countNewMessages(): Promise<number> {
  await ready();
  return Number((await pool().query<{ n: string }>("SELECT count(*) AS n FROM messages WHERE status = 'new'")).rows[0].n);
}

export async function updateMessage(id: number, status: MsgStatus, note: string) {
  await ready();
  await pool().query("UPDATE messages SET status=$2, note=$3 WHERE id=$1", [id, status, note]);
}

export async function deleteMessage(id: number) {
  await ready();
  await pool().query("DELETE FROM messages WHERE id = $1", [id]);
}
