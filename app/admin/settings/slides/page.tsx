import Link from "next/link";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { uploadsConfigured } from "@/lib/uploads";
import { listSlides, slideLive, type Slide } from "@/lib/slides";
import { lifeImg } from "@/lib/lifeShared";
import { SITE_PHOTOS } from "@/lib/newsShared";
import { importBuiltinSlides, removeSlide, reorderSlide } from "../actions";

export const dynamic = "force-dynamic";

const errors: Record<string, string> = {
  title: "Please enter a headline.",
  link: "Every slide needs a button: its wording, and where it goes. The link must be a page on this site (like /admissions) or a full https:// address.",
  date: "Please choose a valid date.",
  photo: "Please upload a photo or choose one of the website's photos.",
  type: "Please use a JPG, PNG or WebP photo.",
  size: "That photo is larger than 5 MB. Please use a smaller one.",
  uploads: "Photo upload needs the Railway volume (UPLOAD_DIR). Until then, choose one of the website's photos.",
  missing: "That slide no longer exists.",
  read: "The form could not be read. Please try again.",
  setup: "The database is not connected.",
};
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";
const opt = <span className="font-normal text-muted">(optional)</span>;

function Fields({ a, idp, uploads }: { a?: Slide; idp: string; uploads: boolean }) {
  return (
    <>
      {a && <input type="hidden" name="id" value={a.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idp}-eyebrow`} className={label}>Small line above the headline {opt}</label>
          <input id={`${idp}-eyebrow`} name="eyebrow" maxLength={80} defaultValue={a?.eyebrow} dir="auto" placeholder="e.g. Admissions open 2027–28" className={input} />
        </div>
        <div>
          <label htmlFor={`${idp}-title`} className={label}>Headline</label>
          <input id={`${idp}-title`} name="title" required maxLength={90} defaultValue={a?.title} dir="auto" placeholder="Short and strong: 4 to 8 words" className={input} />
        </div>
      </div>
      <label htmlFor={`${idp}-body`} className={`${label} mt-4`}>Sentence under the headline {opt}</label>
      <input id={`${idp}-body`} name="body" maxLength={220} defaultValue={a?.body} dir="auto" className={input} />
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${idp}-cta`} className={label}>Button wording</label>
          <input id={`${idp}-cta`} name="cta" required maxLength={40} defaultValue={a?.cta} dir="auto" placeholder="e.g. Apply now" className={input} />
        </div>
        <div>
          <label htmlFor={`${idp}-href`} className={label}>Button goes to</label>
          <input id={`${idp}-href`} name="href" required maxLength={300} defaultValue={a?.href} placeholder="/admissions/apply" className={input} />
        </div>
        <div>
          <label htmlFor={`${idp}-until`} className={label}>Stop showing after {opt}</label>
          <input id={`${idp}-until`} name="until" type="date" defaultValue={a?.until ?? ""} className={input} />
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idp}-photo`} className={label}>Upload a photo</label>
          <input id={`${idp}-photo`} name="photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={!uploads} className="mt-1.5 block w-full text-sm file:me-3 file:rounded-full file:border-0 file:bg-forest-800 file:px-4 file:py-2 file:font-semibold file:text-white disabled:opacity-50" />
          <p className="mt-1 text-sm text-muted">{uploads ? "A wide landscape photo, at least 1600 pixels across." : "Needs the Railway volume (UPLOAD_DIR)."}</p>
        </div>
        <div>
          <label htmlFor={`${idp}-site`} className={label}>…or use one of the website&apos;s photos</label>
          <select id={`${idp}-site`} name="sitePhoto" defaultValue="" className={input}>
            <option value="">{a ? "Keep the current photo" : "Choose a photo"}</option>
            {SITE_PHOTOS.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>
      <label className="mt-4 flex items-center gap-2.5">
        <input type="checkbox" name="published" defaultChecked={a ? a.published : true} className="h-4 w-4 accent-[#156a3d]" />
        <span className="font-semibold text-forest-900">Show this slide</span>
      </label>
    </>
  );
}

export default async function AdminSlides({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("settings"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  let list: Slide[] = [];
  let failed = false;
  try {
    list = await listSlides();
  } catch (e) {
    console.error(e);
    failed = true;
  }
  const uploads = uploadsConfigured();
  const live = list.filter((s) => slideLive(s)).length;
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";

  return (
    <AdminShell signedIn tab="settings">
      <p className="text-sm"><Link href="/admin/settings" className="font-semibold text-forest-700 hover:underline">← Settings</Link></p>
      <h1 className="mt-2 text-3xl font-semibold">Hero slides</h1>
      <p className="mt-2 max-w-3xl text-muted">The large sliding banner at the top of the home page. Three to five slides work best. Give a slide a &ldquo;stop showing after&rdquo; date when it advertises an event, and it will retire itself.</p>
      <div className="mt-6">
        {q.added && <p role="status" className={ok}>{q.added === "0" ? "Those slides are already in your list." : Number(q.added) > 1 ? `${q.added} slides added.` : "Slide added."}</p>}
        {q.saved && <p role="status" className={ok}>Changes saved.</p>}
        {q.deleted && <p role="status" className={ok}>Slide deleted.</p>}
        {q.error && <p role="alert" className={bad}>{errors[q.error] ?? "Something went wrong. Please try again."}</p>}
        {failed && <p role="alert" className={bad}>The database could not be reached.</p>}
        {!failed && list.length > 0 && live === 0 && <p role="status" className="mb-6 rounded-xl border border-gold-300 bg-gold-100 px-4 py-3 text-forest-900">None of your slides is showing (all are switched off or past their date), so the home page is using its built-in slides.</p>}
      </div>

      {!failed && list.length === 0 && (
        <div className="card mb-6 border-s-4 border-s-gold-500 p-6">
          <h2 className="text-xl font-semibold">The home page is showing its built-in slides</h2>
          <p className="mt-2 max-w-3xl text-muted">They stay until you add your first slide here. To keep them and edit the wording, copy them into your list. They are copied in English; once you have your own slides, visitors in every language see exactly what you type. The Students Performance Day slide is copied with a stop date of 19 December 2026.</p>
          <form action={importBuiltinSlides}><button className="btn btn-ghost mt-4">Copy the built-in slides into my list</button></form>
        </div>
      )}

      <form action="/admin/settings/slides/save" method="post" encType="multipart/form-data" className="card p-6">
        <h2 className="mb-4 text-xl font-semibold">Add a slide</h2>
        <Fields idp="new" uploads={uploads} />
        <button className="btn btn-primary mt-6">Add slide</button>
      </form>

      <h2 className="mt-10 text-2xl font-semibold">Your slides <span className="font-sans text-base font-normal text-muted">· {list.length} · {live} showing</span></h2>
      {list.length === 0 ? <p className="card mt-4 p-6 text-muted">None yet.</p> : (
        <ul className="mt-4 space-y-3">
          {list.map((a, i) => {
            const im = lifeImg(a.photo);
            const expired = a.published && !slideLive(a);
            return (
              <li key={a.id} className="card p-5">
                <div className="flex items-start gap-4">
                  {im && <img src={im.src.replace("-1600.webp", "-800.webp")} alt="" className="h-16 w-28 shrink-0 rounded-lg object-cover" />}
                  <div className="min-w-0 flex-1">
                    {a.eyebrow && <p className="text-sm font-semibold text-gold-600" dir="auto">{a.eyebrow}</p>}
                    <p className="font-semibold text-forest-950" dir="auto">{a.title}</p>
                    {a.body && <p className="mt-1 line-clamp-2 text-muted" dir="auto">{a.body}</p>}
                    <p className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                      <span className="rounded-full bg-lime-100 px-2 py-0.5 text-forest-800" dir="auto">{a.cta} → {a.href}</span>
                      {a.until && !expired && <span className="rounded-full bg-gold-100 px-2 py-0.5 text-gold-600">Until {a.until}</span>}
                      {expired && <span className="rounded-full bg-red-50 px-2 py-0.5 text-red-700">Ended {a.until}</span>}
                      {!a.published && <span className="rounded-full bg-line px-2 py-0.5 text-muted">Switched off</span>}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <form action={reorderSlide}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="dir" value="up" /><button disabled={i === 0} aria-label="Move up" className="h-9 w-9 rounded-full border border-line disabled:opacity-30">↑</button></form>
                    <form action={reorderSlide}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="dir" value="down" /><button disabled={i === list.length - 1} aria-label="Move down" className="h-9 w-9 rounded-full border border-line disabled:opacity-30">↓</button></form>
                    <form action={removeSlide}><input type="hidden" name="id" value={a.id} /><button aria-label={`Delete: ${a.title}`} className="h-9 w-9 rounded-full border border-red-200 text-red-700 hover:bg-red-50">✕</button></form>
                  </div>
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-semibold text-forest-700">Edit</summary>
                  <form action="/admin/settings/slides/save" method="post" encType="multipart/form-data" className="mt-4 border-t border-line pt-4">
                    <Fields a={a} idp={`s${a.id}`} uploads={uploads} />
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
