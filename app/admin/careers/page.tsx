import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { isOpen, listCandidates, listJobs, type Candidate, type Job } from "@/lib/careers";
import { CAND_STATUSES, JOB_AREAS, JOB_TYPES, areaLabelEn, candLabel, typeLabelEn, type CandStatus } from "@/lib/careersShared";
import { phoneDigits } from "@/lib/admissionsShared";
import { removeCandidate, removeJob, saveCandidate, saveJobPost } from "../actions";

export const dynamic = "force-dynamic";

const campuses = [["", "All campuses"], ["fatima", "Fatima Campus"], ["ansari", "A.A. Ansari Campus"], ["faisalabad", "Faisalabad Campus"]] as const;
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";
const opt = <span className="font-normal text-muted"> (optional)</span>;
const tone: Record<CandStatus, string> = { new: "bg-gold-100 text-gold-600", shortlisted: "bg-sky-100 text-sky-800", interview: "bg-sky-100 text-sky-800", hired: "bg-forest-800 text-white", not_selected: "bg-line text-muted" };
const when = (d: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Karachi" }).format(d);

function JobFields({ j, idp }: { j?: Job; idp: string }) {
  return (
    <>
      {j && <input type="hidden" name="id" value={j.id} />}
      <div className="grid gap-4 sm:grid-cols-6">
        <div className="sm:col-span-6">
          <label htmlFor={`${idp}-title`} className={label}>Job title</label>
          <input id={`${idp}-title`} name="title" required maxLength={160} defaultValue={j?.title} placeholder="e.g. Primary English Teacher" className={input} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${idp}-area`} className={label}>Area</label>
          <select id={`${idp}-area`} name="area" defaultValue={j?.area ?? "teaching"} className={input}>{JOB_AREAS.map((a) => <option key={a} value={a}>{areaLabelEn[a]}</option>)}</select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${idp}-type`} className={label}>Type</label>
          <select id={`${idp}-type`} name="type" defaultValue={j?.type ?? "full"} className={input}>{JOB_TYPES.map((a) => <option key={a} value={a}>{typeLabelEn[a]}</option>)}</select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${idp}-campus`} className={label}>Campus</label>
          <select id={`${idp}-campus`} name="campus" defaultValue={j?.campus ?? ""} className={input}>{campuses.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </div>
        <div className="sm:col-span-4">
          <label htmlFor={`${idp}-summary`} className={label}>One-line summary{opt}</label>
          <input id={`${idp}-summary`} name="summary" maxLength={300} defaultValue={j?.summary} className={input} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${idp}-deadline`} className={label}>Apply by{opt}</label>
          <input id={`${idp}-deadline`} name="deadline" type="date" defaultValue={j?.deadline} className={input} />
        </div>
        <div className="sm:col-span-3">
          <label htmlFor={`${idp}-desc`} className={label}>About the role{opt}</label>
          <textarea id={`${idp}-desc`} name="description" rows={5} maxLength={5000} defaultValue={j?.description} placeholder="Duties and responsibilities. One per line, or paragraphs." className={input} />
        </div>
        <div className="sm:col-span-3">
          <label htmlFor={`${idp}-req`} className={label}>What we are looking for{opt}</label>
          <textarea id={`${idp}-req`} name="requirements" rows={5} maxLength={5000} defaultValue={j?.requirements} placeholder="Qualifications and experience. One per line." className={input} />
        </div>
      </div>
      <label className="mt-4 flex items-center gap-2.5">
        <input type="checkbox" name="published" defaultChecked={j ? j.published : true} className="h-4 w-4 accent-[#156a3d]" />
        <span className="font-semibold text-forest-900">Show on the website</span>
      </label>
    </>
  );
}

function wa(phone: string, name: string) {
  let d = phoneDigits(phone);
  if (d.startsWith("0")) d = "92" + d.slice(1);
  return `https://wa.me/${d}?text=${encodeURIComponent(`Assalamu Alaikum ${name}. This is The Deenway School, regarding your job application.`)}`;
}

function CandidateRow({ c }: { c: Candidate }) {
  return (
    <li className="card p-4">
      <details>
        <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1">
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-forest-950" dir="auto">{c.name}</span>
            <span className="block text-sm text-muted" dir="auto">{c.job_title} · {when(c.created_at)}</span>
          </span>
          <span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${tone[c.status]}`}>{candLabel[c.status]}</span>
        </summary>
        <div className="mt-4 grid gap-6 border-t border-line pt-4 lg:grid-cols-[1fr_20rem]">
          <div>
            <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
              <div><dt className="text-sm text-muted">Mobile</dt><dd className="font-semibold">{c.phone}</dd></div>
              {c.email && <div><dt className="text-sm text-muted">Email</dt><dd className="font-semibold">{c.email}</dd></div>}
              {c.city && <div><dt className="text-sm text-muted">City / area</dt><dd className="font-semibold" dir="auto">{c.city}</dd></div>}
            </dl>
            <p className="mt-4 text-sm text-muted">Qualifications and experience</p>
            <p className="whitespace-pre-line" dir="auto">{c.experience}</p>
            {c.message && (<><p className="mt-4 text-sm text-muted">Why Deenway</p><p className="whitespace-pre-line" dir="auto">{c.message}</p></>)}
            <div className="mt-5 flex flex-wrap gap-2">
              {c.cv ? <a href={`/admin/careers/cv/${c.cv}`} target="_blank" className="rounded-full bg-forest-800 px-4 py-2 text-sm font-semibold text-white hover:bg-forest-900">Open CV</a> : <span className="rounded-full bg-line px-4 py-2 text-sm text-muted">No CV attached</span>}
              <a href={wa(c.phone, c.name)} target="_blank" rel="noopener" className="rounded-full bg-[#1f8a4c] px-4 py-2 text-sm font-semibold text-white">WhatsApp</a>
              <a href={`tel:${c.phone}`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-cream">Call</a>
              {c.email && <a href={`mailto:${c.email}`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-cream">Email</a>}
            </div>
          </div>
          <div>
            <form action={saveCandidate}>
              <input type="hidden" name="id" value={c.id} />
              <label htmlFor={`cs-${c.id}`} className={label}>Status</label>
              <select id={`cs-${c.id}`} name="status" defaultValue={c.status} className={input}>{CAND_STATUSES.map((s) => <option key={s} value={s}>{candLabel[s]}</option>)}</select>
              <label htmlFor={`cn-${c.id}`} className={`${label} mt-3`}>Internal note</label>
              <textarea id={`cn-${c.id}`} name="note" rows={3} maxLength={2000} defaultValue={c.note} className={input} />
              <button className="mt-3 w-full rounded-full bg-forest-800 px-5 py-2 text-sm font-semibold text-white hover:bg-forest-900">Save</button>
            </form>
            <form action={removeCandidate} className="mt-2">
              <input type="hidden" name="id" value={c.id} />
              <button className="w-full rounded-full border border-red-200 px-5 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Delete application and CV</button>
            </form>
          </div>
        </div>
      </details>
    </li>
  );
}

export default async function AdminCareers({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("enquiries"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  let jobs: Job[] = [];
  let cands: Candidate[] = [];
  let failed = false;
  try {
    [jobs, cands] = await Promise.all([listJobs(), listCandidates()]);
  } catch (e) {
    console.error(e);
    failed = true;
  }
  const fresh = cands.filter((c) => c.status === "new").length;
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";

  return (
    <AdminShell signedIn tab="careers">
      <h1 className="text-3xl font-semibold">Careers</h1>
      <p className="mt-2 max-w-3xl text-muted">Post open positions and review the people who apply. Applicants&apos; details and CVs are visible only here. Delete applications you no longer need.</p>
      <div className="mt-6">
        {q.added && <p role="status" className={ok}>Position posted.</p>}
        {q.saved && <p role="status" className={ok}>Changes saved.</p>}
        {q.deleted && <p role="status" className={ok}>Removed.</p>}
        {q.error && <p role="alert" className={bad}>Please enter a job title (and a valid date if you set one).</p>}
        {failed && <p role="alert" className={bad}>The database could not be reached.</p>}
      </div>

      <h2 id="applicants" className="scroll-mt-6 text-2xl font-semibold">Applicants <span className="font-sans text-base font-normal text-muted">· {cands.length}{fresh ? ` · ${fresh} new` : ""}</span></h2>
      {cands.length === 0 ? <p className="card mt-4 p-6 text-muted">No applications yet.</p> : <ul className="mt-4 space-y-3">{cands.map((c) => <CandidateRow key={c.id} c={c} />)}</ul>}

      <h2 className="mt-12 text-2xl font-semibold">Positions <span className="font-sans text-base font-normal text-muted">· {jobs.length} · {jobs.filter((j) => isOpen(j)).length} open on the website</span></h2>
      <form action={saveJobPost} className="card mt-4 p-6">
        <h3 className="mb-4 text-xl font-semibold">Post a position</h3>
        <JobFields idp="new" />
        <button className="btn btn-primary mt-6">Post position</button>
      </form>
      {jobs.length > 0 && (
        <ul className="mt-4 space-y-3">
          {jobs.map((j) => (
            <li key={j.id} className="card p-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-forest-950" dir="auto">{j.title}</p>
                  <p className="text-sm text-muted">
                    {areaLabelEn[j.area]} · {typeLabelEn[j.type]} · {campuses.find(([v]) => v === (j.campus ?? ""))?.[1]}{j.deadline ? ` · apply by ${j.deadline}` : ""} · {cands.filter((c) => c.job_id === j.id).length} applicant(s)
                    <span className={`ms-2 rounded-full px-2 py-0.5 text-xs font-bold ${isOpen(j) ? "bg-lime-100 text-forest-800" : "bg-line text-muted"}`}>{isOpen(j) ? "Open" : j.published ? "Closed (deadline passed)" : "Hidden"}</span>
                  </p>
                </div>
                <form action={removeJob}><input type="hidden" name="id" value={j.id} /><button aria-label={`Delete ${j.title}`} className="h-9 w-9 rounded-full border border-red-200 text-red-700 hover:bg-red-50">✕</button></form>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-semibold text-forest-700">Edit</summary>
                <form action={saveJobPost} className="mt-4 border-t border-line pt-4">
                  <JobFields j={j} idp={`j${j.id}`} />
                  <button className="mt-5 rounded-full bg-forest-800 px-5 py-2 text-sm font-semibold text-white hover:bg-forest-900">Save changes</button>
                </form>
              </details>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
