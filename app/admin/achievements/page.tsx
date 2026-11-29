import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { uploadsConfigured } from "@/lib/uploads";
import { listAchievements, type Achievement } from "@/lib/achievements";
import { ACH_CATS, achievementsText, monthYear } from "@/lib/achievementsShared";
import { CAMPUS_IDS } from "@/lib/admissionsShared";
import { todayKarachi } from "@/lib/newsShared";
import en from "@/content/en";
import { removeAchievement } from "../actions";

export const dynamic = "force-dynamic";

const cats = achievementsText.en.categories;
const errors: Record<string, string> = {
  title: "Please enter a title.",
  date: "Please choose a valid date that is not in the future.",
  type: "Please use a JPG, PNG or WebP photo.",
  size: "That photo is larger than 5 MB. Please use a smaller one.",
  uploads: "Photo upload needs the Railway volume (UPLOAD_DIR). Until then, leave the photo blank.",
  missing: "That achievement no longer exists.",
  read: "The form could not be read. Please try again.",
  setup: "The database is not connected.",
};
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";

function Fields({ a, idp, uploads, today }: { a?: Achievement; idp: string; uploads: boolean; today: string }) {
  return (
    <>
      {a && <input type="hidden" name="id" value={a.id} />}
      <label htmlFor={`${idp}-title`} className={label}>Title</label>
      <input id={`${idp}-title`} name="title" required maxLength={160} defaultValue={a?.title} dir="auto" placeholder="e.g. First position in the inter-school Qirat competition" className={input} />
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${idp}-cat`} className={label}>Category</label>
          <select id={`${idp}-cat`} name="category" defaultValue={a?.category ?? "academic"} className={input}>
            {ACH_CATS.map((c) => <option key={c} value={c}>{cats[c]}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${idp}-day`} className={label}>Date</label>
          <input id={`${idp}-day`} name="day" type="date" required max={today} defaultValue={a?.day ?? today} className={input} />
        </div>
        <div>
          <label htmlFor={`${idp}-campus`} className={label}>Campus</label>
          <select id={`${idp}-campus`} name="campus" defaultValue={a?.campus ?? ""} className={input}>
            <option value="">Whole school</option>
            {CAMPUS_IDS.map((c) => <option key={c} value={c}>{en.campusNames[c]}</option>)}
          </select>
        </div>
      </div>
      <label htmlFor={`${idp}-who`} className={`${label} mt-4`}>Who achieved it <span className="font-normal text-muted">(optional)</span></label>
      <input id={`${idp}-who`} name="who" maxLength={160} defaultValue={a?.who} dir="auto" placeholder="e.g. Ayesha Khan, Grade 7 — or Grade 5 team" className={input} />
      <label htmlFor={`${idp}-detail`} className={`${label} mt-4`}>Details <span className="font-normal text-muted">(optional)</span></label>
      <textarea id={`${idp}-detail`} name="detail" rows={3} maxLength={1500} defaultValue={a?.detail} dir="auto" placeholder="A sentence or two about what happened. Any language." className={input} />
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idp}-photo`} className={label}>Photo <span className="font-normal text-muted">(optional)</span></label>
          <input id={`${idp}-photo`} name="photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={!uploads} className="mt-1.5 block w-full text-sm file:me-3 file:rounded-full file:border-0 file:bg-forest-800 file:px-4 file:py-2 file:font-semibold file:text-white disabled:opacity-50" />
          {!uploads && <p className="mt-1 text-sm text-muted">Needs the Railway volume (UPLOAD_DIR).</p>}
          {a?.photo && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="removePhoto" className="h-4 w-4 accent-[#156a3d]" /> Remove the current photo</label>}
        </div>
        <div className="flex flex-col justify-end gap-2">
          <label className="flex items-center gap-2.5">
            <input type="checkbox" name="published" defaultChecked={a ? a.published : true} className="h-4 w-4 accent-[#156a3d]" />
            <span className="font-semibold text-forest-900">Show on the website</span>
          </label>
          <label className="flex items-center gap-2.5">
            <input type="checkbox" name="featured" defaultChecked={a?.featured ?? false} className="h-4 w-4 accent-[#156a3d]" />
            <span className="font-semibold text-forest-900">Also feature on the home page</span>
          </label>
        </div>
      </div>
    </>
  );
}

export default async function AdminAchievements({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("content"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  let list: Achievement[] = [];
  let failed = false;
  try {
    list = await listAchievements();
  } catch (e) {
    console.error(e);
    failed = true;
  }
  const uploads = uploadsConfigured();
  const today = todayKarachi();
  const shown = list.filter((a) => a.published);
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";

  return (
    <AdminShell signedIn tab="achievements">
      <h1 className="text-3xl font-semibold">Achievements</h1>
      <p className="mt-2 max-w-3xl text-muted">Results, awards and milestones shown on the Achievements page, newest first. The home page shows up to six that you tick &ldquo;Also feature on the home page&rdquo;. Only name a student with their family&apos;s permission.</p>
      <div className="mt-6">
        {q.added && <p role="status" className={ok}>Achievement added.</p>}
        {q.saved && <p role="status" className={ok}>Changes saved.</p>}
        {q.deleted && <p role="status" className={ok}>Achievement deleted.</p>}
        {q.error && <p role="alert" className={bad}>{errors[q.error] ?? "Something went wrong. Please try again."}</p>}
        {failed && <p role="alert" className={bad}>The database could not be reached.</p>}
      </div>

      <form action="/admin/achievements/save" method="post" encType="multipart/form-data" className="card p-6">
        <h2 className="mb-4 text-xl font-semibold">Add an achievement</h2>
        <Fields idp="new" uploads={uploads} today={today} />
        <button className="btn btn-primary mt-6">Add achievement</button>
      </form>

      <h2 className="mt-10 text-2xl font-semibold">On file <span className="font-sans text-base font-normal text-muted">· {list.length} · {shown.length} shown · {shown.filter((a) => a.featured).length} on home page</span></h2>
      {list.length === 0 ? <p className="card mt-4 p-6 text-muted">None yet. The Achievements page shows a &ldquo;coming soon&rdquo; message until you add one.</p> : (
        <ul className="mt-4 space-y-3">
          {list.map((a) => (
            <li key={a.id} className="card p-5">
              <div className="flex items-start gap-4">
                {a.photo ? <img src={a.photo} alt="" className="h-16 w-24 shrink-0 rounded-lg object-cover" /> : <span className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-forest-900 text-xs font-semibold text-gold-300">No photo</span>}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-forest-950" dir="auto">{a.title}</p>
                  <p className="text-sm text-muted" dir="auto">{[monthYear(a.day, "en"), a.who, a.campus ? en.campusNames[a.campus as keyof typeof en.campusNames] : ""].filter(Boolean).join(" · ")}</p>
                  {a.detail && <p className="mt-1 line-clamp-2 whitespace-pre-line text-muted" dir="auto">{a.detail}</p>}
                  <p className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded-full bg-lime-100 px-2 py-0.5 text-forest-800">{cats[a.category] ?? a.category}</span>
                    {a.published && a.featured && <span className="rounded-full bg-gold-100 px-2 py-0.5 text-gold-600">Home page</span>}
                    {!a.published && <span className="rounded-full bg-line px-2 py-0.5 text-muted">Hidden</span>}
                  </p>
                </div>
                <form action={removeAchievement}><input type="hidden" name="id" value={a.id} /><button aria-label={`Delete: ${a.title}`} className="h-9 w-9 rounded-full border border-red-200 text-red-700 hover:bg-red-50">✕</button></form>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-semibold text-forest-700">Edit</summary>
                <form action="/admin/achievements/save" method="post" encType="multipart/form-data" className="mt-4 border-t border-line pt-4">
                  <Fields a={a} idp={`a${a.id}`} uploads={uploads} today={today} />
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
