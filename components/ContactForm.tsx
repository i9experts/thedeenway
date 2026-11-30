"use client";

import { track } from "@/lib/analyticsShared";
import { useState, type FormEvent } from "react";
import { TOPICS, type ContactText } from "@/lib/contactShared";

export default function ContactForm({ t, locale, campuses }: { t: ContactText; locale: string; campuses: { id: string; name: string }[] }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const er: Record<string, string> = {};
    if (!data.name?.trim()) er.name = t.errRequired;
    const digits = (data.phone ?? "").replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) er.phone = t.errPhone;
    if (data.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) er.email = t.errEmail;
    if ((data.message ?? "").trim().length < 10) er.message = data.message?.trim() ? t.errShort : t.errRequired;
    setErrors(er);
    setBanner("");
    if (Object.keys(er).length) {
      (form.elements.namedItem(Object.keys(er)[0]) as HTMLElement | null)?.focus();
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, locale }) });
      const out = await res.json().catch(() => ({}));
      if (res.ok && out.ok) {
        track("generate_lead", { form: "contact" });
        setDone(true);
      }
      else if (out.error === "fix") {
        const map: Record<string, string> = { name: t.errRequired, phone: t.errPhone, email: t.errEmail, message: t.errShort };
        setErrors(Object.fromEntries((out.invalid as string[]).map((k) => [k, map[k] ?? t.errRequired])));
        setBanner(t.errRequired);
      } else setBanner(out.error === "many" ? t.errMany : t.errServer);
    } catch {
      setBanner(t.errServer);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div role="status" className="card p-8 text-center sm:p-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-lime-100 text-forest-700">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </span>
        <h3 className="mt-4 text-2xl font-semibold">{t.okTitle}</h3>
        <p className="mx-auto mt-2 max-w-md text-muted">{t.okText}</p>
        <button type="button" onClick={() => setDone(false)} className="btn btn-ghost mt-6">{t.again}</button>
      </div>
    );
  }

  const cls = (k: string) => `mt-1.5 block w-full rounded-xl border bg-white px-4 py-3 outline-none transition focus:border-forest-600 focus:ring-4 focus:ring-lime-100 ${errors[k] ? "border-red-500" : "border-line"}`;
  const label = "block font-semibold text-forest-900";
  const Err = ({ k }: { k: string }) => (errors[k] ? <p role="alert" className="mt-1.5 text-sm text-red-700">{errors[k]}</p> : null);

  return (
    <form onSubmit={submit} noValidate className="card p-6 sm:p-8">
      <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {banner && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">{banner}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="cf-name" className={label}>{t.name} *</label><input id="cf-name" name="name" autoComplete="name" className={cls("name")} /><Err k="name" /></div>
        <div><label htmlFor="cf-phone" className={label}>{t.phone} *</label><input id="cf-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="03XX XXXXXXX" dir="ltr" className={cls("phone")} /><Err k="phone" /></div>
        <div className="sm:col-span-2"><label htmlFor="cf-email" className={label}>{t.email} <span className="font-normal text-muted">({t.optional})</span></label><input id="cf-email" name="email" type="email" autoComplete="email" dir="ltr" className={cls("email")} /><Err k="email" /></div>
        <div>
          <label htmlFor="cf-topic" className={label}>{t.topic}</label>
          <select id="cf-topic" name="topic" defaultValue="admissions" className={cls("topic")}>{TOPICS.map((k) => <option key={k} value={k}>{t.topics[k]}</option>)}</select>
        </div>
        <div>
          <label htmlFor="cf-campus" className={label}>{t.campus}</label>
          <select id="cf-campus" name="campus" defaultValue="" className={cls("campus")}>
            <option value="">{t.anyCampus}</option>
            {campuses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2"><label htmlFor="cf-msg" className={label}>{t.message} *</label><textarea id="cf-msg" name="message" rows={5} maxLength={3000} className={cls("message")} /><Err k="message" /></div>
      </div>
      <button disabled={busy} className="btn btn-primary mt-7 disabled:opacity-60">{busy ? t.sending : t.submit}</button>
      <p className="mt-4 text-sm text-muted">{t.privacy}</p>
    </form>
  );
}
