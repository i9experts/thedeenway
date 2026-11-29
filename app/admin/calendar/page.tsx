import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { listEntries, type Entry } from "@/lib/calendar";
import { CAL_KINDS, calendarText, kindTone, rangeLabel } from "@/lib/calendarShared";
import { todayKarachi } from "@/lib/newsShared";
import { removeEntry, saveEntry } from "../actions";

export const dynamic = "force-dynamic";

const kinds = calendarText.en.kinds;
const campuses = [["", "All campuses"], ["fatima", "Fatima Campus"], ["ansari", "A.A. Ansari Campus"], ["faisalabad", "Faisalabad Campus"]] as const;
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";
const opt = <span className="font-normal text-muted"> (optional)</span>;

function Fields({ e, idp, today }: { e?: Entry; idp: string; today: string }) {
  return (
    <>
      {e && <input type="hidden" name="id" value={e.id} />}
      <div className="grid gap-4 sm:grid-cols-6">
        <div className="sm:col-span-4">
          <label htmlFor={`${idp}-title`} className={label}>What</label>
          <input id={`${idp}-title`} name="title" required maxLength={160} defaultValue={e?.title} placeholder="e.g. Winter break, First Term assessments" className={input} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${idp}-kind`} className={label}>Type</label>
          <select id={`${idp}-kind`} name="kind" defaultValue={e?.kind ?? "holiday"} className={input}>
            {CAL_KINDS.map((k) => <option key={k} value={k}>{kinds[k]}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${idp}-start`} className={label}>Date (or first day)</label>
          <input id={`${idp}-start`} name="start_date" type="date" required defaultValue={e?.start_date ?? today} className={input} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${idp}-end`} className={label}>Last day{opt}</label>
          <input id={`${idp}-end`} name="end_date" type="date" defaultValue={e?.end_date} className={input} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${idp}-campus`} className={label}>Campus</label>
          <select id={`${idp}-campus`} name="campus" defaultValue={e?.campus ?? ""} className={input}>
            {campuses.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div className="sm:col-span-6">
          <label htmlFor={`${idp}-note`} className={label}>Note{opt}</label>
          <input id={`${idp}-note`} name="note" maxLength={300} defaultValue={e?.note} placeholder="e.g. School reopens on Monday 4 January" className={input} />
        </div>
      </div>
    </>
  );
}

export default async function AdminCalendar({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("content"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  const today = todayKarachi();
  let entries: Entry[] = [];
  let failed = false;
  try {
    entries = await listEntries();
  } catch (e) {
    console.error(e);
    failed = true;
  }
  const upcoming = entries.filter((e) => (e.end_date || e.start_date) >= today);
  const past = entries.filter((e) => (e.end_date || e.start_date) < today).reverse();
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";

  const row = (e: Entry) => (
    <li key={e.id} className="card p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="w-36 shrink-0 font-semibold text-forest-800">{rangeLabel(e.start_date, e.end_date, "en")}<span className="block text-xs font-normal text-muted">{e.start_date.slice(0, 4)}</span></p>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-forest-950" dir="auto">{e.title}</p>
          <p className="text-sm text-muted" dir="auto">
            <span className={`me-2 rounded-full px-2 py-0.5 text-xs font-bold ${kindTone[e.kind]}`}>{kinds[e.kind]}</span>
            {e.campus ? campuses.find(([v]) => v === e.campus)?.[1] : "All campuses"}{e.note ? ` · ${e.note}` : ""}
          </p>
        </div>
        <form action={removeEntry}><input type="hidden" name="id" value={e.id} /><button aria-label={`Delete ${e.title}`} className="h-9 w-9 rounded-full border border-red-200 text-red-700 hover:bg-red-50">✕</button></form>
      </div>
      <details className="mt-3">
        <summary className="cursor-pointer text-sm font-semibold text-forest-700">Edit</summary>
        <form action={saveEntry} className="mt-4 border-t border-line pt-4">
          <Fields e={e} idp={`c${e.id}`} today={today} />
          <button className="mt-5 rounded-full bg-forest-800 px-5 py-2 text-sm font-semibold text-white hover:bg-forest-900">Save changes</button>
        </form>
      </details>
    </li>
  );

  return (
    <AdminShell signedIn tab="calendar">
      <h1 className="text-3xl font-semibold">Academic calendar</h1>
      <p className="mt-2 max-w-3xl text-muted">Term dates, holidays, assessments and parent meetings shown on the Academic Calendar page, with the next few on the home page. Events you post under News &amp; events appear on the calendar automatically, so there is no need to add them twice.</p>
      <div className="mt-6">
        {q.added && <p role="status" className={ok}>Date added.</p>}
        {q.saved && <p role="status" className={ok}>Changes saved.</p>}
        {q.deleted && <p role="status" className={ok}>Date removed.</p>}
        {q.error === "required" && <p role="alert" className={bad}>Please enter what it is and a valid date.</p>}
        {q.error === "range" && <p role="alert" className={bad}>The last day must be on or after the first day.</p>}
        {failed && <p role="alert" className={bad}>The database could not be reached.</p>}
      </div>

      <form action={saveEntry} className="card p-6">
        <h2 className="mb-4 text-xl font-semibold">Add a date</h2>
        <Fields idp="new" today={today} />
        <button className="btn btn-primary mt-6">Add to calendar</button>
      </form>

      <h2 className="mt-10 text-2xl font-semibold">Coming up <span className="font-sans text-base font-normal text-muted">· {upcoming.length}</span></h2>
      {upcoming.length === 0 ? <p className="card mt-4 p-6 text-muted">No upcoming dates yet.</p> : <ul className="mt-4 space-y-3">{upcoming.map(row)}</ul>}
      {past.length > 0 && (
        <details className="mt-10">
          <summary className="cursor-pointer text-xl font-semibold text-forest-900">Past dates · {past.length}</summary>
          <ul className="mt-4 space-y-3">{past.map(row)}</ul>
        </details>
      )}
    </AdminShell>
  );
}
