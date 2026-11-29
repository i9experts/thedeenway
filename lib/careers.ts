import "server-only";
import { dbConfigured, pool } from "./db";
import { todayKarachi } from "./newsShared";
import type { CandStatus, JobArea, JobType, PublicJob } from "./careersShared";

export type Job = { id: number; title: string; area: JobArea; type: JobType; campus: string | null; summary: string; description: string; requirements: string; deadline: string; published: boolean; created_at: Date };
export type Candidate = { id: number; job_id: number | null; job_title: string; name: string; phone: string; email: string; city: string; experience: string; message: string; cv: string; cv_name: string; status: CandStatus; note: string; created_at: Date };

const g = globalThis as unknown as { careersReady?: Promise<void> };
async function ready() {
  if (!g.careersReady) {
    g.careersReady = (async () => {
      await pool().query(`CREATE TABLE IF NOT EXISTS jobs (
        id SERIAL PRIMARY KEY, title TEXT NOT NULL, area TEXT NOT NULL DEFAULT 'teaching', type TEXT NOT NULL DEFAULT 'full', campus TEXT,
        summary TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', requirements TEXT NOT NULL DEFAULT '', deadline TEXT NOT NULL DEFAULT '',
        published BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
      await pool().query(`CREATE TABLE IF NOT EXISTS job_applications (
        id SERIAL PRIMARY KEY, job_id INTEGER, job_title TEXT NOT NULL DEFAULT '', name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', city TEXT NOT NULL DEFAULT '',
        experience TEXT NOT NULL DEFAULT '', message TEXT NOT NULL DEFAULT '', cv TEXT NOT NULL DEFAULT '', cv_name TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'new', note TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
    })().catch((e) => {
      g.careersReady = undefined;
      throw e;
    });
  }
  return g.careersReady;
}

export async function listJobs(): Promise<Job[]> {
  await ready();
  return (await pool().query<Job>("SELECT * FROM jobs ORDER BY created_at DESC, id DESC")).rows;
}
export async function getJob(id: number): Promise<Job | null> {
  await ready();
  return (await pool().query<Job>("SELECT * FROM jobs WHERE id = $1", [id])).rows[0] ?? null;
}
type JobInput = Omit<Job, "id" | "created_at">;
export async function saveJob(id: number | null, j: JobInput) {
  await ready();
  const v = [j.title, j.area, j.type, j.campus, j.summary, j.description, j.requirements, j.deadline, j.published];
  if (id) await pool().query("UPDATE jobs SET title=$2,area=$3,type=$4,campus=$5,summary=$6,description=$7,requirements=$8,deadline=$9,published=$10 WHERE id=$1", [id, ...v]);
  else await pool().query("INSERT INTO jobs (title,area,type,campus,summary,description,requirements,deadline,published) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)", v);
}
export async function deleteJob(id: number) {
  await ready();
  await pool().query("DELETE FROM jobs WHERE id = $1", [id]);
}

export const isOpen = (j: Job, today = todayKarachi()) => j.published && (!j.deadline || j.deadline >= today);

/** For public pages: never throws. Only published jobs whose deadline has not passed. */
export async function openJobs(): Promise<PublicJob[]> {
  if (!dbConfigured()) return [];
  try {
    const today = todayKarachi();
    return (await listJobs()).filter((j) => isOpen(j, today)).map(({ id, title, area, type, campus, summary, deadline }) => ({ id, title, area, type, campus, summary, deadline }));
  } catch (e) {
    console.error("careers: database error", e);
    return [];
  }
}
export async function openJob(id: number): Promise<Job | null> {
  if (!dbConfigured()) return null;
  try {
    const j = await getJob(id);
    return j && isOpen(j) ? j : null;
  } catch (e) {
    console.error("careers: database error", e);
    return null;
  }
}

export async function addCandidate(c: Omit<Candidate, "id" | "status" | "note" | "created_at">) {
  await ready();
  await pool().query("INSERT INTO job_applications (job_id, job_title, name, phone, email, city, experience, message, cv, cv_name) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)", [c.job_id, c.job_title, c.name, c.phone, c.email, c.city, c.experience, c.message, c.cv, c.cv_name]);
}
export async function listCandidates(): Promise<Candidate[]> {
  await ready();
  return (await pool().query<Candidate>("SELECT * FROM job_applications ORDER BY created_at DESC LIMIT 500")).rows;
}
export async function updateCandidate(id: number, status: CandStatus, note: string) {
  await ready();
  await pool().query("UPDATE job_applications SET status=$2, note=$3 WHERE id=$1", [id, status, note]);
}
export async function deleteCandidate(id: number): Promise<Candidate | null> {
  await ready();
  return (await pool().query<Candidate>("DELETE FROM job_applications WHERE id = $1 RETURNING *", [id])).rows[0] ?? null;
}
