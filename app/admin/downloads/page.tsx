import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { listDocs, type Doc } from "@/lib/downloads";
import { DOC_CATEGORIES, downloadsText, sizeLabel } from "@/lib/downloadsShared";
import { uploadsConfigured } from "@/lib/uploads";
import { importBuiltinDocs, removeDoc, reorderDoc, saveDoc } from "../actions";

export const dynamic = "force-dynamic";

const cats = downloadsText.en.categories;
const errors: Record<string, string> = {
  setup: "Document upload needs the Railway volume: add a volume mounted at /data and the variable UPLOAD_DIR = /data/uploads.",
  required: "Please choose a file and enter a title.",
  type: "Please upload a PDF, Word (.docx), Excel (.xlsx) or PowerPoint (.pptx) file.",
  size: "That file is larger than 25 MB. Please use a smaller one.",
  read: "The upload was interrupted. Please try again.",
};
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";

function Meta({ d, idp }: { d?: Doc; idp: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="sm:col-span-2">
        <label htmlFor={`${idp}-title`} className={label}>Title</label>
        <input id={`${idp}-title`} name="title" required maxLength={160} defaultValue={d?.title} placeholder="e.g. Fee Structure 2026–27" className={input} />
      </div>
      <div>
        <label htmlFor={`${idp}-cat`} className={label}>Category</label>
        <select id={`${idp}-cat`} name="category" defaultValue={d?.category ?? "parents"} className={input}>
          {DOC_CATEGORIES.map((c) => <option key={c} value={c}>{cats[c]}</option>)}
        </select>
      </div>
      <div className="sm:col-span-3">
        <label htmlFor={`${idp}-desc`} className={label}>Short description <span className="font-normal text-muted">(optional)</span></label>
        <input id={`${idp}-desc`} name="description" maxLength={300} defaultValue={d?.description} className={input} />
      </div>
      <label className="flex items-center gap-2.5 sm:col-span-3">
        <input type="checkbox" name="published" defaultChecked={d ? d.published : true} className="h-4 w-4 accent-[#156a3d]" />
        <span className="font-semibold text-forest-900">Show on the website</span>
      </label>
    </div>
  );
}

export default async function AdminDownloads({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("content"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  const uploads = uploadsConfigured();
  let docs: Doc[] = [];
  let failed = false;
  try {
    docs = await listDocs();
  } catch (e) {
    console.error(e);
    failed = true;
  }
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";

  return (
    <AdminShell signedIn tab="downloads">
      <h1 className="text-3xl font-semibold">Downloads</h1>
      <p className="mt-2 max-w-3xl text-muted">Documents parents can download from the Downloads page, the Admissions and Parents pages and the home page. Anything uploaded here is public, so do not upload documents containing personal information.</p>
      <div className="mt-6">
        {q.added && <p role="status" className={ok}>{q.added === "1" ? "Document added." : `${q.added} documents added.`}</p>}
        {q.saved && <p role="status" className={ok}>Changes saved.</p>}
        {q.deleted && <p role="status" className={ok}>Document removed.</p>}
        {q.error && <p role="alert" className={bad}>{errors[q.error] ?? "That did not work. Please try again."}</p>}
        {failed && <p role="alert" className={bad}>The database could not be reached.</p>}
      </div>

      <form action="/admin/downloads/upload" method="post" encType="multipart/form-data" className="card p-6">
        <h2 className="text-xl font-semibold">Upload a document</h2>
        {uploads ? (
          <>
            <label htmlFor="file" className={`${label} mt-4`}>File</label>
            <input id="file" name="file" type="file" required accept=".pdf,.docx,.xlsx,.pptx" className="mt-1.5 block w-full text-sm file:me-3 file:rounded-full file:border-0 file:bg-forest-800 file:px-4 file:py-2 file:font-semibold file:text-white" />
            <p className="mb-4 mt-1 text-xs text-muted">PDF, Word (.docx), Excel (.xlsx) or PowerPoint (.pptx), up to 25 MB. PDF is best for parents on phones.</p>
            <Meta idp="new" />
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
        <h2 className="text-2xl font-semibold">Documents <span className="font-sans text-base font-normal text-muted">· {docs.length}</span></h2>
        <form action={importBuiltinDocs}>
          <button className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:bg-cream">Add the 4 documents already on the website</button>
        </form>
      </div>
      {docs.length === 0 ? (
        <p className="card mt-4 p-6 text-muted">Nothing added yet. Until you add a document, the website shows the four already on it (the Parents&apos; Handbook and three assessment outlines).</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {docs.map((d, i) => (
            <li key={d.id} className="card p-4">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-lime-100 text-xs font-bold uppercase text-forest-700">{d.ext}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-forest-950" dir="auto">{d.title}</p>
                  <p className="text-sm text-muted">
                    {cats[d.category]} · {sizeLabel(d.size)} · downloaded {d.count} time{d.count === 1 ? "" : "s"}
                    {!d.published && <span className="ms-2 rounded-full bg-line px-2 py-0.5 text-xs font-semibold">Hidden</span>}
                  </p>
                </div>
                <div className="flex gap-2">
                  <form action={reorderDoc}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="dir" value="up" /><button disabled={i === 0} aria-label="Move up" className="h-9 w-9 rounded-full border border-line disabled:opacity-30">↑</button></form>
                  <form action={reorderDoc}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="dir" value="down" /><button disabled={i === docs.length - 1} aria-label="Move down" className="h-9 w-9 rounded-full border border-line disabled:opacity-30">↓</button></form>
                  <form action={removeDoc}><input type="hidden" name="id" value={d.id} /><button aria-label={`Delete ${d.title}`} className="h-9 w-9 rounded-full border border-red-200 text-red-700 hover:bg-red-50">✕</button></form>
                </div>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-semibold text-forest-700">Edit</summary>
                <form action={saveDoc} className="mt-4 border-t border-line pt-4">
                  <input type="hidden" name="id" value={d.id} />
                  <Meta d={d} idp={`d${d.id}`} />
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
