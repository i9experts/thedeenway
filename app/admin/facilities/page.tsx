import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { uploadsConfigured } from "@/lib/uploads";
import { listFacilities, type Facility } from "@/lib/facilities";
import { lifeImg } from "@/lib/lifeShared";
import { CAMPUS_IDS } from "@/lib/admissionsShared";
import { SITE_PHOTOS } from "@/lib/newsShared";
import en from "@/content/en";
import { importBuiltinFacilities, removeFacility, reorderFacility } from "../actions";

export const dynamic = "force-dynamic";

const errors: Record<string, string> = {
  title: "Please enter a name for the facility.",
  type: "Please use a JPG, PNG or WebP photo.",
  size: "That photo is larger than 5 MB. Please use a smaller one.",
  uploads: "Photo upload needs the Railway volume (UPLOAD_DIR). Until then, choose one of the website's photos.",
  missing: "That facility no longer exists.",
  read: "The form could not be read. Please try again.",
  setup: "The database is not connected.",
};
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";
const campusName = (c: string | null) => (c ? en.campusNames[c as keyof typeof en.campusNames] ?? c : "All campuses");

function Fields({ a, idp, uploads }: { a?: Facility; idp: string; uploads: boolean }) {
  return (
    <>
      {a && <input type="hidden" name="id" value={a.id} />}
      <div className="grid gap-4 sm:grid-cols-[1fr_16rem]">
        <div>
          <label htmlFor={`${idp}-title`} className={label}>Facility</label>
          <input id={`${idp}-title`} name="title" required maxLength={120} defaultValue={a?.title} dir="auto" placeholder="e.g. Prayer hall" className={input} />
        </div>
        <div>
          <label htmlFor={`${idp}-campus`} className={label}>Where it is</label>
          <select id={`${idp}-campus`} name="campus" defaultValue={a?.campus ?? ""} className={input}>
            <option value="">All campuses</option>
            {CAMPUS_IDS.map((c) => <option key={c} value={c}>{en.campusNames[c]} only</option>)}
          </select>
        </div>
      </div>
      <label htmlFor={`${idp}-body`} className={`${label} mt-4`}>Description</label>
      <textarea id={`${idp}-body`} name="body" rows={3} maxLength={800} defaultValue={a?.body} dir="auto" placeholder="What it offers students. Any language." className={input} />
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
      <label className="mt-4 flex items-center gap-2.5">
        <input type="checkbox" name="published" defaultChecked={a ? a.published : true} className="h-4 w-4 accent-[#156a3d]" />
        <span className="font-semibold text-forest-900">Show on the website</span>
      </label>
    </>
  );
}

export default async function AdminFacilities({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("content"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  let list: Facility[] = [];
  let failed = false;
  try {
    list = await listFacilities();
  } catch (e) {
    console.error(e);
    failed = true;
  }
  const uploads = uploadsConfigured();
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";

  return (
    <AdminShell signedIn tab="facilities">
      <h1 className="text-3xl font-semibold">Facilities</h1>
      <p className="mt-2 max-w-3xl text-muted">Classrooms, labs, libraries, prayer halls, play areas and other facilities shown on the Facilities page. The first four in this list also appear on the About page. Mark a facility for one campus if only that campus has it; visitors can then filter by campus.</p>
      <div className="mt-6">
        {q.added && <p role="status" className={ok}>{q.added === "0" ? "Those facilities are already in your list." : Number(q.added) > 1 ? `${q.added} facilities added.` : "Facility added."}</p>}
        {q.saved && <p role="status" className={ok}>Changes saved.</p>}
        {q.deleted && <p role="status" className={ok}>Facility deleted.</p>}
        {q.error && <p role="alert" className={bad}>{errors[q.error] ?? "Something went wrong. Please try again."}</p>}
        {failed && <p role="alert" className={bad}>The database could not be reached.</p>}
      </div>

      {!failed && list.length === 0 && (
        <div className="card mb-6 border-s-4 border-s-gold-500 p-6">
          <h2 className="text-xl font-semibold">The website is showing its four built-in facilities</h2>
          <p className="mt-2 max-w-3xl text-muted">Modern classrooms, Science &amp; technology labs, Library &amp; ICT, and Student common areas stay until you add your first facility here. To keep them and edit the wording, copy them into your list. They are copied in English; once you have your own list, visitors in every language see exactly what you type.</p>
          <form action={importBuiltinFacilities}><button className="btn btn-ghost mt-4">Copy the built-in facilities into my list</button></form>
        </div>
      )}

      <form action="/admin/facilities/save" method="post" encType="multipart/form-data" className="card p-6">
        <h2 className="mb-4 text-xl font-semibold">Add a facility</h2>
        <Fields idp="new" uploads={uploads} />
        <button className="btn btn-primary mt-6">Add facility</button>
      </form>

      <h2 className="mt-10 text-2xl font-semibold">Your facilities <span className="font-sans text-base font-normal text-muted">· {list.length} · {list.filter((a) => a.published).length} shown</span></h2>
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
                      <span className="rounded-full bg-lime-100 px-2 py-0.5 text-forest-800">{campusName(a.campus)}</span>
                      {!a.published && <span className="rounded-full bg-line px-2 py-0.5 text-muted">Hidden</span>}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <form action={reorderFacility}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="dir" value="up" /><button disabled={i === 0} aria-label="Move up" className="h-9 w-9 rounded-full border border-line disabled:opacity-30">↑</button></form>
                    <form action={reorderFacility}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="dir" value="down" /><button disabled={i === list.length - 1} aria-label="Move down" className="h-9 w-9 rounded-full border border-line disabled:opacity-30">↓</button></form>
                    <form action={removeFacility}><input type="hidden" name="id" value={a.id} /><button aria-label={`Delete: ${a.title}`} className="h-9 w-9 rounded-full border border-red-200 text-red-700 hover:bg-red-50">✕</button></form>
                  </div>
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-semibold text-forest-700">Edit</summary>
                  <form action="/admin/facilities/save" method="post" encType="multipart/form-data" className="mt-4 border-t border-line pt-4">
                    <Fields a={a} idp={`f${a.id}`} uploads={uploads} />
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
