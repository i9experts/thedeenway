import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { listPhotos, type Photo } from "@/lib/gallery";
import { uploadsConfigured } from "@/lib/uploads";
import { importSitePhotos, removePhoto, reorderPhoto, savePhoto } from "../actions";

export const dynamic = "force-dynamic";

const errors: Record<string, string> = {
  setup: "Photo upload needs the Railway volume: add a volume mounted at /data and the variable UPLOAD_DIR = /data/uploads.",
  size: "That upload is too large. Choose fewer photos at a time.",
  read: "The upload was interrupted. Please try again.",
  missing: "Please choose at least one photo.",
  count: "Please upload at most 30 photos at a time.",
};
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";

export default async function AdminGallery({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("content"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  const uploads = uploadsConfigured();
  let photos: Photo[] = [];
  let failed = false;
  try {
    photos = await listPhotos();
  } catch (e) {
    console.error(e);
    failed = true;
  }
  const albums = Array.from(new Set(photos.map((p) => p.album).filter(Boolean))).sort();
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";

  return (
    <AdminShell signedIn tab="gallery">
      <h1 className="text-3xl font-semibold">Photo gallery</h1>
      <p className="mt-2 max-w-3xl text-muted">Photos shown on the Gallery page and in the home-page gallery section. Only upload photos the school has permission to publish, in line with each family&apos;s media consent.</p>
      <div className="mt-6">
        {q.added && <p role="status" className={ok}>{q.added === "1" ? "1 photo added." : `${q.added} photos added.`}{q.skipped ? ` ${q.skipped} file(s) were skipped: use JPG, PNG or WebP up to 15 MB each.` : ""}</p>}
        {q.saved && <p role="status" className={ok}>Changes saved.</p>}
        {q.deleted && <p role="status" className={ok}>Photo removed.</p>}
        {q.error && <p role="alert" className={bad}>{errors[q.error] ?? "That did not work. Please try again."}</p>}
        {failed && <p role="alert" className={bad}>The database could not be reached.</p>}
      </div>

      <datalist id="albums">{albums.map((a) => <option key={a} value={a} />)}</datalist>

      <form action="/admin/gallery/upload" method="post" encType="multipart/form-data" className="card p-6">
        <h2 className="text-xl font-semibold">Upload photos</h2>
        {uploads ? (
          <>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="photos" className={label}>Photos</label>
                <input id="photos" name="photos" type="file" multiple required accept="image/jpeg,image/png,image/webp" className="mt-1.5 block w-full text-sm file:me-3 file:rounded-full file:border-0 file:bg-forest-800 file:px-4 file:py-2 file:font-semibold file:text-white" />
                <p className="mt-1 text-xs text-muted">Choose up to 30 at once (JPG, PNG or WebP, up to 15 MB each). They are resized automatically.</p>
              </div>
              <div>
                <label htmlFor="album" className={label}>Album <span className="font-normal text-muted">(optional)</span></label>
                <input id="album" name="album" list="albums" maxLength={60} placeholder="e.g. Sports Day 2026" className={input} />
              </div>
              <div>
                <label htmlFor="caption" className={label}>Caption <span className="font-normal text-muted">(optional, single photo)</span></label>
                <input id="caption" name="caption" maxLength={200} className={input} />
              </div>
            </div>
            <label className="mt-4 flex items-center gap-2.5">
              <input type="checkbox" name="showOnHome" defaultChecked className="h-4 w-4 accent-[#156a3d]" />
              <span className="font-semibold text-forest-900">Also show on the home page</span>
            </label>
            <button className="btn btn-primary mt-6">Upload</button>
          </>
        ) : (
          <ol className="mt-4 list-decimal space-y-1.5 ps-5 text-muted">
            <li>In Railway, open the <b>thedeenway</b> service → <b>Settings</b> → <b>Volumes</b> → add a volume mounted at <code className="rounded bg-cream px-1">/data</code>.</li>
            <li>In <b>Variables</b>, add <code className="rounded bg-cream px-1">UPLOAD_DIR</code> = <code className="rounded bg-cream px-1">/data/uploads</code>.</li>
            <li>After the redeploy, the upload form appears here.</li>
          </ol>
        )}
      </form>

      <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-2xl font-semibold">Photos <span className="font-sans text-base font-normal text-muted">· {photos.length} · {photos.filter((p) => p.show_on_home).length} on the home page</span></h2>
        <form action={importSitePhotos}>
          <button className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:bg-cream">Add the 17 school photos already on the website</button>
        </form>
      </div>
      {photos.length === 0 ? (
        <p className="card mt-4 p-6 text-muted">No photos yet. Until you add some, the website&apos;s gallery shows the 17 school photos already on the site.</p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {photos.map((p, i) => (
            <li key={p.id} className="card overflow-hidden">
              <img src={p.thumb} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <form action={savePhoto} className="space-y-2 p-3">
                <input type="hidden" name="id" value={p.id} />
                <input name="album" list="albums" defaultValue={p.album} maxLength={60} placeholder="Album" aria-label="Album" className="block w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm" />
                <input name="caption" defaultValue={p.caption} maxLength={200} placeholder="Caption" aria-label="Caption" className="block w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm" />
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="showOnHome" defaultChecked={p.show_on_home} className="h-4 w-4 accent-[#156a3d]" /> Home page</label>
                  <button className="rounded-full bg-forest-800 px-3 py-1 text-sm font-semibold text-white hover:bg-forest-900">Save</button>
                </div>
              </form>
              <div className="flex items-center justify-between border-t border-line px-3 py-2">
                <div className="flex gap-1.5">
                  <form action={reorderPhoto}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="dir" value="up" /><button disabled={i === 0} aria-label="Move earlier" className="h-8 w-8 rounded-full border border-line disabled:opacity-30">←</button></form>
                  <form action={reorderPhoto}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="dir" value="down" /><button disabled={i === photos.length - 1} aria-label="Move later" className="h-8 w-8 rounded-full border border-line disabled:opacity-30">→</button></form>
                </div>
                <form action={removePhoto}><input type="hidden" name="id" value={p.id} /><button aria-label="Delete photo" className="h-8 w-8 rounded-full border border-red-200 text-red-700 hover:bg-red-50">✕</button></form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
