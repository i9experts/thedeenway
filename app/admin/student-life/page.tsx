import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { uploadsConfigured } from "@/lib/uploads";
import { listLife, type LifeItem } from "@/lib/life";
import { LIFE_CATS, lifeImg, lifeText } from "@/lib/lifeShared";
import { SITE_PHOTOS } from "@/lib/newsShared";
import { importBuiltinLife, removeLife, reorderLife } from "../actions";

export const dynamic = "force-dynamic";

const cats = lifeText.en.categories;
const errors: Record<string, string> = {
  title: "Please enter a title.",
  type: "Please use a JPG, PNG or WebP photo.",
  size: "That photo is larger than 5 MB. Please use a smaller one.",
  uploads: "Photo upload needs the Railway volume (UPLOAD_DIR). Until then, choose one of the website's photos.",
  missing: "That activity no longer exists.",
  read: "The form could not be read. Please try again.",
  setup: "The database is not connected.",
};
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";

function Fields({ a, idp, uploads }: { a?: LifeItem; idp: string; uploads: boolean }) {
  return (
    <>
      {a && <input type="hidden" name="id" value={a.id} />}
      <div className="grid gap-4 sm:grid-cols-[1fr_16rem]">
        <div>
          <label htmlFor={`${idp}-title`} className={label}>Title</label>
          <input id={`${idp}-title`} name="title" required maxLength={120} defaultValue={a?.title} dir="auto" placeholder="e.g. Debating club" className={input} />
        </div>
        <div>
          <label htmlFor={`${idp}-cat`} className={label}>Category</label>
          <select id={`${idp}-cat`} name="category" defaultValue={a?.category ?? "clubs"} className={input}>
            {LIFE_CATS.map((c) => <option key={c} value={c}>{cats[c]}</option>)}
          </select>
        </div>
      </div>
      <label htmlFor={`${idp}-body`} className={`${label} mt-4`}>Description</label>
      <textarea id={`${idp}-body`} name="body" rows={3} maxLength={800} defaultValue={a?.body} dir="auto" placeholder="What students do and why it matters. Any language." className={input} />
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idp}-photo`} className={label}>Upload a photo <span className="font-normal text-muted">(optional)</span></label>
          <input id={`${idp}-photo`} name="photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={!uploads} className="mt-1.5 block w-full text-sm file:me-3 file:rounded-full file:border-0 file:bg-forest-800 file:px-4 file:py-2 file:font-semibold file:text-white disabled:opacity-50" />
          {!uploads && <p className="mt-1 text-sm text-muted">Needs the Railway volume (UPLOAD_DIR).</p>}
        </div>
        <div>
          <label htmlFor={`${idp}-site`} className={label}>…or use one of the website&apos;s photos</label>
          <select id={`${idp}-site`} name="sitePhoto" defaultValue="" className={input}>
            <option value="">{a?.photo ? "Keep the current photo" : "No photo"}</option>
            {SITE_PHOTOS.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>
      {a?.photo && <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" name="removePhoto" className="h-4 w-4 accent-[#156a3d]" /> Remove the current photo</label>}
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        <label className="flex items-center gap-2.5">
          <input type="checkbox" name="published" defaultChecked={a ? a.published : true} className="h-4 w-4 accent-[#156a3d]" />
          <span className="font-semibold text-forest-900">Show on the website</span>
        </label>
        <label className="flex items-center gap-2.5">
          <input type="checkbox" name="showOnHome" defaultChecked={a?.show_on_home ?? false} className="h-4 w-4 accent-[#156a3d]" />
          <span className="font-semibold text-forest-900">Also show on the home page</span>
        </label>
      </div>
    </>
  );
}

export default async function AdminLife({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("content"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  let list: LifeItem[] = [];
  let failed = false;
  try {
    list = await listLife();
  } catch (e) {
    console.error(e);
    failed = true;
  }
  const uploads = uploadsConfigured();
  const shown = list.filter((a) => a.published);
  const onHome = shown.filter((a) => a.show_on_home).length;
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";

  return (
    <AdminShell signedIn tab="life">
      <h1 className="text-3xl font-semibold">Student life</h1>
      <p className="mt-2 max-w-3xl text-muted">Activities, clubs, sports, events and traditions shown on the Student life page, grouped by category. The &ldquo;School life&rdquo; section of the home page shows up to six that you tick &ldquo;Also show on the home page&rdquo;.</p>
      <div className="mt-6">
        {q.added && <p role="status" className={ok}>{q.added === "0" ? "Those activities are already in your list." : Number(q.added) > 1 ? `${q.added} activities added.` : "Activity added."}</p>}
        {q.saved && <p role="status" className={ok}>Changes saved.</p>}
        {q.deleted && <p role="status" className={ok}>Activity deleted.</p>}
        {q.error && <p role="alert" className={bad}>{errors[q.error] ?? "Something went wrong. Please try again."}</p>}
        {failed && <p role="alert" className={bad}>The database could not be reached.</p>}
        {!failed && list.length > 0 && onHome === 0 && <p role="status" className="mb-6 rounded-xl border border-gold-300 bg-gold-100 px-4 py-3 text-forest-900">Nothing is ticked for the home page, so the &ldquo;School life&rdquo; section there is hidden. Tick &ldquo;Also show on the home page&rdquo; on at least one activity to bring it back.</p>}
      </div>

      {!failed && list.length === 0 && (
        <div className="card mb-6 border-s-4 border-s-gold-500 p-6">
          <h2 className="text-xl font-semibold">The website is showing its four built-in activities</h2>
          <p className="mt-2 max-w-3xl text-muted">Morning assembly, Science &amp; STEM, Library &amp; ICT, and Sports &amp; co-curricular stay until you add your first activity here. To keep them and edit the wording, copy them into your list. They are copied in English; once you have your own list, visitors in every language see exactly what you type.</p>
          <form action={importBuiltinLife}><button className="btn btn-ghost mt-4">Copy the built-in activities into my list</button></form>
        </div>
      )}

      <form action="/admin/student-life/save" method="post" encType="multipart/form-data" className="card p-6">
        <h2 className="mb-4 text-xl font-semibold">Add an activity</h2>
        <Fields idp="new" uploads={uploads} />
        <button className="btn btn-primary mt-6">Add activity</button>
      </form>

      <h2 className="mt-10 text-2xl font-semibold">Your activities <span className="font-sans text-base font-normal text-muted">· {list.length} · {shown.length} shown · {onHome} on home page</span></h2>
      {list.length === 0 ? <p className="card mt-4 p-6 text-muted">None yet.</p> : (
        <ul className="mt-4 space-y-3">
          {list.map((a, i) => {
            const im = lifeImg(a.photo);
            return (
              <li key={a.id} className="card p-5">
                <div className="flex items-start gap-4">
                  {im ? <img src={im.src.replace("-1600.webp", "-800.webp")} alt="" className="h-16 w-24 shrink-0 rounded-lg object-cover" /> : <span className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-forest-900 text-xs font-semibold text-gold-300">No photo</span>}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-forest-950" dir="auto">{a.title}</p>
                    {a.body && <p className="mt-1 line-clamp-2 whitespace-pre-line text-muted" dir="auto">{a.body}</p>}
                    <p className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                      <span className="rounded-full bg-lime-100 px-2 py-0.5 text-forest-800">{cats[a.category] ?? a.category}</span>
                      {a.published && a.show_on_home && <span className="rounded-full bg-gold-100 px-2 py-0.5 text-gold-600">Home page</span>}
                      {!a.published && <span className="rounded-full bg-line px-2 py-0.5 text-muted">Hidden</span>}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <form action={reorderLife}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="dir" value="up" /><button disabled={i === 0} aria-label="Move up" className="h-9 w-9 rounded-full border border-line disabled:opacity-30">↑</button></form>
                    <form action={reorderLife}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="dir" value="down" /><button disabled={i === list.length - 1} aria-label="Move down" className="h-9 w-9 rounded-full border border-line disabled:opacity-30">↓</button></form>
                    <form action={removeLife}><input type="hidden" name="id" value={a.id} /><button aria-label={`Delete: ${a.title}`} className="h-9 w-9 rounded-full border border-red-200 text-red-700 hover:bg-red-50">✕</button></form>
                  </div>
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-semibold text-forest-700">Edit</summary>
                  <form action="/admin/student-life/save" method="post" encType="multipart/form-data" className="mt-4 border-t border-line pt-4">
                    <Fields a={a} idp={`l${a.id}`} uploads={uploads} />
                    <button className="mt-5 rounded-full bg-forest-800 px-5 py-2 text-sm font-semibold text-white hover:bg-forest-900">Save changes</button>
                  </form>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </AdminShell>
  );
}
