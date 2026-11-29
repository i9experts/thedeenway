import Link from "next/link";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { isAdmin } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { countNewMessages, listMessages, type Message } from "@/lib/messages";
import { MSG_STATUSES, TOPICS, msgLabel, topicLabelEn, type MsgStatus } from "@/lib/contactShared";
import { CAMPUS_IDS, phoneDigits } from "@/lib/admissionsShared";
import en from "@/content/en";
import { removeMessage, saveMessage } from "../actions";

export const dynamic = "force-dynamic";

const tone: Record<MsgStatus, string> = { new: "bg-gold-100 text-gold-600", replied: "bg-lime-100 text-forest-800", closed: "bg-line text-muted" };
const when = (d: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Karachi" }).format(d);
const campusName = (c: string | null) => (c ? en.campusNames[c as keyof typeof en.campusNames] ?? c : "Any campus");

function wa(phone: string, name: string) {
  let d = phoneDigits(phone);
  if (d.startsWith("0")) d = "92" + d.slice(1);
  return `https://wa.me/${d}?text=${encodeURIComponent(`Assalamu Alaikum ${name}. This is The Deenway School, replying to your message on our website.`)}`;
}

export default async function AdminMessages({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("enquiries"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  const f = {
    status: (MSG_STATUSES as readonly string[]).includes(q.status ?? "") ? q.status : undefined,
    topic: (TOPICS as readonly string[]).includes(q.topic ?? "") ? q.topic : undefined,
    campus: (CAMPUS_IDS as readonly string[]).includes(q.campus ?? "") ? q.campus : undefined,
  };
  let msgs: Message[] = [];
  let fresh = 0;
  let failed = false;
  try {
    [msgs, fresh] = await Promise.all([listMessages(f), countNewMessages()]);
  } catch (e) {
    console.error(e);
    failed = true;
  }
  const filtered = Object.values(f).some(Boolean);
  const select = "rounded-lg border border-line bg-white px-3 py-2 text-sm";
  const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";

  return (
    <AdminShell signedIn tab="messages">
      <h1 className="text-3xl font-semibold">Messages</h1>
      <p className="mt-2 max-w-3xl text-muted">Messages sent through the contact form on the website. {fresh > 0 ? `${fresh} new, waiting for a reply.` : "No new messages waiting."} Reply by WhatsApp, phone or email, then mark the message as replied.</p>
      <div className="mt-6">
        {q.saved && <p role="status" className={ok}>Changes saved.</p>}
        {q.deleted && <p role="status" className={ok}>Message deleted.</p>}
        {failed && <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">The database could not be reached.</p>}
      </div>

      <form className="flex flex-wrap items-center gap-3">
        <select name="status" defaultValue={f.status ?? ""} aria-label="Status" className={select}>
          <option value="">All statuses</option>
          {MSG_STATUSES.map((s) => <option key={s} value={s}>{msgLabel[s]}</option>)}
        </select>
        <select name="topic" defaultValue={f.topic ?? ""} aria-label="Topic" className={select}>
          <option value="">All topics</option>
          {TOPICS.map((s) => <option key={s} value={s}>{topicLabelEn[s]}</option>)}
        </select>
        <select name="campus" defaultValue={f.campus ?? ""} aria-label="Campus" className={select}>
          <option value="">All campuses</option>
          {CAMPUS_IDS.map((c) => <option key={c} value={c}>{en.campusNames[c]}</option>)}
        </select>
        <button className="rounded-full bg-forest-800 px-4 py-2 text-sm font-semibold text-white">Filter</button>
        {filtered && <Link href="/admin/messages" className="text-sm font-semibold text-forest-700 hover:underline">Clear</Link>}
      </form>

      {msgs.length === 0 ? (
        <p className="card mt-6 p-8 text-center text-muted">{filtered ? "No messages match these filters." : "No messages yet. They will appear here when visitors use the contact form."}</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {msgs.map((m) => (
            <li key={m.id} className={`card p-5 ${m.status === "new" ? "border-s-4 border-s-gold-500" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                <div className="min-w-0">
                  <p className="font-semibold text-forest-950" dir="auto">{m.name}</p>
                  <p className="text-sm text-muted">{topicLabelEn[m.topic]} · {campusName(m.campus)} · {when(m.created_at)}</p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${tone[m.status]}`}>{msgLabel[m.status]}</span>
              </div>
              <p className="mt-3 whitespace-pre-line text-forest-950" dir="auto">{m.body}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a href={wa(m.phone, m.name)} target="_blank" rel="noopener" className="rounded-full bg-[#1f8a4c] px-4 py-2 text-sm font-semibold text-white hover:bg-forest-700">WhatsApp</a>
                <a href={`tel:${m.phone}`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-cream">Call {m.phone}</a>
                {m.email && <a href={`mailto:${m.email}?subject=${encodeURIComponent("Your message to The Deenway School")}`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-cream">Email {m.email}</a>}
              </div>
              <details className="mt-3" open={m.status === "new"}>
                <summary className="cursor-pointer text-sm font-semibold text-forest-700">Update{m.note ? " · has a note" : ""}</summary>
                <div className="mt-3 grid gap-3 border-t border-line pt-3 sm:grid-cols-[1fr_auto]">
                  <form action={saveMessage} className="grid gap-3 sm:grid-cols-[12rem_1fr_auto] sm:items-end">
                    <input type="hidden" name="id" value={m.id} />
                    <div>
                      <label htmlFor={`ms-${m.id}`} className="block text-sm font-semibold text-forest-900">Status</label>
                      <select id={`ms-${m.id}`} name="status" defaultValue={m.status} className={input}>{MSG_STATUSES.map((s) => <option key={s} value={s}>{msgLabel[s]}</option>)}</select>
                    </div>
                    <div>
                      <label htmlFor={`mn-${m.id}`} className="block text-sm font-semibold text-forest-900">Internal note</label>
                      <input id={`mn-${m.id}`} name="note" maxLength={2000} defaultValue={m.note} placeholder="e.g. Called, visiting on Saturday" className={input} />
                    </div>
                    <button className="rounded-full bg-forest-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-900">Save</button>
                  </form>
                  <form action={removeMessage} className="sm:self-end">
                    <input type="hidden" name="id" value={m.id} />
                    <button className="w-full rounded-full border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50">Delete</button>
                  </form>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
