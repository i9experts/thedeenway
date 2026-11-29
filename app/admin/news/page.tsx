import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { listPosts, type Post } from "@/lib/news";
import { SITE_PHOTOS, todayKarachi } from "@/lib/newsShared";
import { uploadsConfigured } from "@/lib/uploads";
import { removePost } from "../actions";

export const dynamic = "force-dynamic";

const campuses = [["", "All campuses"], ["fatima", "Fatima Campus"], ["ansari", "A.A. Ansari Campus"], ["faisalabad", "Faisalabad Campus"]] as const;
const errors: Record<string, string> = {
  required: "Please choose News or Event, and enter a title and a date.",
  link: "The link must be a full web address (https://…) or a page on this site (starting with /).",
  type: "Please use a JPG, PNG or WebP photo.",
  size: "That photo is larger than 5 MB. Please use a smaller one.",
  uploads: "Photo upload needs the Railway volume (UPLOAD_DIR). Until then, pick one of the school photos.",
  read: "The upload was interrupted. Please try again.",
  missing: "That post no longer exists.",
  setup: "The database is not connected.",
};
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";
const opt = <span className="font-normal text-muted"> (optional)</span>;

function Fields({ p, uploads, idp, today }: { p?: Post; uploads: boolean; idp: string; today: string }) {
  return (
    <>
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="grid gap-4 sm:grid-cols-6">
        <div className="sm:col-span-2">
          <label htmlFor={`${idp}-kind`} className={label}>Type</label>
          <select id={`${idp}-kind`} name="kind" defaultValue={p?.kind ?? "news"} className={input}>
            <option value="news">News</option>
            <option value="event">Event</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${idp}-date`} className={label}>Date</label>
          <input id={`${idp}-date`} name="date" type="date" required defaultValue={p?.date ?? today} className={input} />
          <p className="mt-1 text-xs text-muted">For an event, the day it takes place.</p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${idp}-campus`} className={label}>Campus</label>
          <select id={`${idp}-campus`} name="campus" defaultValue={p?.campus ?? ""} className={input}>
            {campuses.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div className="sm:col-span-6">
          <label htmlFor={`${idp}-title`} className={label}>Title</label>
          <input id={`${idp}-title`} name="title" required maxLength={160} defaultValue={p?.title} className={input} />
        </div>
        <div className="sm:col-span-6">
          <label htmlFor={`${idp}-summary`} className={label}>Short summary{opt}</label>
          <input id={`${idp}-summary`} name="summary" maxLength={300} defaultValue={p?.summary} placeholder="One or two sentences shown on the cards." className={input} />
        </div>
        <div className="sm:col-span-6">
          <label htmlFor={`${idp}-body`} className={label}>Full text{opt}</label>
          <textarea id={`${idp}-body`} name="body" rows={5} maxLength={6000} defaultValue={p?.body} placeholder="Leave a blank line between paragraphs." className={input} />
        </div>
        <div className="sm:col-span-3">
          <label htmlFor={`${idp}-time`} className={label}>Time{opt}</label>
          <input id={`${idp}-time`} name="time" maxLength={60} defaultValue={p?.time} placeholder="e.g. 6:00 PM – 10:00 PM" className={input} />
        </div>
        <div className="sm:col-span-3">
          <label htmlFor={`${idp}-loc`} className={label}>Place{opt}</label>
          <input id={`${idp}-loc`} name="location" maxLength={160} defaultValue={p?.location} placeholder="e.g. Fatima Campus hall" className={input} />
        </div>
        <div className="sm:col-span-6">
          <label htmlFor={`${idp}-link`} className={label}>Link for more details{opt}</label>
          <input id={`${idp}-link`} name="link" maxLength={300} defaultValue={p?.link} placeholder="https://…  or  /spd-2026/index.html" dir="ltr" className={input} />
        </div>
        <div className="sm:col-span-3">
          <label htmlFor={`${idp}-photo`} className={label}>Upload a photo{opt}</label>
          <input id={`${idp}-photo`} name="photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={!uploads} className="mt-1.5 block w-full text-sm file:me-3 file:rounded-full file:border-0 file:bg-forest-800 file:px-4 file:py-2 file:font-semibold file:text-white disabled:opacity-50" />
          <p className="mt-1 text-xs text-muted">{uploads ? "JPG, PNG or WebP, up to 5 MB. Wide photos work best." : "Needs the Railway volume (UPLOAD_DIR) to be set up."}</p>
        </div>
        <div className="sm:col-span-3">
          <label htmlFor={`${idp}-pick`} className={label}>…or use a school photo</label>
          <select id={`${idp}-pick`} name="sitePhoto" defaultValue="" className={input}>
            <option value="">— none —</option>
            {SITE_PHOTOS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <label className="flex items-center gap-2.5">
          <input type="checkbox" name="published" defaultChecked={p ? p.published : true} className="h-4 w-4 accent-[#156a3d]" />
          <span className="font-semibold text-forest-900">Show on the website</span>
        </label>
        {p?.image && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="removePhoto" className="h-4 w-4 accent-[#156a3d]" /> Remove the current photo
          </label>
        )}
      </div>
    </>
  );
}

export default async function AdminNews({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("content"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  const uploads = uploadsConfigured();
  const today = todayKarachi();
  let posts: Post[] = [];
  let failed = false;
  try {
    posts = await listPosts();
  } catch (e) {
    console.error(e);
    failed = true;
  }
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";

  return (
    <AdminShell signedIn tab="news">
      <h1 className="text-3xl font-semibold">News &amp; events</h1>
      <p className="mt-2 max-w-3xl text-muted">Posts appear on the News &amp; Events page and the three most relevant on the home page. Upcoming events are listed first, soonest first; an event moves to “past” automatically after its date.</p>
      <div className="mt-6">
        {q.added && <p role="status" className={ok}>Post added.</p>}
        {q.saved && <p role="status" className={ok}>Changes saved.</p>}
        {q.deleted && <p role="status" className={ok}>Post removed.</p>}
        {q.error && <p role="alert" className={bad}>{errors[q.error] ?? "That did not work. Please try again."}</p>}
        {failed && <p role="alert" className={bad}>The database could not be reached.</p>}
      </div>

      <form action="/admin/news/save" method="post" encType="multipart/form-data" className="card p-6">
        <h2 className="mb-4 text-xl font-semibold">Add a post</h2>
        <Fields uploads={uploads} idp="new" today={today} />
        <button className="btn btn-primary mt-6">Publish</button>
      </form>

      <h2 className="mt-10 text-2xl font-semibold">Posts <span className="font-sans text-base font-normal text-muted">· {posts.length}</span></h2>
      {posts.length === 0 ? <p className="card mt-4 p-6 text-muted">Nothing posted yet. Until the first post, the website shows its built-in sample items.</p> : (
        <ul className="mt-4 space-y-3">
          {posts.map((p) => (
            <li key={p.id} className="card p-4">
              <div className="flex items-center gap-4">
                {p.image ? <img src={p.image} alt="" className="h-16 w-24 shrink-0 rounded-lg object-cover" /> : <span className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-forest-900 text-xs font-semibold text-white/70">No photo</span>}
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-muted">
                    <span className={`me-2 rounded-full px-2 py-0.5 text-xs font-bold ${p.kind === "event" ? "bg-gold-100 text-gold-600" : "bg-lime-100 text-forest-800"}`}>{p.kind === "event" ? "Event" : "News"}</span>
                    {p.date}{p.kind === "event" ? (p.date >= today ? " · upcoming" : " · past") : ""}
                    {!p.published && <span className="ms-2 rounded-full bg-line px-2 py-0.5 text-xs font-semibold">Hidden</span>}
                  </p>
                  <p className="truncate font-semibold text-forest-950" dir="auto">{p.title}</p>
                </div>
                <a href={`/en/news/${p.id}`} target="_blank" className="hidden text-sm font-semibold text-forest-700 hover:underline sm:block">View ↗</a>
                <form action={removePost}><input type="hidden" name="id" value={p.id} /><button aria-label={`Delete ${p.title}`} className="h-9 w-9 rounded-full border border-red-200 text-red-700 hover:bg-red-50">✕</button></form>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-semibold text-forest-700">Edit</summary>
                <form action="/admin/news/save" method="post" encType="multipart/form-data" className="mt-4 border-t border-line pt-4">
                  <Fields p={p} uploads={uploads} idp={`n${p.id}`} today={today} />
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
