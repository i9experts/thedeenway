import Link from "next/link";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { uploadsConfigured } from "@/lib/uploads";
import { listAlumni, type Alum } from "@/lib/alumni";
import { ALUM_STATUSES, alumStatusLabel, type AlumStatus } from "@/lib/alumniShared";
import { CAMPUS_IDS, phoneDigits } from "@/lib/admissionsShared";
import en from "@/content/en";
import { changeAlumStatus, removeAlum, reorderAlum } from "../actions";

export const dynamic = "force-dynamic";

const errors: Record<string, string> = {
  name: "Please enter the person's name.",
  year: "Please enter a valid four-digit year, or leave it blank.",
  type: "Please use a JPG, PNG or WebP photo.",
  size: "That photo is larger than 5 MB. Please use a smaller one.",
  uploads: "Photo upload needs the Railway volume (UPLOAD_DIR). Until then, leave the photo blank.",
  consent: "This person registered without giving permission to appear on the website. Ask them first; they cannot be published until they agree.",
  missing: "That profile no longer exists.",
  read: "The form could not be read. Please try again.",
  setup: "The database is not connected.",
};
const tone: Record<AlumStatus, string> = { pending: "bg-gold-100 text-gold-600", published: "bg-lime-100 text-forest-800", hidden: "bg-line text-muted" };
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";
const when = (d: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Karachi" }).format(d);

function wa(phone: string, name: string) {
  let d = phoneDigits(phone);
  if (d.startsWith("0")) d = "92" + d.slice(1);
  return `https://wa.me/${d}?text=${encodeURIComponent(`Assalamu Alaikum ${name}. This is The Deenway School alumni office.`)}`;
}

function Fields({ a, idp, uploads }: { a?: Alum; idp: string; uploads: boolean }) {
  const blocked = a?.source === "self" && !a.consent;
  return (
    <>
      {a && <input type="hidden" name="id" value={a.id} />}
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${idp}-name`} className={label}>Name</label>
          <input id={`${idp}-name`} name="name" required maxLength={120} defaultValue={a?.name} dir="auto" className={input} />
        </div>
        <div>
          <label htmlFor={`${idp}-year`} className={label}>Year they left <span className="font-normal text-muted">(optional)</span></label>
          <input id={`${idp}-year`} name="gradYear" inputMode="numeric" maxLength={4} defaultValue={a?.grad_year ?? ""} placeholder="e.g. 2022" className={input} />
        </div>
        <div>
          <label htmlFor={`${idp}-campus`} className={label}>Campus</label>
          <select id={`${idp}-campus`} name="campus" defaultValue={a?.campus ?? ""} className={input}>
            <option value="">Not campus-specific</option>
            {CAMPUS_IDS.map((c) => <option key={c} value={c}>{en.campusNames[c]}</option>)}
          </select>
        </div>
      </div>
      <label htmlFor={`${idp}-now`} className={`${label} mt-4`}>What they are doing now</label>
      <input id={`${idp}-now`} name="now" maxLength={200} defaultValue={a?.now_text} dir="auto" placeholder="e.g. Studying medicine at Dow University" className={input} />
      <label htmlFor={`${idp}-story`} className={`${label} mt-4`}>Their story or message <span className="font-normal text-muted">(optional)</span></label>
      <textarea id={`${idp}-story`} name="story" rows={4} maxLength={1500} defaultValue={a?.story} dir="auto" placeholder="In their own words. Any language." className={input} />
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idp}-phone`} className={label}>Phone <span className="font-normal text-muted">(private, never shown)</span></label>
          <input id={`${idp}-phone`} name="phone" maxLength={20} defaultValue={a?.phone} className={input} />
        </div>
        <div>
          <label htmlFor={`${idp}-email`} className={label}>Email <span className="font-normal text-muted">(private, never shown)</span></label>
          <input id={`${idp}-email`} name="email" type="email" maxLength={160} defaultValue={a?.email} className={input} />
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idp}-photo`} className={label}>Photo <span className="font-normal text-muted">(optional)</span></label>
          <input id={`${idp}-photo`} name="photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={!uploads} className="mt-1.5 block w-full text-sm file:me-3 file:rounded-full file:border-0 file:bg-forest-800 file:px-4 file:py-2 file:font-semibold file:text-white disabled:opacity-50" />
          {!uploads && <p className="mt-1 text-sm text-muted">Needs the Railway volume (UPLOAD_DIR).</p>}
          {a?.photo && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="removePhoto" className="h-4 w-4 accent-[#156a3d]" /> Remove the current photo</label>}
        </div>
        <div>
          <label htmlFor={`${idp}-status`} className={label}>Where it shows</label>
          <select id={`${idp}-status`} name="status" defaultValue={a?.status ?? "published"} className={input}>
            {ALUM_STATUSES.filter((s) => s !== "pending" || a?.status === "pending").map((s) => <option key={s} value={s} disabled={s === "published" && blocked}>{alumStatusLabel[s]}</option>)}
          </select>
          <label className="mt-3 flex items-center gap-2.5">
            <input type="checkbox" name="featured" defaultChecked={a?.featured ?? false} className="h-4 w-4 accent-[#156a3d]" />
            <span className="font-semibold text-forest-900">Also feature on the home page</span>
          </label>
        </div>
      </div>
    </>
  );
}

export default async function AdminAlumni({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("enquiries"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  const filter = (ALUM_STATUSES as readonly string[]).includes(q.status ?? "") ? (q.status as AlumStatus) : undefined;
  let all: Alum[] = [];
  let failed = false;
  try {
    all = await listAlumni();
  } catch (e) {
    console.error(e);
    failed = true;
  }
  const list = filter ? all.filter((a) => a.status === filter) : all;
  const count = (s: AlumStatus) => all.filter((a) => a.status === s).length;
  const uploads = uploadsConfigured();
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";
  const chip = (active: boolean) => `rounded-full px-4 py-2 text-sm font-semibold ${active ? "bg-forest-800 text-white" : "border border-line bg-white hover:bg-cream"}`;

  return (
    <AdminShell signedIn tab="alumni">
      <h1 className="text-3xl font-semibold">Alumni</h1>
      <p className="mt-2 max-w-3xl text-muted">Former students shown on the Alumni page. People who register through the website arrive here as &ldquo;Waiting for review&rdquo; and are never shown until you publish them. Phone numbers and emails are for the school only and are never shown on the website. Only add someone yourself with their permission.</p>
      <div className="mt-6">
        {q.added && <p role="status" className={ok}>Profile added.</p>}
        {q.saved && <p role="status" className={ok}>Changes saved.</p>}
        {q.deleted && <p role="status" className={ok}>Profile deleted.</p>}
        {q.error && <p role="alert" className={bad}>{errors[q.error] ?? "Something went wrong. Please try again."}</p>}
        {failed && <p role="alert" className={bad}>The database could not be reached.</p>}
      </div>

      <details className="card p-6" open={all.length === 0}>
        <summary className="cursor-pointer text-xl font-semibold text-forest-900">Add an alumni profile</summary>
        <form action="/admin/alumni/save" method="post" encType="multipart/form-data" className="mt-5">
          <Fields idp="new" uploads={uploads} />
          <button className="btn btn-primary mt-6">Add profile</button>
        </form>
      </details>

      <div className="mt-10 flex flex-wrap items-center gap-2">
        <Link href="/admin/alumni" className={chip(!filter)}>All · {all.length}</Link>
        {ALUM_STATUSES.map((s) => <Link key={s} href={`/admin/alumni?status=${s}`} className={chip(filter === s)}>{alumStatusLabel[s]} · {count(s)}</Link>)}
      </div>

      {list.length === 0 ? (
        <p className="card mt-4 p-8 text-center text-muted">{filter ? "Nothing here." : "No alumni yet. Add a profile above, or share the Alumni page so former students can register."}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {list.map((a, i) => {
            const blocked = a.source === "self" && !a.consent;
            return (
              <li key={a.id} className={`card p-5 ${a.status === "pending" ? "border-s-4 border-s-gold-500" : ""}`}>
                <div className="flex items-start gap-4">
                  {a.photo ? <img src={a.photo} alt="" className="h-14 w-14 shrink-0 rounded-full object-cover object-top" /> : <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-forest-900 font-display text-xl font-semibold text-gold-300" aria-hidden="true">{a.name.trim()[0]}</span>}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-forest-950" dir="auto">{a.name}</p>
                    <p className="text-sm text-muted">{[a.grad_year ? `Left ${a.grad_year}` : "", a.campus ? en.campusNames[a.campus as keyof typeof en.campusNames] : "", a.source === "self" ? `Registered on the website, ${when(a.created_at)}` : "Added by staff"].filter(Boolean).join(" · ")}</p>
                    {a.now_text && <p className="mt-2 font-semibold text-gold-600" dir="auto">{a.now_text}</p>}
                    {a.story && <p className="mt-1 line-clamp-3 whitespace-pre-line text-muted" dir="auto">{a.story}</p>}
                    <p className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                      <span className={`rounded-full px-2 py-0.5 ${tone[a.status]}`}>{alumStatusLabel[a.status]}</span>
                      {a.status === "published" && a.featured && <span className="rounded-full bg-gold-100 px-2 py-0.5 text-gold-600">Home page</span>}
                      {blocked && <span className="rounded-full bg-red-50 px-2 py-0.5 text-red-700">No permission to show publicly</span>}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {!filter && <form action={reorderAlum}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="dir" value="up" /><button disabled={i === 0} aria-label="Move up" className="h-9 w-9 rounded-full border border-line disabled:opacity-30">↑</button></form>}
                    {!filter && <form action={reorderAlum}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="dir" value="down" /><button disabled={i === list.length - 1} aria-label="Move down" className="h-9 w-9 rounded-full border border-line disabled:opacity-30">↓</button></form>}
                    <form action={removeAlum}><input type="hidden" name="id" value={a.id} /><button aria-label={`Delete ${a.name}`} className="h-9 w-9 rounded-full border border-red-200 text-red-700 hover:bg-red-50">✕</button></form>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {a.status !== "published" && !blocked && <form action={changeAlumStatus}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="status" value="published" /><button className="rounded-full bg-forest-800 px-4 py-2 text-sm font-semibold text-white hover:bg-forest-900">Publish on the website</button></form>}
                  {a.status !== "hidden" && <form action={changeAlumStatus}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="status" value="hidden" /><button className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-cream">{a.status === "pending" ? "Keep private" : "Hide"}</button></form>}
                  {a.phone && <a href={wa(a.phone, a.name)} target="_blank" rel="noopener" className="rounded-full bg-[#1f8a4c] px-4 py-2 text-sm font-semibold text-white hover:bg-forest-700">WhatsApp</a>}
                  {a.phone && <a href={`tel:${a.phone}`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-cream">Call {a.phone}</a>}
                  {a.email && <a href={`mailto:${a.email}`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-cream">Email {a.email}</a>}
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-semibold text-forest-700">Edit</summary>
                  <form action="/admin/alumni/save" method="post" encType="multipart/form-data" className="mt-4 border-t border-line pt-4">
                    <Fields a={a} idp={`a${a.id}`} uploads={uploads} />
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
