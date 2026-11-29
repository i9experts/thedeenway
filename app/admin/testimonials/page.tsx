import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { listTestimonials, type Testimonial } from "@/lib/testimonials";
import { removeTestimonial, reorderTestimonial, saveTestimonial } from "../actions";

export const dynamic = "force-dynamic";

const campuses = [["", "Not campus-specific"], ["fatima", "Fatima Campus"], ["ansari", "A.A. Ansari Campus"], ["faisalabad", "Faisalabad Campus"]] as const;
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";

function Fields({ t, idp }: { t?: Testimonial; idp: string }) {
  return (
    <>
      {t && <input type="hidden" name="id" value={t.id} />}
      <label htmlFor={`${idp}-quote`} className={label}>What they said</label>
      <textarea id={`${idp}-quote`} name="quote" required rows={4} maxLength={600} defaultValue={t?.quote} className={input} placeholder="Their own words, in any language. Up to 600 characters." />
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${idp}-name`} className={label}>Name</label>
          <input id={`${idp}-name`} name="name" required maxLength={120} defaultValue={t?.name} placeholder="e.g. Mrs. Khan" className={input} />
        </div>
        <div>
          <label htmlFor={`${idp}-rel`} className={label}>Who they are</label>
          <input id={`${idp}-rel`} name="relation" maxLength={120} defaultValue={t?.relation} placeholder="e.g. Parent of a Grade 3 student" className={input} />
        </div>
        <div>
          <label htmlFor={`${idp}-campus`} className={label}>Campus</label>
          <select id={`${idp}-campus`} name="campus" defaultValue={t?.campus ?? ""} className={input}>
            {campuses.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>
      <label className="mt-4 flex items-center gap-2.5">
        <input type="checkbox" name="published" defaultChecked={t ? t.published : true} className="h-4 w-4 accent-[#156a3d]" />
        <span className="font-semibold text-forest-900">Show on the website</span>
      </label>
    </>
  );
}

export default async function AdminTestimonials({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("content"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  let list: Testimonial[] = [];
  let failed = false;
  try {
    list = await listTestimonials();
  } catch (e) {
    console.error(e);
    failed = true;
  }
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";

  return (
    <AdminShell signedIn tab="testimonials">
      <h1 className="text-3xl font-semibold">Testimonials</h1>
      <p className="mt-2 max-w-3xl text-muted">Real words from parents, students and alumni, shown on the home page. Only add what someone actually said, and only with their permission to publish it with their name. The section stays hidden on the website until at least one is shown.</p>
      <div className="mt-6">
        {q.added && <p role="status" className={ok}>Testimonial added.</p>}
        {q.saved && <p role="status" className={ok}>Changes saved.</p>}
        {q.deleted && <p role="status" className={ok}>Testimonial removed.</p>}
        {q.error && <p role="alert" className={bad}>Please enter both the quote and the person&apos;s name.</p>}
        {failed && <p role="alert" className={bad}>The database could not be reached.</p>}
      </div>

      <form action={saveTestimonial} className="card p-6">
        <h2 className="mb-4 text-xl font-semibold">Add a testimonial</h2>
        <Fields idp="new" />
        <button className="btn btn-primary mt-6">Add testimonial</button>
      </form>

      <h2 className="mt-10 text-2xl font-semibold">On file <span className="font-sans text-base font-normal text-muted">· {list.length} · {list.filter((t) => t.published).length} shown</span></h2>
      {list.length === 0 ? <p className="card mt-4 p-6 text-muted">None yet.</p> : (
        <ul className="mt-4 space-y-3">
          {list.map((t, i) => (
            <li key={t.id} className="card p-5">
              <div className="flex items-start gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-forest-950" dir="auto">“{t.quote}”</p>
                  <p className="mt-2 text-sm text-muted" dir="auto">
                    <span className="font-semibold text-forest-900">{t.name}</span>{t.relation ? ` · ${t.relation}` : ""}{t.campus ? ` · ${campuses.find(([v]) => v === t.campus)?.[1]}` : ""}
                    {!t.published && <span className="ms-2 rounded-full bg-line px-2 py-0.5 text-xs font-semibold text-muted">Hidden</span>}
                  </p>
                </div>
                <div className="flex gap-2">
                  <form action={reorderTestimonial}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="dir" value="up" /><button disabled={i === 0} aria-label="Move up" className="h-9 w-9 rounded-full border border-line disabled:opacity-30">↑</button></form>
                  <form action={reorderTestimonial}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="dir" value="down" /><button disabled={i === list.length - 1} aria-label="Move down" className="h-9 w-9 rounded-full border border-line disabled:opacity-30">↓</button></form>
                  <form action={removeTestimonial}><input type="hidden" name="id" value={t.id} /><button aria-label={`Delete testimonial from ${t.name}`} className="h-9 w-9 rounded-full border border-red-200 text-red-700 hover:bg-red-50">✕</button></form>
                </div>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-semibold text-forest-700">Edit</summary>
                <form action={saveTestimonial} className="mt-4 border-t border-line pt-4">
                  <Fields t={t} idp={`t${t.id}`} />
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
