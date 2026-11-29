import Link from "next/link";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/Shell";
import { currentStaff } from "@/lib/auth";
import { alertsConfigured } from "@/lib/alerts";
import { getStaff } from "@/lib/staff";
import { ALERT_KINDS, MIN_PASSWORD, alertLabel, roleHelp, roleLabel } from "@/lib/staffShared";
import { CAMPUS_IDS } from "@/lib/admissionsShared";
import en from "@/content/en";
import { changeMyPassword, saveMyAlerts, sendMyTestAlert, signOutEverywhere } from "../staff/actions";

export const dynamic = "force-dynamic";

const errors: Record<string, string> = {
  current: "Your current password is not correct. Nothing was changed.",
  short: `The new password must be at least ${MIN_PASSWORD} characters. Nothing was changed.`,
  match: "The two new passwords are not the same. Nothing was changed.",
  same: "The new password must be different from the current one. Nothing was changed.",
};
const input = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100";
const label = "block font-semibold text-forest-900";

export default async function AccountPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await currentStaff();
  if (!me) redirect("/admin?e=session");
  const q = await searchParams;
  const ok = "mb-6 rounded-xl border border-lime-400 bg-lime-100 px-4 py-3 text-forest-900";
  const bad = "mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800";

  if (me.master) {
    return (
      <AdminShell signedIn tab="account">
        <div className="card mx-auto max-w-xl p-8">
          <h1 className="text-2xl font-semibold">Master password</h1>
          <p className="mt-3 text-muted">You are signed in with the master password from Railway, which has no personal account. Create one for yourself under Staff, then sign in with your email.</p>
          <Link href="/admin/staff" className="btn btn-primary mt-6">Go to Staff</Link>
        </div>
      </AdminShell>
    );
  }
  const staff = await getStaff(me.id);
  if (!staff) redirect("/admin?e=session");
  const enquiries = me.areas.includes("enquiries");
  const alertsOn = alertsConfigured();

  return (
    <AdminShell signedIn tab="account">
      <h1 className="text-3xl font-semibold">{me.mustChange ? "Choose your password" : "My account"}</h1>
      <p className="mt-2 text-muted">{me.name} · <span className="ltr">{me.email}</span> · {roleLabel[me.role]}: {roleHelp[me.role]}</p>
      <div className="mt-6">
        {me.mustChange && <p role="status" className="mb-6 rounded-xl border border-gold-300 bg-gold-100 px-4 py-3 text-forest-950">Before you start, replace the temporary password you were given with one only you know.</p>}
        {q.saved === "password" && <p role="status" className={ok}>Password changed. Any other device you were signed in on has been signed out.</p>}
        {q.saved === "alerts" && <p role="status" className={ok}>Alert choices saved.</p>}
        {q.saved === "test" && <p role="status" className={ok}>Test email sent to {me.email}. Check your inbox and spam folder.</p>}
        {q.error === "test" && <p role="alert" className={bad}>The test email could not be sent. {q.detail}</p>}
        {q.error && errors[q.error] && <p role="alert" className={bad}>{errors[q.error]}</p>}
      </div>

      <form action={changeMyPassword} className="card max-w-xl p-6">
        <h2 className="mb-4 text-xl font-semibold">{me.mustChange ? "Set a new password" : "Change password"}</h2>
        <label htmlFor="pw-current" className={label}>{me.mustChange ? "Temporary password" : "Current password"}</label>
        <input id="pw-current" name="current" type="password" required autoComplete="current-password" className={input} />
        <label htmlFor="pw-next" className={`${label} mt-4`}>New password</label>
        <input id="pw-next" name="next" type="password" required minLength={MIN_PASSWORD} autoComplete="new-password" className={input} />
        <p className="mt-1 text-sm text-muted">At least {MIN_PASSWORD} characters. A few unrelated words work well.</p>
        <label htmlFor="pw-again" className={`${label} mt-4`}>New password again</label>
        <input id="pw-again" name="again" type="password" required minLength={MIN_PASSWORD} autoComplete="new-password" className={input} />
        <button className="btn btn-primary mt-6">Save password</button>
      </form>

      {!me.mustChange && enquiries && (
        <section className="card mt-6 max-w-xl p-6">
          <h2 className="text-xl font-semibold">Email alerts</h2>
          <p className="mb-4 mt-1 text-muted">{alertsOn ? `Sent to ${me.email} the moment something new arrives. Alerts carry a name and a link only; details stay in the admin panel.` : "Email alerts are not set up for the website yet. Your choices are saved and will apply once a school owner switches alerts on."}</p>
          <form action={saveMyAlerts}>
            <fieldset>
              <legend className={label}>Email me about</legend>
              <div className="mt-2 space-y-1.5">
                {ALERT_KINDS.map((k) => <label key={k} className="flex items-center gap-2.5"><input type="checkbox" name={`alert_${k}`} defaultChecked={staff.alerts.includes(k)} className="h-4 w-4 accent-[#156a3d]" />{alertLabel[k]}</label>)}
              </div>
            </fieldset>
            <label htmlFor="al-campus" className={`${label} mt-4`}>For which campus</label>
            <select id="al-campus" name="campus" defaultValue={staff.alert_campus ?? ""} className={input}>
              <option value="">All campuses</option>
              {CAMPUS_IDS.map((c) => <option key={c} value={c}>{en.campusNames[c]} only</option>)}
            </select>
            <p className="mt-1 text-sm text-muted">Enquiries that name no campus are sent to everyone.</p>
            <button className="mt-5 rounded-full bg-forest-800 px-6 py-2.5 font-semibold text-white hover:bg-forest-900">Save alerts</button>
          </form>
          {alertsOn && <form action={sendMyTestAlert} className="mt-4 border-t border-line pt-4"><button className="rounded-full border border-line px-5 py-2 text-sm font-semibold hover:bg-cream">Send me a test email</button></form>}
        </section>
      )}

      {!me.mustChange && (
        <form action={signOutEverywhere} className="mt-6 max-w-xl">
          <button className="text-sm font-semibold text-forest-700 underline-offset-4 hover:underline">Sign out on every device</button>
        </form>
      )}
    </AdminShell>
  );
}
