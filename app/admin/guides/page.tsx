import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { listGuides } from "@/lib/guides";
import type { Guide } from "@/lib/guidesShared";
import { SITE_PHOTOS, formatDay, todayKarachi } from "@/lib/newsShared";
import { removeGuide, saveGuideForm } from "./actions";

export const dynamic = "force-dynamic";

const errors: Record<string, string> = {
  required: "Please enter a title and the guide's text.",
  date: "Please choose a valid publishing date.",
  slug: "The web address may use only small English letters, numbers and hyphens, for example choosing-a-school.",
  taken: "Another guide already uses that web address. Please change it.",
  db: "The database could not be reached. Nothing was saved.",
};
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";
const opt = <span className="font-normal text-muted"> (optional)</span>;
const addDays = (iso: string, n: number) => new Date(new Date(iso + "T00:00:00Z").getTime() + n * 86400000).toISOString().slice(0, 10);

function Fields({ x, idp, date }: { x?: Guide; idp: string; date: string }) {
  return (
    <>
      {x && <input type="hidden" name="id" value={x.id} />}
      <div className="grid gap-4 sm:grid-cols-6">
        <div className="sm:col-span-6">
          <label htmlFor={`${idp}-title`} className={label}>Title</label>
          <input id={`${idp}-title`} name="title" required maxLength={160} defaultValue={x?.title} dir="auto" placeholder="e.g. How to help your child with homework" className={input} />
        </div>
        <div className="sm:col-span-6">
          <label htmlFor={`${idp}-summary`} className={label}>Short summary{opt}</label>
          <input id={`${idp}-summary`} name="summary" maxLength={300} defaultValue={x?.summary} dir="auto" placeholder="One or two sentences. Shown on the guides page and in Google." className={input} />
        </div>
        <div className="sm:col-span-6">
          <label htmlFor={`${idp}-body`} className={label}>The guide</label>
          <textarea id={`${idp}-body`} name="body" required rows={x ? 14 : 10} maxLength={20000} defaultValue={x?.body} dir="auto" className={input} />
          <p className="mt-1.5 text-sm text-muted">Leave a blank line between paragraphs. Start a line with <code className="rounded bg-cream px-1">## </code> for a heading, or with <code className="rounded bg-cream px-1">- </code> for a bullet point.</p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${idp}-date`} className={label}>Publish on</label>
          <input id={`${idp}-date`} name="date" type="date" required defaultValue={x?.date ?? date} className={input} />
          <p className="mt-1 text-xs text-muted">The guide appears on the website on this day.</p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${idp}-image`} className={label}>Photo{opt}</label>
          <select id={`${idp}-image`} name="image" defaultValue={x?.image ?? ""} className={input}>
            <option value="">— none —</option>
            {SITE_PHOTOS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${idp}-slug`} className={label}>Web address{opt}</label>
          <input id={`${idp}-slug`} name="slug" maxLength={80} defaultValue={x?.slug} dir="ltr" placeholder="made from the title" className={input} />
          <p className="mt-1 text-xs text-muted">Best left alone once a guide is published.</p>
        </div>
      </div>
      <label className="mt-4 flex items-center gap-2.5">
        <input type="checkbox" name="published" defaultChecked={x ? x.published : true} className="h-4 w-4 accent-[#156a3d]" />
        <span className="font-semibold text-forest-900">Show on the website from the publishing date</span>
      </label>
    </>
  );
}

export default async function AdminGuides({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("content"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  const today = todayKarachi();
  let list: Guide[] = [];
  let failed = false;
  try {
    list = await listGuides();
  } catch (e) {
    console.error(e);
    failed = true;
  }
  // Suggests the next free fortnight, so guides keep coming out two weeks apart.
  const latest = list.reduce((m, x) => (x.date > m ? x.date : m), "");
  const nextDate = latest && addDays(latest, 14) > today ? addDays(latest, 14) : today;
  const waiting = list.filter((x) => x.published && x.date > today).length;
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";
  const err = (at: string) => q.error && q.at === at && <p role="alert" className={bad}>{errors[q.error] ?? "That did not work. Please try again."}</p>;

  return (
    <AdminShell signedIn tab="guides">
      <h1 className="text-3xl font-semibold">Parent guides</h1>
      <p className="mt-2 max-w-3xl text-muted">Articles for families, shown on the Parent guides page. Each guide has a publishing date and appears by itself on that day, so you can write several at once and have one come out every fortnight.</p>
      <p className="mt-2 max-w-3xl font-semibold text-forest-900">{waiting > 0 ? `${waiting} ${waiting === 1 ? "guide is" : "guides are"} waiting to be published.` : "No guides are waiting. Add one below to keep the fortnightly rhythm."}</p>
      <div className="mt-6">
        {q.saved && <p role="status" className={ok}>Saved.</p>}
        {q.deleted && <p role="status" className={ok}>Guide removed.</p>}
        {failed && <p role="alert" className={bad}>The database could not be reached.</p>}
      </div>

      <section id="new" className="card scroll-mt-24 p-6 sm:p-8">
        <h2 className="text-2xl font-semibold">Add a guide</h2>
        <div className="mt-4">{err("new")}</div>
        <form action={saveGuideForm}>
          <Fields idp="new" date={nextDate} />
          <button className="mt-6 rounded-full bg-forest-800 px-6 py-2.5 font-semibold text-white hover:bg-forest-900">Add guide</button>
        </form>
      </section>

      <h2 className="mt-12 text-2xl font-semibold">All guides ({list.length})</h2>
      <ul className="mt-6 space-y-4">
        {list.map((x) => {
          const state = !x.published ? ["Hidden", "bg-line text-muted"] : x.date > today ? [`Scheduled for ${formatDay(x.date, "en", false)}`, "bg-gold-100 text-forest-950"] : [`Published ${formatDay(x.date, "en", false)}`, "bg-lime-100 text-forest-800"];
          return (
            <li key={x.id} id={`g${x.id}`} className="card scroll-mt-24 p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-xl font-semibold" dir="auto">{x.title}</h3>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${state[1]}`}>{state[0]}</span>
                {x.published && x.date <= today && <a href={`/en/guides/${x.slug}`} target="_blank" className="ms-auto text-sm font-semibold text-forest-700 hover:underline">View ↗</a>}
              </div>
              {err(`g${x.id}`)}
              <details className="mt-3" open={q.at === `g${x.id}`}>
                <summary className="cursor-pointer font-semibold text-forest-700">Edit</summary>
                <form action={saveGuideForm} className="mt-4">
                  <Fields x={x} idp={`g${x.id}`} date={x.date} />
                  <button className="mt-6 rounded-full bg-forest-800 px-6 py-2.5 font-semibold text-white hover:bg-forest-900">Save changes</button>
                </form>
                <form action={removeGuide} className="mt-4 border-t border-line pt-4">
                  <input type="hidden" name="id" value={x.id} />
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" required className="h-4 w-4 accent-[#156a3d]" /> Yes, delete this guide for good</label>
                  <button className="mt-2 text-sm font-semibold text-red-700 underline-offset-4 hover:underline">Delete guide</button>
                </form>
              </details>
            </li>
          );
        })}
      </ul>
    </AdminShell>
  );
}
