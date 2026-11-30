"use client";

import { track } from "@/lib/analyticsShared";
import { useState, type FormEvent } from "react";
import type { CareersText } from "@/lib/careersShared";
import { MAX_CV_BYTES } from "@/lib/careersShared";

export default function JobApplyForm({ t, jobId, uploads }: { t: CareersText; jobId?: number; uploads: boolean }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const er: Record<string, string> = {};
    if (!get("name")) er.name = t.errRequired;
    const digits = get("phone").replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) er.phone = t.errPhone;
    if (get("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get("email"))) er.email = t.errEmail;
    if (!get("experience")) er.experience = t.errRequired;
    const file = data.get("cv");
    if (file instanceof File && file.size > 0 && (!/\.(pdf|docx)$/i.test(file.name) || file.size > MAX_CV_BYTES)) er.cv = t.errFile;
    setErrors(er);
    setBanner("");
    if (Object.keys(er).length) {
      (form.elements.namedItem(Object.keys(er)[0]) as HTMLElement | null)?.focus();
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/careers", { method: "POST", body: data });
      const out = await res.json().catch(() => ({}));
      if (res.ok && out.ok) {
        track("generate_lead", { form: "job_application" });
        setDone(true);
      }
      else if (out.error === "fix") {
        const map: Record<string, string> = { name: t.errRequired, phone: t.errPhone, email: t.errEmail, experience: t.errRequired };
        setErrors(Object.fromEntries((out.invalid as string[]).map((k) => [k, map[k] ?? t.errRequired])));
        setBanner(t.errRequired);
      } else setBanner(out.error === "many" ? t.errMany : out.error === "file" ? t.errFile : out.error === "closed" ? t.closed : t.errServer);
    } catch {
      setBanner(t.errServer);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div role="status" className="card p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-lime-100 text-forest-700">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </span>
        <h3 className="mt-4 text-2xl font-semibold">{t.okTitle}</h3>
        <p className="mx-auto mt-2 max-w-md text-muted">{t.okText}</p>
      </div>
    );
  }

  const cls = (k: string) => `mt-1.5 block w-full rounded-xl border bg-white px-4 py-3 outline-none transition focus:border-forest-600 focus:ring-4 focus:ring-lime-100 ${errors[k] ? "border-red-500" : "border-line"}`;
  const label = "block font-semibold text-forest-900";
  const Err = ({ k }: { k: string }) => (errors[k] ? <p role="alert" className="mt-1.5 text-sm text-red-700">{errors[k]}</p> : null);
  const Opt = () => <span className="font-normal text-muted"> ({t.optional})</span>;

  return (
    <form onSubmit={submit} noValidate className="card p-6 sm:p-8">
      {jobId && <input type="hidden" name="jobId" value={jobId} />}
      {/* Hidden from people; only bots fill it in. */}
      <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {banner && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">{banner}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="ja-name" className={label}>{t.name} *</label><input id="ja-name" name="name" autoComplete="name" className={cls("name")} /><Err k="name" /></div>
        <div><label htmlFor="ja-phone" className={label}>{t.phone} *</label><input id="ja-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="03XX XXXXXXX" dir="ltr" className={cls("phone")} /><Err k="phone" /></div>
        <div><label htmlFor="ja-email" className={label}>{t.email}<Opt /></label><input id="ja-email" name="email" type="email" autoComplete="email" dir="ltr" className={cls("email")} /><Err k="email" /></div>
        <div><label htmlFor="ja-city" className={label}>{t.city}<Opt /></label><input id="ja-city" name="city" className={cls("city")} /></div>
        <div className="sm:col-span-2"><label htmlFor="ja-exp" className={label}>{t.experience} *</label><textarea id="ja-exp" name="experience" rows={4} maxLength={2000} className={cls("experience")} /><Err k="experience" /></div>
        <div className="sm:col-span-2"><label htmlFor="ja-msg" className={label}>{t.message}<Opt /></label><textarea id="ja-msg" name="message" rows={3} maxLength={2000} className={cls("message")} /></div>
        {uploads && (
          <div className="sm:col-span-2">
            <label htmlFor="ja-cv" className={label}>{t.cv}<Opt /></label>
            <input id="ja-cv" name="cv" type="file" accept=".pdf,.docx" className="mt-1.5 block w-full text-sm file:me-3 file:rounded-full file:border-0 file:bg-forest-800 file:px-4 file:py-2 file:font-semibold file:text-white" />
            <p className="mt-1 text-sm text-muted">{t.cvHelp}</p>
            <Err k="cv" />
          </div>
        )}
      </div>
      <button disabled={busy} className="btn btn-gold mt-7 disabled:opacity-60">{busy ? t.sending : t.submit}</button>
      <p className="mt-4 text-sm text-muted">{t.privacy}</p>
    </form>
  );
}
