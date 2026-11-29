import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { listFaqs, type Faq } from "@/lib/faqs";
import { FAQ_CATS, faqText } from "@/lib/faqShared";
import { importBuiltinFaqs, removeFaq, reorderFaq, saveFaq } from "../actions";

export const dynamic = "force-dynamic";

const cats = faqText.en.categories;
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";

function Fields({ f, idp }: { f?: Faq; idp: string }) {
  return (
    <>
      {f && <input type="hidden" name="id" value={f.id} />}
      <label htmlFor={`${idp}-q`} className={label}>Question</label>
      <input id={`${idp}-q`} name="question" required maxLength={300} defaultValue={f?.question} dir="auto" placeholder="e.g. What age can my child start?" className={input} />
      <label htmlFor={`${idp}-a`} className={`${label} mt-4`}>Answer</label>
      <textarea id={`${idp}-a`} name="answer" required rows={4} maxLength={3000} defaultValue={f?.answer} dir="auto" placeholder="A clear, short answer. Any language." className={input} />
      <div className="mt-4 grid gap-4 sm:grid-cols-[14rem_1fr] sm:items-end">
        <div>
          <label htmlFor={`${idp}-c`} className={label}>Category</label>
          <select id={`${idp}-c`} name="category" defaultValue={f?.category ?? "general"} className={input}>
            {FAQ_CATS.map((c) => <option key={c} value={c}>{cats[c]}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 sm:pb-2.5">
          <label className="flex items-center gap-2.5">
            <input type="checkbox" name="published" defaultChecked={f ? f.published : true} className="h-4 w-4 accent-[#156a3d]" />
            <span className="font-semibold text-forest-900">Show on the website</span>
          </label>
          <label className="flex items-center gap-2.5">
            <input type="checkbox" name="showOnHome" defaultChecked={f ? f.show_on_home : false} className="h-4 w-4 accent-[#156a3d]" />
            <span className="font-semibold text-forest-900">Also show on the home page</span>
          </label>
        </div>
      </div>
    </>
  );
}

export default async function AdminFaqs({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("content"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  let list: Faq[] = [];
  let failed = false;
  try {
    list = await listFaqs();
  } catch (e) {
    console.error(e);
    failed = true;
  }
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";
  const shown = list.filter((f) => f.published);

  return (
    <AdminShell signedIn tab="faqs">
      <h1 className="text-3xl font-semibold">FAQs</h1>
      <p className="mt-2 max-w-3xl text-muted">Questions and answers shown on the FAQ page, grouped by category. Admissions questions also appear on the Admissions page, and the home page shows up to five that you tick &ldquo;Also show on the home page&rdquo;.</p>
      <div className="mt-6">
        {q.added && <p role="status" className={ok}>{q.added === "0" ? "Those questions are already in your list." : Number(q.added) > 1 ? `${q.added} questions added.` : "Question added."}</p>}
        {q.saved && <p role="status" className={ok}>Changes saved.</p>}
        {q.deleted && <p role="status" className={ok}>Question removed.</p>}
        {q.error && <p role="alert" className={bad}>Please enter both the question and the answer.</p>}
        {failed && <p role="alert" className={bad}>The database could not be reached.</p>}
      </div>

      {!failed && list.length === 0 && (
        <div className="card mb-6 border-s-4 border-s-gold-500 p-6">
          <h2 className="text-xl font-semibold">The website is showing its five built-in admissions questions</h2>
          <p className="mt-2 max-w-3xl text-muted">They stay until you add your first question here. To keep them and edit the wording, copy them into your list. They are copied in English; once you have your own list, visitors in every language see exactly what you type.</p>
          <form action={importBuiltinFaqs}><button className="btn btn-ghost mt-4">Copy the built-in questions into my list</button></form>
        </div>
      )}

      <form action={saveFaq} className="card p-6">
        <h2 className="mb-4 text-xl font-semibold">Add a question</h2>
        <Fields idp="new" />
        <button className="btn btn-primary mt-6">Add question</button>
      </form>

      <h2 className="mt-10 text-2xl font-semibold">Your questions <span className="font-sans text-base font-normal text-muted">· {list.length} · {shown.length} shown · {shown.filter((f) => f.show_on_home).length} on home page</span></h2>
      {list.length === 0 ? <p className="card mt-4 p-6 text-muted">None yet.</p> : (
        <ul className="mt-4 space-y-3">
          {list.map((f, i) => (
            <li key={f.id} className="card p-5">
              <div className="flex items-start gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-forest-950" dir="auto">{f.question}</p>
                  <p className="mt-1 line-clamp-2 whitespace-pre-line text-muted" dir="auto">{f.answer}</p>
                  <p className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded-full bg-lime-100 px-2 py-0.5 text-forest-800">{cats[f.category] ?? f.category}</span>
                    {f.published && f.show_on_home && <span className="rounded-full bg-gold-100 px-2 py-0.5 text-gold-600">Home page</span>}
                    {!f.published && <span className="rounded-full bg-line px-2 py-0.5 text-muted">Hidden</span>}
                  </p>
                </div>
                <div className="flex gap-2">
                  <form action={reorderFaq}><input type="hidden" name="id" value={f.id} /><input type="hidden" name="dir" value="up" /><button disabled={i === 0} aria-label="Move up" className="h-9 w-9 rounded-full border border-line disabled:opacity-30">↑</button></form>
                  <form action={reorderFaq}><input type="hidden" name="id" value={f.id} /><input type="hidden" name="dir" value="down" /><button disabled={i === list.length - 1} aria-label="Move down" className="h-9 w-9 rounded-full border border-line disabled:opacity-30">↓</button></form>
                  <form action={removeFaq}><input type="hidden" name="id" value={f.id} /><button aria-label={`Delete question: ${f.question}`} className="h-9 w-9 rounded-full border border-red-200 text-red-700 hover:bg-red-50">✕</button></form>
                </div>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-semibold text-forest-700">Edit</summary>
                <form action={saveFaq} className="mt-4 border-t border-line pt-4">
                  <Fields f={f} idp={`f${f.id}`} />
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
