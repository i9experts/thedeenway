import "server-only";
import { dbConfigured } from "./db";
import { site } from "./site";
import { listStaff } from "./staff";
import { alertLabel, roleAreas, type AlertKind } from "./staffShared";

// Email alerts for new enquiries, sent through Brevo's transactional email API.
// Needs two Railway variables: BREVO_API_KEY and ALERT_FROM_EMAIL (a sender verified in Brevo).
// Alerts carry a name, the campus and a link only. Phone numbers and documents stay in the admin panel.

const g = globalThis as unknown as { alertStatus?: { at: Date; ok: boolean; detail: string } };
export const alertsConfigured = () => Boolean(process.env.BREVO_API_KEY && process.env.ALERT_FROM_EMAIL);
export const lastAlertStatus = () => g.alertStatus ?? null;

const PAGE: Record<AlertKind, string> = { admission: "/admin/admissions", visit: "/admin/visits", message: "/admin/messages", candidate: "/admin/careers", alumni: "/admin/alumni?status=pending" };
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

async function send(to: { email: string; name: string }, subject: string, lines: string[], link: string) {
  const text = [...lines, "", `Open the admin panel: ${link}`, "", "You are receiving this because alerts are switched on in your Deenway admin account. Change this under My account."].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;color:#14301f;line-height:1.5">${lines.map((l) => `<p style="margin:0 0 8px">${esc(l)}</p>`).join("")}<p style="margin:20px 0"><a href="${esc(link)}" style="background:#0f4d2f;color:#fff;padding:10px 20px;border-radius:999px;text-decoration:none;font-weight:bold">Open the admin panel</a></p><p style="font-size:13px;color:#667">You are receiving this because alerts are switched on in your Deenway admin account. Change this under My account.</p></div>`;
  const res = await fetch(`${process.env.BREVO_API_URL || "https://api.brevo.com"}/v3/smtp/email`, {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY!, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: "The Deenway School website", email: process.env.ALERT_FROM_EMAIL }, to: [to], subject, textContent: text, htmlContent: html }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Brevo answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

/**
 * Tells the right staff about a new enquiry. Never throws and is not awaited by the public forms,
 * so a mail problem can never stop a family's submission from being saved.
 */
export async function notify(kind: AlertKind, e: { who: string; campus: string | null; campusName?: string; detail?: string }) {
  if (!alertsConfigured() || !dbConfigured()) return;
  try {
    const staff = (await listStaff()).filter((s) => s.active && roleAreas[s.role]?.includes("enquiries") && s.alerts.includes(kind) && (!s.alert_campus || !e.campus || s.alert_campus === e.campus));
    if (staff.length === 0) return;
    const subject = `${alertLabel[kind].replace(/^New /, "New: ").replace(/s$/, "")} – ${e.who}`.slice(0, 150);
    const lines = [`${alertLabel[kind].replace(/s$/, "")} on the website.`, `From: ${e.who}`, ...(e.campusName ? [`Campus: ${e.campusName}`] : []), ...(e.detail ? [e.detail] : [])];
    const results = await Promise.allSettled(staff.map((s) => send({ email: s.email, name: s.name }, subject, lines, site.url + PAGE[kind])));
    const failed = results.filter((r) => r.status === "rejected") as PromiseRejectedResult[];
    g.alertStatus = failed.length ? { at: new Date(), ok: false, detail: String(failed[0].reason?.message ?? failed[0].reason).slice(0, 300) } : { at: new Date(), ok: true, detail: `Sent to ${staff.length} ${staff.length === 1 ? "person" : "people"}.` };
    if (failed.length) console.error("alerts: could not send", failed[0].reason);
  } catch (err) {
    g.alertStatus = { at: new Date(), ok: false, detail: String((err as Error)?.message ?? err).slice(0, 300) };
    console.error("alerts: could not send", err);
  }
}

/** A test email to one address. Returns "" on success, otherwise what went wrong. */
export async function sendTestAlert(to: { email: string; name: string }) {
  if (!alertsConfigured()) return "Email alerts are not set up yet.";
  try {
    await send(to, "Test alert from The Deenway School website", ["This is a test. Email alerts are working.", "You will get an email like this when a new enquiry arrives."], `${site.url}/admin/home`);
    g.alertStatus = { at: new Date(), ok: true, detail: "Test email sent." };
    return "";
  } catch (err) {
    const detail = String((err as Error)?.message ?? err).slice(0, 300);
    g.alertStatus = { at: new Date(), ok: false, detail };
    return detail;
  }
}
