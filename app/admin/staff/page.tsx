import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { adminConfigured, currentStaff, isAdmin, masterEnabled } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { alertsConfigured, lastAlertStatus } from "@/lib/alerts";
import { listStaff, type Staff } from "@/lib/staff";
import { MIN_PASSWORD, ROLES, roleHelp, roleLabel } from "@/lib/staffShared";
import { addStaff, removeStaff, resetStaffPassword, saveStaff, setMasterPassword } from "./actions";

export const dynamic = "force-dynamic";

const errors: Record<string, string> = {
  fields: "Please enter a name, a valid email address and a role. Nothing was changed.",
  password: `The password must be at least ${MIN_PASSWORD} characters. Nothing was changed.`,
  exists: "There is already an account with that email address.",
  self: "You cannot change your own role, switch yourself off or delete yourself. Ask another owner.",
  selfpw: "Change your own password under My account.",
  lastowner: "That is the only owner account and the master password is switched off, so this would lock everyone out. Make someone else an owner first.",
  master: "Switching the master password off needs you to be signed in with your own owner account, not the master password.",
};
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";
const when = (d: Date | null) => (d ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Karachi" }).format(d) : "never");
// A fresh suggestion each time the page loads; the owner can type their own instead.
const suggestion = () => randomBytes(9).toString("base64url");

function RoleSelect({ id, value }: { id: string; value?: string }) {
  return <select id={id} name="role" defaultValue={value ?? "office"} className={input}>{ROLES.map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}</select>;
}

export default async function AdminStaff({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAdmin("staff"))) redirect("/admin?e=session");
  if (!dbConfigured()) redirect("/admin");
  const q = await searchParams;
  const me = (await currentStaff())!;
  let list: Staff[] = [];
  let failed = false;
  try {
    list = await listStaff();
  } catch (e) {
    console.error(e);
    failed = true;
  }
  const master = await masterEnabled();
  const alertsOn = alertsConfigured();
  const last = lastAlertStatus();
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";

  return (
    <AdminShell signedIn tab="staff">
      <h1 className="text-3xl font-semibold">Staff</h1>
      <p className="mt-2 max-w-3xl text-muted">Give each colleague their own sign-in and only the access they need. You choose a temporary password and pass it to them yourself; they must replace it the first time they sign in.</p>
      <div className="mt-6">
        {q.added && <p role="status" className={ok}>Account created. Give the person their email and temporary password. They will be asked to choose their own password when they first sign in.</p>}
        {q.saved === "1" && <p role="status" className={ok}>Changes saved.</p>}
        {q.saved === "master" && <p role="status" className={ok}>Master password setting saved.</p>}
        {q.reset && <p role="status" className={ok}>Password reset. The person is signed out everywhere and must choose a new password at their next sign-in.</p>}
        {q.deleted && <p role="status" className={ok}>Account deleted.</p>}
        {q.error && <p role="alert" className={bad}>{errors[q.error] ?? "Something went wrong. Please try again."}</p>}
        {failed && <p role="alert" className={bad}>The database could not be reached.</p>}
      </div>

      <form action={addStaff} className="card p-6">
        <h2 className="mb-4 text-xl font-semibold">Add a staff account</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div><label htmlFor="new-name" className={label}>Name</label><input id="new-name" name="name" required maxLength={120} className={input} /></div>
          <div><label htmlFor="new-email" className={label}>Email</label><input id="new-email" name="email" type="email" required maxLength={160} autoComplete="off" className={input} /></div>
          <div><label htmlFor="new-role" className={label}>Role</label><RoleSelect id="new-role" /></div>
          <div><label htmlFor="new-password" className={label}>Temporary password</label><input id="new-password" name="password" required minLength={MIN_PASSWORD} maxLength={200} autoComplete="off" defaultValue={suggestion()} className={`${input} font-mono`} /></div>
        </div>
        <dl className="mt-4 grid gap-x-6 gap-y-1 text-sm text-muted sm:grid-cols-2">{ROLES.map((r) => <div key={r}><dt className="inline font-semibold text-forest-900">{roleLabel[r]}: </dt><dd className="inline">{roleHelp[r]}</dd></div>)}</dl>
        <button className="btn btn-primary mt-6">Create account</button>
      </form>

      <h2 className="mt-10 text-2xl font-semibold">Accounts <span className="font-sans text-base font-normal text-muted">· {list.length} · {list.filter((s) => s.active).length} active</span></h2>
      {list.length === 0 ? <p className="card mt-4 p-6 text-muted">No staff accounts yet. Start with one for yourself, with the Owner role.</p> : (
        <ul className="mt-4 space-y-3">
          {list.map((s) => (
            <li key={s.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-forest-950">{s.name}{s.id === me.id && <span className="ms-2 text-sm font-normal text-muted">(you)</span>}</p>
                  <p className="text-sm text-muted"><span className="ltr">{s.email}</span> · Last signed in: {when(s.last_login_at)}</p>
                  <p className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded-full bg-lime-100 px-2 py-0.5 text-forest-800">{roleLabel[s.role] ?? s.role}</span>
                    {!s.active && <span className="rounded-full bg-line px-2 py-0.5 text-muted">Switched off</span>}
                    {s.active && s.must_change && <span className="rounded-full bg-gold-100 px-2 py-0.5 text-gold-600">Has not chosen a password yet</span>}
                  </p>
                </div>
                {s.id !== me.id && <form action={removeStaff}><input type="hidden" name="id" value={s.id} /><button aria-label={`Delete ${s.name}`} className="h-9 w-9 rounded-full border border-red-200 text-red-700 hover:bg-red-50">✕</button></form>}
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-semibold text-forest-700">Edit</summary>
                <div className="mt-4 grid gap-6 border-t border-line pt-4 lg:grid-cols-2">
                  <form action={saveStaff}>
                    <input type="hidden" name="id" value={s.id} />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div><label htmlFor={`n-${s.id}`} className={label}>Name</label><input id={`n-${s.id}`} name="name" required maxLength={120} defaultValue={s.name} className={input} /></div>
                      <div><label htmlFor={`r-${s.id}`} className={label}>Role</label><RoleSelect id={`r-${s.id}`} value={s.role} /></div>
                    </div>
                    <label className="mt-4 flex items-center gap-2.5"><input type="checkbox" name="active" defaultChecked={s.active} className="h-4 w-4 accent-[#156a3d]" /><span className="font-semibold text-forest-900">Can sign in</span></label>
                    <p className="mt-1 text-sm text-muted">Untick when someone leaves. They are signed out at once and their account is kept.</p>
                    <button className="mt-4 rounded-full bg-forest-800 px-5 py-2 text-sm font-semibold text-white hover:bg-forest-900">Save changes</button>
                  </form>
                  {s.id !== me.id && (
                    <form action={resetStaffPassword}>
                      <input type="hidden" name="id" value={s.id} />
                      <label htmlFor={`p-${s.id}`} className={label}>Reset password</label>
                      <input id={`p-${s.id}`} name="password" required minLength={MIN_PASSWORD} maxLength={200} autoComplete="off" defaultValue={suggestion()} className={`${input} font-mono`} />
                      <p className="mt-1 text-sm text-muted">Give them this temporary password. They must change it at their next sign-in.</p>
                      <button className="mt-4 rounded-full border border-line px-5 py-2 text-sm font-semibold hover:bg-cream">Reset password</button>
                    </form>
                  )}
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}

      <section className="card mt-10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">Email alerts</h2><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${alertsOn ? "bg-lime-100 text-forest-800" : "bg-line text-muted"}`}>{alertsOn ? "Switched on" : "Not set up"}</span></div>
        {alertsOn ? (
          <>
            <p className="mt-2 text-muted">Staff with access to enquiries are emailed when a new admission application, visit request, contact message, job application or alumni registration arrives. Each person chooses which alerts they get under My account.</p>
            <p className="mt-3 text-sm">{last ? <><span className={last.ok ? "font-semibold text-forest-800" : "font-semibold text-red-700"}>{last.ok ? "Last alert: sent." : "Last alert: failed."}</span> {last.detail} ({when(last.at)})</> : <span className="text-muted">No alert has been sent since the website last restarted. Use “Send me a test email” under My account to check.</span>}</p>
          </>
        ) : (
          <>
            <p className="mt-2 text-muted">New enquiries already show as numbers in the menu and on the Home page. To also email staff, add two variables to the <b>thedeenway</b> service in Railway:</p>
            <ol className="mt-3 list-decimal space-y-1.5 ps-5 text-muted">
              <li><code className="rounded bg-cream px-1.5">BREVO_API_KEY</code>: an API key from your Brevo account (SMTP &amp; API → API keys).</li>
              <li><code className="rounded bg-cream px-1.5">ALERT_FROM_EMAIL</code>: a sender address that is verified in Brevo.</li>
            </ol>
          </>
        )}
      </section>

      <section className="card mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">Master password</h2><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${master ? "bg-gold-100 text-gold-600" : "bg-lime-100 text-forest-800"}`}>{master ? "Can still sign in" : "Switched off"}</span></div>
        <p className="mt-2 max-w-3xl text-muted">The password stored in Railway as <code className="rounded bg-cream px-1.5">ADMIN_PASSWORD</code> signs in as an owner with no name attached. Once every owner has a personal account, switch it off so that only named accounts can get in. If you are ever locked out, changing <code className="rounded bg-cream px-1.5">ADMIN_PASSWORD</code> in Railway switches it back on.</p>
        {adminConfigured() && (
          <form action={setMasterPassword} className="mt-4">
            <input type="hidden" name="mode" value={master ? "off" : "on"} />
            <button className="rounded-full border border-line px-5 py-2 text-sm font-semibold hover:bg-cream">{master ? "Switch the master password off" : "Switch the master password back on"}</button>
          </form>
        )}
      </section>
    </AdminShell>
  );
}
