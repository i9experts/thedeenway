import Link from "next/link";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { currentStaff } from "@/lib/auth";
import { alertsConfigured } from "@/lib/alerts";
import { inboxCounts } from "@/lib/inbox";
import { roleHelp, roleLabel } from "@/lib/staffShared";

export const dynamic = "force-dynamic";

export default async function AdminHome({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await currentStaff();
  if (!me) redirect("/admin?e=session");
  if (me.mustChange) redirect("/admin/account?first=1");
  const q = await searchParams;
  const enquiries = me.areas.includes("enquiries");
  const inbox = enquiries ? await inboxCounts() : null;
  const waiting = inbox
    ? ([["Admission applications", inbox.admissions, "/admin/admissions"], ["Campus visit requests", inbox.visits, "/admin/visits"], ["Contact messages", inbox.messages, "/admin/messages"], ["Job applications", inbox.careers, "/admin/careers"], ["Alumni registrations", inbox.alumni, "/admin/alumni?status=pending"]] as const)
    : [];
  const total = waiting.reduce((n, w) => n + w[1], 0);
  const note = "mb-6 rounded-xl border px-4 py-3";

  return (
    <AdminShell signedIn tab="home">
      <h1 className="text-3xl font-semibold">Assalamu Alaikum, {me.name}</h1>
      <p className="mt-2 text-muted">{roleLabel[me.role]}: {roleHelp[me.role]}</p>
      <div className="mt-6">
        {q.e === "access" && <p role="alert" className={`${note} border-gold-300 bg-gold-100 text-forest-950`}>Your account does not have access to that section. Ask a school owner if you need it.</p>}
        {q.welcome && <p role="status" className={`${note} border-lime-400 bg-lime-100 text-forest-900`}>Your password is set. Welcome.</p>}
        {me.master && <p role="status" className={`${note} border-gold-300 bg-gold-100 text-forest-950`}>You are signed in with the master password. Create a personal account for yourself and each colleague under <Link href="/admin/staff" className="font-semibold underline">Staff</Link>, then keep the master password for emergencies only.</p>}
      </div>

      {inbox && (
        <section aria-labelledby="waiting">
          <h2 id="waiting" className="text-2xl font-semibold">Waiting for a reply <span className="font-sans text-base font-normal text-muted">· {total}</span></h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {waiting.map(([label, n, href]) => (
              <li key={href}>
                <Link href={href} className={`card block h-full p-5 transition hover:shadow-lift ${n > 0 ? "border-s-4 border-s-gold-500" : ""}`}>
                  <p className={`font-display text-4xl font-semibold ${n > 0 ? "text-forest-900" : "text-muted"}`}>{n}</p>
                  <p className="mt-1 font-semibold text-forest-900">{label}</p>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">
            {alertsConfigured() ? <>Email alerts are on. Choose which ones you receive under <Link href="/admin/account" className="font-semibold text-forest-700 underline">My account</Link>.</> : "Email alerts are not set up yet, so new enquiries only show here and as numbers in the menu."}
          </p>
        </section>
      )}

      {!enquiries && <p className="card p-6 text-muted">Use the menu above to manage the website&apos;s content.</p>}
    </AdminShell>
  );
}
