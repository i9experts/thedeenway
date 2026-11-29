import "server-only";
import { dbConfigured, pool } from "./db";
import { listPosts } from "./news";
import { todayKarachi } from "./newsShared";
import type { CalItem, CalKind } from "./calendarShared";

export type Entry = { id: number; title: string; start_date: string; end_date: string; kind: CalKind; campus: string | null; note: string };

const g = globalThis as unknown as { calendarReady?: Promise<void> };
async function ready() {
  if (!g.calendarReady) {
    g.calendarReady = pool()
      .query(
        `CREATE TABLE IF NOT EXISTS calendar_entries (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          start_date TEXT NOT NULL,
          end_date TEXT NOT NULL DEFAULT '',
          kind TEXT NOT NULL DEFAULT 'other',
          campus TEXT,
          note TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`,
      )
      .then(() => undefined)
      .catch((e) => {
        g.calendarReady = undefined;
        throw e;
      });
  }
  return g.calendarReady;
}

export async function listEntries(): Promise<Entry[]> {
  await ready();
  return (await pool().query<Entry>("SELECT * FROM calendar_entries ORDER BY start_date, id")).rows;
}

type Input = Omit<Entry, "id">;
export async function createEntry(e: Input) {
  await ready();
  await pool().query("INSERT INTO calendar_entries (title, start_date, end_date, kind, campus, note) VALUES ($1,$2,$3,$4,$5,$6)", [e.title, e.start_date, e.end_date, e.kind, e.campus, e.note]);
}
export async function updateEntry(id: number, e: Input) {
  await ready();
  await pool().query("UPDATE calendar_entries SET title=$2, start_date=$3, end_date=$4, kind=$5, campus=$6, note=$7 WHERE id=$1", [id, e.title, e.start_date, e.end_date, e.kind, e.campus, e.note]);
}
export async function deleteEntry(id: number) {
  await ready();
  await pool().query("DELETE FROM calendar_entries WHERE id = $1", [id]);
}

/** First day of the current academic year (1 August). */
export function academicYearStart(today = todayKarachi()) {
  const y = Number(today.slice(0, 4));
  return `${Number(today.slice(5, 7)) >= 8 ? y : y - 1}-08-01`;
}

/**
 * For public pages: never throws. Calendar entries plus published events from News & Events,
 * from the start of this academic year onward, in date order.
 */
export async function publicCalendar(): Promise<CalItem[]> {
  if (!dbConfigured()) return [];
  try {
    const from = academicYearStart();
    const [entries, posts] = await Promise.all([listEntries(), listPosts(true)]);
    const items: CalItem[] = [
      ...entries.map((e) => ({ key: `c${e.id}`, title: e.title, start: e.start_date, end: e.end_date || e.start_date, kind: e.kind, campus: e.campus, note: e.note })),
      ...posts.filter((p) => p.kind === "event").map((p) => ({ key: `p${p.id}`, title: p.title, start: p.date, end: p.date, kind: "event" as CalKind, campus: p.campus, note: [p.time, p.location].filter(Boolean).join(" · "), href: `/news/${p.id}` })),
    ];
    return items.filter((i) => i.end >= from).sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title));
  } catch (e) {
    console.error("calendar: database error", e);
    return [];
  }
}
