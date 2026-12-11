import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { livePages } from "@/lib/landing";
import { MAX_SECTIONS, PAGE_KEYS, PAGE_LABEL, PAGE_PATH, landingText, type PageKey } from "@/lib/landingShared";
import { resetPage, savePage } from "./actions";

export const dynamic = "force-dynamic";

const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";
const opt = <span className="font-normal text-muted">(optional)</span>;

const L = landingText.en;
/** The opening paragraph the website uses when staff have not written their own. */
const builtinIntro: Record<PageKey, string> = {
  tahfiz: L.tahfiz.lead,
  fees: L.fees.lead,
  akueb: L.akueb.lead,
  campus_fatima: L.campus.lead("Fatima Campus", L.campus.area.fatima),
  campus_ansari: L.campus.lead("A.A. Ansari Campus", L.campus.area.ansari),
  campus_faisalabad: L.campus.lead("Faisalabad Campus", L.campus.area.faisalabad),
};
const hiddenGoes: Record<PageKey, string> = {
  tahfiz: "the Tahfiz section of the Academics page",
  fees: "the fee table on the Admissions page",
  akueb: "the Secondary section of the Academics page",
  campus_fatima: "the Campuses page",
  campus_ansari: "the Campuses page",
  campus_faisalabad: "the Campuses page",
};

export default async function AdminPages({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await isAdmin("content");
  if (!me) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  const [pages, s] = await Promise.all([livePages(), getSettings()]);

  return (
    <AdminShell signedIn tab="pages">
      <h1 className="text-3xl font-semibold">Pages</h1>
      <p className="mt-2 max-w-3xl text-muted">
        Six pages that help families find the school on Google: one for each campus, and one each for the Dream Tahfiz Program, fees and AKU-EB. Each already has built-in text in English, Urdu and Arabic. Here you can hide a page, write your own opening paragraph, or add up to {MAX_SECTIONS} sections of your own, such as class timings or age requirements.
      </p>
      <p className="mt-2 max-w-3xl text-sm text-muted">Text you type here appears exactly as typed in all three languages. Fee amounts are changed under Settings, and campus addresses and phone numbers under Settings too.</p>

      <div className="mt-8 space-y-8">
        {PAGE_KEYS.map((key) => {
          const pg = pages[key], custom = Boolean(s[`page_${key}`]);
          return (
            <section key={key} id={key} className="card scroll-mt-24 p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-semibold">{PAGE_LABEL[key]}</h2>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${pg.on ? "bg-lime-100 text-forest-800" : "bg-red-100 text-red-800"}`}>{pg.on ? "Showing" : "Hidden"}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${custom ? "bg-lime-100 text-forest-800" : "bg-line text-muted"}`}>{custom ? "Edited by you" : "Using the website's built-in page"}</span>
                <a href={`/en${PAGE_PATH[key]}`} target="_blank" className="ms-auto text-sm font-semibold text-forest-700 hover:underline">View page ↗</a>
              </div>
              {q.saved === key && <p role="status" className="mt-4 rounded-xl bg-lime-100 px-4 py-3 font-semibold text-forest-900">Saved. The website is updated.</p>}
              {q.error === "section" && q.at === key && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">Each section needs both a heading and its text. Nothing was saved; please fill in both or clear both.</p>}

              <form action={savePage} className="mt-6">
                <input type="hidden" name="key" value={key} />
                <label className="flex items-start gap-3">
                  <input type="checkbox" name="on" defaultChecked={pg.on} className="mt-1 h-4 w-4 accent-[#156a3d]" />
                  <span><span className="font-semibold text-forest-900">Show this page on the website</span><span className="block text-sm text-muted">When hidden, visitors who open it are taken to {hiddenGoes[key]}.</span></span>
                </label>

                <label htmlFor={`${key}-intro`} className={`${label} mt-6`}>Opening paragraph {opt}</label>
                <textarea id={`${key}-intro`} name="intro" rows={3} maxLength={400} defaultValue={pg.intro} dir="auto" placeholder={builtinIntro[key]} className={input} />
                <p className="mt-1.5 text-sm text-muted">Leave empty to use the built-in paragraph, shown in grey above.</p>

                <fieldset className="mt-6">
                  <legend className={label}>Your own sections {opt}</legend>
                  <p className="mt-1 text-sm text-muted">For example “Timings”, “Who can join” or “Facilities at this campus”.</p>
                  <div className="mt-3 space-y-4">
                    {Array.from({ length: MAX_SECTIONS }, (_, i) => (
                      <div key={i} className="rounded-2xl border border-line bg-cream p-4">
                        <label htmlFor={`${key}-t${i}`} className="block text-sm font-semibold text-forest-900">Section {i + 1} heading</label>
                        <input id={`${key}-t${i}`} name={`title${i}`} maxLength={120} defaultValue={pg.sections[i]?.title ?? ""} dir="auto" className={input} />
                        <label htmlFor={`${key}-x${i}`} className="mt-3 block text-sm font-semibold text-forest-900">Section {i + 1} text</label>
                        <textarea id={`${key}-x${i}`} name={`text${i}`} rows={3} maxLength={2000} defaultValue={pg.sections[i]?.text ?? ""} dir="auto" className={input} />
                      </div>
                    ))}
                  </div>
                </fieldset>
                <button className="mt-6 rounded-full bg-forest-800 px-6 py-2.5 font-semibold text-white hover:bg-forest-900">Save {PAGE_LABEL[key]}</button>
              </form>
              {custom && (
                <form action={resetPage} className="mt-3">
                  <input type="hidden" name="key" value={key} />
                  <button className="text-sm font-semibold text-forest-700 underline-offset-4 hover:underline">Go back to the built-in page</button>
                </form>
              )}
            </section>
          );
        })}
      </div>
    </AdminShell>
  );
}
