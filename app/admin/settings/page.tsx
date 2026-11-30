import Link from "next/link";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { getSettings, liveAnalytics, liveCampuses, liveFees, liveMaps, liveWhatsApp } from "@/lib/settings";
import { mapSrc } from "@/lib/mapsShared";
import { whatsappText } from "@/lib/whatsappShared";
import { SPD_UNTIL } from "@/lib/settingsShared";
import { todayKarachi } from "@/lib/newsShared";
import { site } from "@/lib/site";
import en from "@/content/en";
import { checkPlace, googleKeySet, googleSetting } from "@/lib/google";
import { resetSetting, saveCampus, saveContact, saveEvent, saveFees, saveAnalytics, saveGoogle, saveMaps, saveNotice, saveWhatsApp } from "./actions";

export const dynamic = "force-dynamic";

const errors: Record<string, string> = {
  text: "Please type the notice before switching it on.",
  link: "The link must be a page on this site (like /news) or a full https:// address. A button needs both its wording and its link.",
  date: "Please choose a valid date.",
  title: "Please enter a title for the banner.",
  place: "That does not look like a Google Place ID. It is a long code with no spaces, usually starting with ChIJ.",
  noplace: "Enter at least one campus's Place ID before switching Google reviews on.",
  embed: "That is not a Google Maps embed code. In Google Maps choose Share, then Embed a map, then Copy HTML, and paste all of it.",
  gaid: "That is not a Measurement ID. It looks like G-AB12CD34EF. An ID starting with UA- or GTM- will not work here.",
  noid: "Enter your Measurement ID before switching Google Analytics on.",
  nocampus: "Tick at least one campus before switching the WhatsApp button on.",
  amount: "Please enter every fee as a whole number of rupees, with no commas.",
  email: "Please enter a valid email address.",
  address: "Please enter the address.",
  phone: "Please enter one to three phone numbers, one per line, each with 10 to 13 digits.",
  whatsapp: "Please enter a valid WhatsApp number.",
};
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";
const opt = <span className="font-normal text-muted">(optional)</span>;
const save = "rounded-full bg-forest-800 px-6 py-2.5 font-semibold text-white hover:bg-forest-900";

function Badge({ custom }: { custom: boolean }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${custom ? "bg-lime-100 text-forest-800" : "bg-line text-muted"}`}>{custom ? "Edited by you" : "Using the website's built-in value"}</span>;
}
function Reset({ k }: { k: string }) {
  return (
    <form action={resetSetting} className="mt-3">
      <input type="hidden" name="key" value={k} />
      <button className="text-sm font-semibold text-forest-700 underline-offset-4 hover:underline">Go back to the built-in value</button>
    </form>
  );
}

export default async function AdminSettings({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("settings"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  const [s, campuses, fees, google, wa, maps, ga] = await Promise.all([getSettings(), liveCampuses(), liveFees(), googleSetting(), liveWhatsApp(), liveMaps(), liveAnalytics()]);
  const googleKey = googleKeySet();
  // Asks Google about each saved Place ID, so staff can see at once whether it is the right listing.
  const checks: Record<string, { ok: boolean; detail: string }> = Object.fromEntries(googleKey ? await Promise.all(Object.entries(google.places).map(async ([c, id]) => [c, await checkPlace(id)] as const)) : []);
  const today = todayKarachi();
  const n = s.notice, ev = s.event;
  const evMode = ev?.mode ?? "builtin";
  const noticeEnded = Boolean(n?.on && n.until && n.until < today);
  const Note = ({ at }: { at: string }) => (
    <>
      {q.saved === at && <p role="status" className="mb-4 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900">Saved. The website is updated.</p>}
      {q.error && q.at === at && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">{errors[q.error] ?? "Something went wrong. Please try again."} Nothing was changed.</p>}
    </>
  );
  const nav = [["notice", "Urgent notice"], ["slides", "Hero slides"], ["event", "Event banner"], ["whatsapp", "WhatsApp button"], ["maps", "Google Maps"], ["google", "Google reviews"], ["analytics", "Google Analytics"], ["fees", "Fees"], ["contact", "Email & office hours"], ...campuses.map((c) => [`campus-${c.id}`, en.campusNames[c.id]])];

  return (
    <AdminShell signedIn tab="settings">
      <h1 className="text-3xl font-semibold">Settings</h1>
      <p className="mt-2 max-w-3xl text-muted">The details that appear across the whole website. Each box saves on its own. Anything you have not edited keeps the value built into the website.</p>
      <nav aria-label="Settings sections" className="mt-5 flex flex-wrap gap-2">
        {nav.map(([id, name]) => <a key={id} href={`#${id}`} className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-semibold hover:bg-cream">{name}</a>)}
      </nav>

      {/* Urgent notice */}
      <section id="notice" className="card mt-8 scroll-mt-24 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">Urgent notice bar</h2><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${n?.on && !noticeEnded ? "bg-gold-100 text-gold-600" : "bg-line text-muted"}`}>{n?.on ? (noticeEnded ? `Ended ${n.until}` : "Showing now") : "Off"}</span></div>
        <p className="mb-4 mt-1 text-muted">One line across the top of every page, for things like a closure or a changed timing. Keep it short.</p>
        <Note at="notice" />
        <form action={saveNotice}>
          <label htmlFor="n-text" className={label}>Notice</label>
          <input id="n-text" name="text" maxLength={200} defaultValue={n?.text} dir="auto" placeholder="e.g. School is closed tomorrow, Tuesday, due to heavy rain." className={input} />
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="n-link" className={label}>Link for more details {opt}</label>
              <input id="n-link" name="link" maxLength={300} defaultValue={n?.link} placeholder="/news" className={input} />
            </div>
            <div>
              <label htmlFor="n-tone" className={label}>Colour</label>
              <select id="n-tone" name="tone" defaultValue={n?.tone ?? "info"} className={input}>
                <option value="info">Gold (information)</option>
                <option value="urgent">Red (urgent)</option>
              </select>
            </div>
            <div>
              <label htmlFor="n-until" className={label}>Take it down after {opt}</label>
              <input id="n-until" name="until" type="date" defaultValue={n?.until} className={input} />
            </div>
          </div>
          <label className="mt-4 flex items-center gap-2.5"><input type="checkbox" name="on" defaultChecked={n?.on ?? false} className="h-4 w-4 accent-[#156a3d]" /><span className="font-semibold text-forest-900">Show the notice on the website</span></label>
          <button className={`${save} mt-5`}>Save notice</button>
        </form>
      </section>

      {/* Hero slides */}
      <section id="slides" className="card mt-6 scroll-mt-24 p-6">
        <h2 className="text-2xl font-semibold">Hero slides</h2>
        <p className="mt-1 text-muted">The large sliding banner at the top of the home page: photos, headlines and buttons.</p>
        <Link href="/admin/settings/slides" className="btn btn-ghost mt-4">Manage hero slides</Link>
      </section>

      {/* Event banner */}
      <section id="event" className="card mt-6 scroll-mt-24 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">Home page event banner</h2><Badge custom={Boolean(ev)} /></div>
        <p className="mb-4 mt-1 text-muted">The gold banner on the home page that promotes one upcoming event.</p>
        <Note at="event" />
        <form action={saveEvent}>
          <fieldset>
            <legend className={label}>What to show</legend>
            <div className="mt-2 space-y-2">
              <label className="flex items-start gap-2.5"><input type="radio" name="mode" value="builtin" defaultChecked={evMode === "builtin"} className="mt-1 h-4 w-4 accent-[#156a3d]" /><span>Students Performance Day 2026 <span className="text-muted">(built in; {today > SPD_UNTIL ? "the event has passed, so nothing is showing" : "hides itself after 19 December 2026"})</span></span></label>
              <label className="flex items-start gap-2.5"><input type="radio" name="mode" value="custom" defaultChecked={evMode === "custom"} className="mt-1 h-4 w-4 accent-[#156a3d]" /><span>My own banner, using the boxes below</span></label>
              <label className="flex items-start gap-2.5"><input type="radio" name="mode" value="off" defaultChecked={evMode === "off"} className="mt-1 h-4 w-4 accent-[#156a3d]" /><span>No banner</span></label>
            </div>
          </fieldset>
          <div className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
            <div>
              <label htmlFor="e-eyebrow" className={label}>Small line above the title {opt}</label>
              <input id="e-eyebrow" name="eyebrow" maxLength={80} defaultValue={ev?.eyebrow} dir="auto" placeholder="e.g. Save the date" className={input} />
            </div>
            <div>
              <label htmlFor="e-title" className={label}>Title</label>
              <input id="e-title" name="title" maxLength={160} defaultValue={ev?.title} dir="auto" placeholder="e.g. Annual Sports Day, 14 February 2027" className={input} />
            </div>
          </div>
          <label htmlFor="e-text" className={`${label} mt-4`}>Description {opt}</label>
          <textarea id="e-text" name="text" rows={2} maxLength={400} defaultValue={ev?.text} dir="auto" className={input} />
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="e-cta" className={label}>Button wording {opt}</label>
              <input id="e-cta" name="cta" maxLength={40} defaultValue={ev?.cta} dir="auto" placeholder="e.g. Event details" className={input} />
            </div>
            <div>
              <label htmlFor="e-href" className={label}>Button goes to {opt}</label>
              <input id="e-href" name="href" maxLength={300} defaultValue={ev?.href} placeholder="/news" className={input} />
            </div>
            <div>
              <label htmlFor="e-until" className={label}>Take it down after {opt}</label>
              <input id="e-until" name="until" type="date" defaultValue={ev?.until} className={input} />
            </div>
          </div>
          <button className={`${save} mt-5`}>Save banner</button>
        </form>
      </section>

      {/* WhatsApp chat button */}
      <section id="whatsapp" className="card mt-6 scroll-mt-24 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">WhatsApp chat button</h2><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${wa.on ? "bg-lime-100 text-forest-800" : "bg-line text-muted"}`}>{wa.on ? "Showing on every page" : "Off"}</span></div>
        <p className="mb-4 mt-1 max-w-3xl text-muted">The green button in the corner of every page. With more than one campus it asks the visitor which campus to chat with; with one it opens the chat directly. It uses each campus&apos;s WhatsApp number from the campus boxes further down this page.</p>
        <Note at="whatsapp" />
        <form action={saveWhatsApp}>
          <label className="flex items-center gap-2.5"><input type="checkbox" name="on" defaultChecked={wa.on} className="h-4 w-4 accent-[#156a3d]" /><span className="font-semibold text-forest-900">Show the WhatsApp button on the website</span></label>
          <fieldset className="mt-4">
            <legend className={label}>Campuses visitors can chat with</legend>
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
              {campuses.map((c) => <label key={c.id} className="flex items-center gap-2.5"><input type="checkbox" name={`campus_${c.id}`} defaultChecked={wa.campuses.includes(c.id)} className="h-4 w-4 accent-[#156a3d]" /><span>{en.campusNames[c.id]} <span className="ltr text-muted">+{c.whatsapp}</span></span></label>)}
            </div>
          </fieldset>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div>
              <label htmlFor="wa-greeting" className={label}>Greeting in the pop-up {opt}</label>
              <input id="wa-greeting" name="greeting" maxLength={160} defaultValue={wa.greeting} dir="auto" placeholder={whatsappText.en.greeting} className={input} />
            </div>
            <div>
              <label htmlFor="wa-message" className={label}>Message already typed for the visitor {opt}</label>
              <input id="wa-message" name="message" maxLength={300} defaultValue={wa.message} dir="auto" placeholder={whatsappText.en.message} className={input} />
            </div>
          </div>
          <p className="mt-2 text-sm text-muted">Leave these two empty to use the built-in wording, which is translated into Urdu and Arabic. Anything you type is shown as typed in every language.</p>
          <button className={`${save} mt-5`}>Save WhatsApp button</button>
        </form>
        {s.whatsapp && <Reset k="whatsapp" />}
      </section>

      {/* Google Maps */}
      <section id="maps" className="card mt-6 scroll-mt-24 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">Google Maps</h2><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${maps.on && (maps.campusesPage || maps.contactPage) ? "bg-lime-100 text-forest-800" : "bg-line text-muted"}`}>{maps.on && (maps.campusesPage || maps.contactPage) ? "Showing on the website" : "Off"}</span></div>
        <p className="mb-4 mt-1 max-w-3xl text-muted">A live Google map for each campus. With nothing pasted below, each map searches Google for the campus (its &ldquo;Google Maps search&rdquo; or address from the campus boxes further down). To put the pin exactly on your listing, paste Google&apos;s own embed code for that campus.</p>
        <Note at="maps" />
        <form action={saveMaps}>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <label className="flex items-center gap-2.5"><input type="checkbox" name="on" defaultChecked={maps.on} className="h-4 w-4 accent-[#156a3d]" /><span className="font-semibold text-forest-900">Show maps on the website</span></label>
            <label className="flex items-center gap-2.5"><input type="checkbox" name="campusesPage" defaultChecked={maps.campusesPage} className="h-4 w-4 accent-[#156a3d]" /><span>On the Campuses page (one under each campus)</span></label>
            <label className="flex items-center gap-2.5"><input type="checkbox" name="contactPage" defaultChecked={maps.contactPage} className="h-4 w-4 accent-[#156a3d]" /><span>On the Contact page (one map with campus tabs)</span></label>
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            {campuses.map((c) => (
              <div key={c.id}>
                <label htmlFor={`m-${c.id}`} className={label}>{en.campusNames[c.id]} embed code {opt}</label>
                <textarea id={`m-${c.id}`} name={`embed_${c.id}`} rows={3} defaultValue={maps.embeds[c.id] ?? ""} placeholder={'<iframe src="https://www.google.com/maps/embed?pb=…'} autoComplete="off" className={`${input} font-mono text-xs`} />
                <div className="mt-2 h-40 overflow-hidden rounded-xl border border-line"><iframe src={mapSrc(c, maps.embeds, "en")} title={`Preview: ${en.campusNames[c.id]}`} loading="lazy" className="block h-full w-full border-0" /></div>
                <p className="mt-1 text-sm text-muted">{maps.embeds[c.id] ? "Using your pasted map." : "Using a Google search for this campus."} This is what visitors see.</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">To get the code: open the campus in Google Maps, choose <b>Share</b>, then <b>Embed a map</b>, then <b>Copy HTML</b>, and paste it here.</p>
          <button className={`${save} mt-5`}>Save Google Maps</button>
        </form>
        {s.maps && <Reset k="maps" />}
      </section>

      {/* Google reviews */}
      <section id="google" className="card mt-6 scroll-mt-24 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">Google reviews</h2><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${google.on && googleKey ? "bg-lime-100 text-forest-800" : "bg-line text-muted"}`}>{!googleKey ? "API key not set" : google.on ? "Showing on the website" : "Off"}</span></div>
        <p className="mb-4 mt-1 max-w-3xl text-muted">Shows each campus&apos;s live Google rating and its most recent reviews, straight from Google. Reviews cannot be edited or hidden one by one here; they appear as posted on Google, refreshed about once an hour.</p>
        <Note at="google" />
        {!googleKey && (
          <div className="mb-5 rounded-xl border border-gold-300 bg-gold-100 px-4 py-3 text-forest-950">
            <p className="font-semibold">One step in Railway is needed first</p>
            <p className="mt-1">In Google Cloud, switch on &ldquo;Places API (New)&rdquo; and create an API key. Then add it to the <b>thedeenway</b> service in Railway as <code className="rounded bg-white px-1.5">GOOGLE_PLACES_API_KEY</code>. You can enter the Place IDs below now; they will start working once the key is added.</p>
          </div>
        )}
        <form action={saveGoogle}>
          <div className="grid gap-4 lg:grid-cols-3">
            {campuses.map((c) => (
              <div key={c.id}>
                <label htmlFor={`g-${c.id}`} className={label}>{en.campusNames[c.id]} Place ID {opt}</label>
                <input id={`g-${c.id}`} name={`place_${c.id}`} maxLength={300} defaultValue={google.places[c.id] ?? ""} placeholder="ChIJ…" autoComplete="off" className={`${input} font-mono text-sm`} />
                {checks[c.id] && <p className={`mt-1 text-sm ${checks[c.id].ok ? "font-semibold text-forest-800" : "text-red-700"}`}>{checks[c.id].ok ? "Connected: " : "Not working: "}{checks[c.id].detail}</p>}
              </div>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">A Place ID is Google&apos;s code for a business listing. Search for &ldquo;Google Place ID Finder&rdquo;, type the campus name, and copy the code that starts with ChIJ. Leave a campus empty if it has no Google listing.</p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            <label className="flex items-center gap-2.5"><input type="checkbox" name="on" defaultChecked={google.on} className="h-4 w-4 accent-[#156a3d]" /><span className="font-semibold text-forest-900">Show Google ratings on the website</span></label>
            <label className="flex items-center gap-2.5"><input type="checkbox" name="home" defaultChecked={google.home} className="h-4 w-4 accent-[#156a3d]" /><span className="font-semibold text-forest-900">Show the reviews section on the home page</span></label>
          </div>
          <button className={`${save} mt-5`}>Save Google reviews</button>
        </form>
      </section>

      {/* Google Analytics */}
      <section id="analytics" className="card mt-6 scroll-mt-24 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">Google Analytics</h2><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ga.on && ga.id ? "bg-lime-100 text-forest-800" : "bg-line text-muted"}`}>{ga.on && ga.id ? (ga.consent ? "Counting visitors who accept" : "Counting visitors") : "Off"}</span></div>
        <p className="mb-4 mt-1 max-w-3xl text-muted">Counts visits to the public website in your Google Analytics account: which pages people read, where they come from, and how many send an application, visit request or message, or start a WhatsApp chat. The admin panel is never counted.</p>
        <Note at="analytics" />
        <form action={saveAnalytics}>
          <label htmlFor="ga-id" className={label}>Measurement ID</label>
          <input id="ga-id" name="id" maxLength={30} defaultValue={ga.id} placeholder="G-XXXXXXXXXX" autoComplete="off" className={`${input} max-w-xs font-mono`} />
          <p className="mt-1 text-sm text-muted">In Google Analytics: Admin → Data streams → your website stream. It starts with &ldquo;G-&rdquo;.</p>
          <div className="mt-4 space-y-2">
            <label className="flex items-center gap-2.5"><input type="checkbox" name="on" defaultChecked={ga.on} className="h-4 w-4 accent-[#156a3d]" /><span className="font-semibold text-forest-900">Switch Google Analytics on</span></label>
            <label className="flex items-start gap-2.5"><input type="checkbox" name="consent" defaultChecked={ga.consent} className="mt-1 h-4 w-4 accent-[#156a3d]" /><span><span className="font-semibold text-forest-900">Ask visitors first</span> <span className="text-muted">Shows a cookie notice and only counts visitors who press Accept. Expect lower numbers. Tick this if you want visitors from Europe or the UK to be asked.</span></span></label>
          </div>
          <button className={`${save} mt-5`}>Save Google Analytics</button>
        </form>
      </section>

      {/* Fees */}
      <section id="fees" className="card mt-6 scroll-mt-24 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">Fee structure</h2><Badge custom={Boolean(s.fees)} /></div>
        <p className="mb-4 mt-1 text-muted">Shown on the Admissions page, in rupees. {s.fees ? "" : "The built-in figures are the 2025–26 fees from the Parents' Handbook."}</p>
        <Note at="fees" />
        <form action={saveFees}>
          <label htmlFor="f-note" className={label}>Line under the heading</label>
          <input id="f-note" name="note" maxLength={200} defaultValue={fees.note} dir="auto" placeholder="e.g. Fees for the 2026–27 academic year." className={input} />
          <p className="mt-1 text-sm text-muted">Say which year the fees are for. If you leave this empty, the website says they are the 2025–26 fees.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[28rem] text-start">
              <thead><tr><th className="py-2 text-start font-semibold">Stage</th><th className="py-2 text-start font-semibold">Admission fee (Rs.)</th><th className="py-2 text-start font-semibold">Monthly fee (Rs.)</th></tr></thead>
              <tbody>
                {fees.rows.map((r) => (
                  <tr key={r.stage}>
                    <th scope="row" className="pe-4 text-start font-semibold text-forest-900">{en.stageNames[r.stage]}</th>
                    <td className="pe-4"><input name={`${r.stage}_admission`} aria-label={`${en.stageNames[r.stage]} admission fee`} required inputMode="numeric" pattern="[0-9]*" maxLength={8} defaultValue={r.admission} className={input} /></td>
                    <td><input name={`${r.stage}_monthly`} aria-label={`${en.stageNames[r.stage]} monthly fee`} required inputMode="numeric" pattern="[0-9]*" maxLength={8} defaultValue={r.monthly} className={input} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className={`${save} mt-5`}>Save fees</button>
        </form>
        {s.fees && <Reset k="fees" />}
      </section>

      {/* Contact */}
      <section id="contact" className="card mt-6 scroll-mt-24 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">Email &amp; office hours</h2><Badge custom={Boolean(s.contact)} /></div>
        <p className="mb-4 mt-1 text-muted">The school email appears in the header, footer and Contact page. Office hours appear on the Contact page.</p>
        <Note at="contact" />
        <form action={saveContact}>
          <label htmlFor="c-email" className={label}>School email</label>
          <input id="c-email" name="email" type="email" required maxLength={160} defaultValue={s.contact?.email ?? site.email} className={input} />
          <label htmlFor="c-hours" className={`${label} mt-4`}>Office hours, one line each</label>
          <textarea id="c-hours" name="hours" rows={4} defaultValue={(s.contact?.hours.length ? s.contact.hours : en.apply.hours).join("\n")} dir="auto" className={input} />
          <p className="mt-1 text-sm text-muted">Up to six lines. Once you save, visitors in every language see these lines exactly as typed.</p>
          <button className={`${save} mt-5`}>Save email &amp; hours</button>
        </form>
        {s.contact && <Reset k="contact" />}
      </section>

      {/* Campuses */}
      {campuses.map((c) => {
        const at = `campus-${c.id}`;
        const custom = Boolean(s[`campus_${c.id}`]);
        return (
          <section key={c.id} id={at} className="card mt-6 scroll-mt-24 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">{en.campusNames[c.id]}</h2><Badge custom={custom} /></div>
            <p className="mb-4 mt-1 text-muted">Address and numbers shown in the header, footer, Campuses, Contact and Admissions pages.{c.id === "fatima" ? " The first phone number here is the admissions line at the very top of every page." : ""}</p>
            <Note at={at} />
            <form action={saveCampus}>
              <input type="hidden" name="campus" value={c.id} />
              <label htmlFor={`${at}-address`} className={label}>Address</label>
              <input id={`${at}-address`} name="address" required maxLength={200} defaultValue={c.address} className={input} />
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${at}-phones`} className={label}>Phone numbers, one per line</label>
                  <textarea id={`${at}-phones`} name="phones" required rows={3} defaultValue={c.phones.map((p) => p.display).join("\n")} className={input} />
                  <p className="mt-1 text-sm text-muted">Up to three. Type them as you want them shown, e.g. 0301 110 3555.</p>
                </div>
                <div>
                  <label htmlFor={`${at}-wa`} className={label}>WhatsApp number</label>
                  <input id={`${at}-wa`} name="whatsapp" required maxLength={30} defaultValue={`+${c.whatsapp}`} className={input} />
                  <label htmlFor={`${at}-map`} className={`${label} mt-4`}>Google Maps search {opt}</label>
                  <input id={`${at}-map`} name="mapQuery" maxLength={200} defaultValue={s[`campus_${c.id}`]?.mapQuery ?? ""} placeholder="Leave empty to use the address" className={input} />
                </div>
              </div>
              <button className={`${save} mt-5`}>Save {en.campusNames[c.id]}</button>
            </form>
            {custom && <Reset k={`campus_${c.id}`} />}
          </section>
        );
      })}
    </AdminShell>
  );
}
