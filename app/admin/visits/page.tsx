import Link from "next/link";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { countNewVisits, listVisits, liveVisits, type Visit } from "@/lib/visits";
import { VISIT_STATUSES, visitStatusLabel, type VisitStatus } from "@/lib/visitsShared";
import { CAMPUS_IDS, phoneDigits } from "@/lib/admissionsShared";
import { todayKarachi } from "@/lib/newsShared";
import en from "@/content/en";
import { removeVisit, saveVisit, saveVisitSettings } from "./actions";

export const dynamic = "force-dynamic";

const tone: Record<VisitStatus, string> = { new: "bg-gold-100 text-gold-600", confirmed: "bg-lime-100 text-forest-800", completed: "bg-line text-forest-900", cancelled: "bg-line text-muted", noshow: "bg-red-50 text-red-700" };
const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const dayLabel = (iso: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(iso + "T00:00:00Z"));
const when = (d: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Karachi" }).format(d);
const campusName = (c: string) => en.campusNames[c as keyof typeof en.campusNames] ?? c;

function wa(v: Visit) {
  let d = phoneDigits(v.phone);
  if (d.startsWith("0")) d = "92" + d.slice(1);
  const where = `The Deenway School, ${campusName(v.campus)}`;
  const msg = v.status === "confirmed"
    ? `Assalamu Alaikum ${v.name}. This is ${where}. Your campus visit is confirmed for ${dayLabel(v.day)}${v.slot ? `, ${v.slot}` : ""}. We look forward to welcoming you.`
    : `Assalamu Alaikum ${v.name}. This is ${where}, about your request to visit on ${dayLabel(v.day)}${v.slot ? `, ${v.slot}` : ""}.`;
  return `https://wa.me/${d}?text=${encodeURIComponent(msg)}`;
}

export default async function AdminVisits({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("enquiries"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  const f = {
    status: (VISIT_STATUSES as readonly string[]).includes(q.status ?? "") ? q.status : undefined,
    campus: (CAMPUS_IDS as readonly string[]).includes(q.campus ?? "") ? q.campus : undefined,
  };
  const today = todayKarachi();
  const cfg = await liveVisits();
  let list: Visit[] = [];
  let fresh = 0;
  let failed = false;
  try {
    [list, fresh] = await Promise.all([listVisits(f, today), countNewVisits()]);
  } catch (e) {
    console.error(e);
    failed = true;
  }
  const filtered = Boolean(f.status || f.campus);
  const select = "rounded-lg border border-line bg-white px-3 py-2 text-sm";
  const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
  const label = "block text-sm font-semibold text-forest-900";
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";
  const errors: Record<string, string> = { date: "Please choose a valid date. Nothing was changed.", closed: "Closed dates must be written like 2027-03-23, one per line. Nothing was changed.", empty: "To take bookings you need at least one day, one time slot and one campus. Nothing was changed." };
  const upcoming = list.filter((v) => v.day >= today);
  const past = list.filter((v) => v.day < today);

  const Card = ({ v }: { v: Visit }) => (
    <li className={`card p-5 ${v.status === "new" ? "border-s-4 border-s-gold-500" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <p className="text-lg font-semibold text-forest-950">{dayLabel(v.day)}{v.slot ? ` · ${v.slot}` : ""}</p>
          <p className="font-semibold text-forest-900" dir="auto">{v.name}</p>
          <p className="text-sm text-muted">{campusName(v.campus)}{v.grade ? ` · Interested in ${v.grade}` : ""} · Requested {when(v.created_at)}</p>
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${tone[v.status]}`}>{visitStatusLabel[v.status]}</span>
      </div>
      {v.message && <p className="mt-3 whitespace-pre-line text-forest-950" dir="auto">{v.message}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <a href={wa(v)} target="_blank" rel="noopener" className="rounded-full bg-[#1f8a4c] px-4 py-2 text-sm font-semibold text-white hover:bg-forest-700">{v.status === "confirmed" ? "WhatsApp the confirmation" : "WhatsApp"}</a>
        <a href={`tel:${v.phone}`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-cream">Call {v.phone}</a>
        {v.email && <a href={`mailto:${v.email}?subject=${encodeURIComponent("Your visit to The Deenway School")}`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-cream">Email {v.email}</a>}
      </div>
      <details className="mt-3" open={v.status === "new"}>
        <summary className="cursor-pointer text-sm font-semibold text-forest-700">Update{v.note ? " · has a note" : ""}</summary>
        <div className="mt-3 grid gap-3 border-t border-line pt-3 lg:grid-cols-[1fr_auto]">
          <form action={saveVisit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[11rem_10rem_12rem_1fr_auto] lg:items-end">
            <input type="hidden" name="id" value={v.id} />
            <div><label htmlFor={`vs-${v.id}`} className={label}>Status</label><select id={`vs-${v.id}`} name="status" defaultValue={v.status} className={input}>{VISIT_STATUSES.map((s) => <option key={s} value={s}>{visitStatusLabel[s]}</option>)}</select></div>
            <div><label htmlFor={`vd-${v.id}`} className={label}>Day</label><input id={`vd-${v.id}`} name="day" type="date" required defaultValue={v.day} className={input} /></div>
            <div><label htmlFor={`vt-${v.id}`} className={label}>Time</label><input id={`vt-${v.id}`} name="slot" maxLength={60} defaultValue={v.slot} placeholder="e.g. 10:30 AM" className={input} /></div>
            <div><label htmlFor={`vn-${v.id}`} className={label}>Internal note</label><input id={`vn-${v.id}`} name="note" maxLength={2000} defaultValue={v.note} placeholder="e.g. Met by Ms. Sana" className={input} /></div>
            <button className="rounded-full bg-forest-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-900">Save</button>
          </form>
          <form action={removeVisit} className="lg:self-end">
            <input type="hidden" name="id" value={v.id} />
            <button className="w-full rounded-full border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50">Delete</button>
          </form>
        </div>
      </details>
    </li>
  );

  return (
    <AdminShell signedIn tab="visits">
      <h1 className="text-3xl font-semibold">Campus visits</h1>
      <p className="mt-2 max-w-3xl text-muted">Visit requests from the Book a visit page. {fresh > 0 ? `${fresh} new, waiting to be confirmed.` : "No new requests waiting."} Call or WhatsApp the family, then mark the visit as confirmed. Families are told their visit is not confirmed until the campus contacts them.</p>
      <div className="mt-6">
        {q.saved === "1" && <p role="status" className={ok}>Changes saved.</p>}
        {q.deleted && <p role="status" className={ok}>Request deleted.</p>}
        {q.error === "date" && <p role="alert" className={bad}>{errors.date}</p>}
        {failed && <p role="alert" className={bad}>The database could not be reached.</p>}
      </div>

      <details id="settings" className="card scroll-mt-24 p-6" open={q.saved === "settings" || q.error === "closed" || q.error === "empty"}>
        <summary className="cursor-pointer text-xl font-semibold text-forest-900">Visit settings <span className={`ms-2 rounded-full px-2.5 py-0.5 align-middle font-sans text-xs font-semibold ${cfg.open ? "bg-lime-100 text-forest-800" : "bg-line text-muted"}`}>{cfg.open ? "Taking bookings" : "Booking paused"}</span></summary>
        <div className="mt-5">
          {q.saved === "settings" && <p role="status" className={ok}>Settings saved. The Book a visit page is updated.</p>}
          {(q.error === "closed" || q.error === "empty") && <p role="alert" className={bad}>{errors[q.error]}</p>}
          <form action={saveVisitSettings}>
            <label className="flex items-center gap-2.5"><input type="checkbox" name="open" defaultChecked={cfg.open} className="h-4 w-4 accent-[#156a3d]" /><span className="font-semibold text-forest-900">Take visit bookings on the website</span></label>
            <div className="mt-5 grid gap-6 lg:grid-cols-3">
              <fieldset>
                <legend className="font-semibold text-forest-900">Days you host visits</legend>
                <div className="mt-2 space-y-1.5">{WEEK.map((w, d) => <label key={w} className="flex items-center gap-2.5"><input type="checkbox" name={`day${d}`} defaultChecked={cfg.days.includes(d)} className="h-4 w-4 accent-[#156a3d]" />{w}</label>)}</div>
              </fieldset>
              <div>
                <fieldset>
                  <legend className="font-semibold text-forest-900">Campuses that take visits</legend>
                  <div className="mt-2 space-y-1.5">{CAMPUS_IDS.map((c) => <label key={c} className="flex items-center gap-2.5"><input type="checkbox" name={`campus_${c}`} defaultChecked={cfg.campuses.includes(c)} className="h-4 w-4 accent-[#156a3d]" />{en.campusNames[c]}</label>)}</div>
                </fieldset>
                <label htmlFor="vs-slots" className="mt-5 block font-semibold text-forest-900">Time slots, one per line</label>
                <textarea id="vs-slots" name="slots" rows={4} defaultValue={cfg.slots.join("\n")} className={input} />
              </div>
              <div>
                <label htmlFor="vs-closed" className="block font-semibold text-forest-900">Dates with no visits, one per line</label>
                <textarea id="vs-closed" name="closed" rows={4} defaultValue={cfg.closed.join("\n")} placeholder="2027-03-23" className={input} />
                <p className="mt-1 text-sm text-muted">Holidays and exam days. Write each as year-month-day.</p>
                <label htmlFor="vs-note" className="mt-4 block font-semibold text-forest-900">Note above the form <span className="font-normal text-muted">(optional)</span></label>
                <input id="vs-note" name="note" maxLength={300} defaultValue={cfg.note} dir="auto" placeholder="e.g. Please bring your child's last report card." className={input} />
              </div>
            </div>
            <button className="mt-5 rounded-full bg-forest-800 px-6 py-2.5 font-semibold text-white hover:bg-forest-900">Save settings</button>
          </form>
        </div>
      </details>

      <form className="mt-8 flex flex-wrap items-center gap-3">
        <select name="status" defaultValue={f.status ?? ""} aria-label="Status" className={select}>
          <option value="">All statuses</option>
          {VISIT_STATUSES.map((s) => <option key={s} value={s}>{visitStatusLabel[s]}</option>)}
        </select>
        <select name="campus" defaultValue={f.campus ?? ""} aria-label="Campus" className={select}>
          <option value="">All campuses</option>
          {CAMPUS_IDS.map((c) => <option key={c} value={c}>{en.campusNames[c]}</option>)}
        </select>
        <button className="rounded-full bg-forest-800 px-4 py-2 text-sm font-semibold text-white">Filter</button>
        {filtered && <Link href="/admin/visits" className="text-sm font-semibold text-forest-700 hover:underline">Clear</Link>}
      </form>

      {list.length === 0 ? (
        <p className="card mt-6 p-8 text-center text-muted">{filtered ? "No visits match these filters." : "No visit requests yet. They will appear here when families use the Book a visit page."}</p>
      ) : (
        <>
          <h2 className="mt-8 text-2xl font-semibold">Upcoming <span className="font-sans text-base font-normal text-muted">· {upcoming.length}</span></h2>
          {upcoming.length === 0 ? <p className="card mt-4 p-6 text-muted">Nothing upcoming.</p> : <ul className="mt-4 space-y-3">{upcoming.map((v) => <Card key={v.id} v={v} />)}</ul>}
          {past.length > 0 && (
            <>
              <h2 className="mt-10 text-2xl font-semibold">Past <span className="font-sans text-base font-normal text-muted">· {past.length}</span></h2>
              <ul className="mt-4 space-y-3">{past.map((v) => <Card key={v.id} v={v} />)}</ul>
            </>
          )}
        </>
      )}
    </AdminShell>
  );
}
