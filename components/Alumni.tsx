"use client";

import { track } from "@/lib/analyticsShared";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ALUM_MIN_YEAR, type AlumniText, type PublicAlum } from "@/lib/alumniShared";

export function AlumCard({ a, t, campusNames }: { a: PublicAlum; t: AlumniText; campusNames: Record<string, string> }) {
  const meta = [a.year ? t.classOf.replace("{y}", String(a.year)) : "", a.campus ? campusNames[a.campus] ?? "" : ""].filter(Boolean).join(" · ");
  return (
    <article className="card flex h-full flex-col p-6">
      <div className="flex items-center gap-4">
        {a.photo ? (
          <img src={a.photo} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-full object-cover object-top" />
        ) : (
          <span className="pattern-dark flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-forest-900 font-display text-2xl font-semibold text-gold-300" aria-hidden="true">{a.name.trim()[0]}</span>
        )}
        <div className="min-w-0">
          <h3 className="text-xl font-semibold" dir="auto">{a.name}</h3>
          {meta && <p className="text-sm text-muted">{meta}</p>}
        </div>
      </div>
      {a.now && <p className="mt-4 font-semibold text-gold-600" dir="auto">{a.now}</p>}
      {a.story && <p className="mt-2 whitespace-pre-line text-[0.95rem] text-muted" dir="auto">{a.story}</p>}
    </article>
  );
}

/** Home page: alumni the school has chosen to feature. Hidden when there are none. */
export function AlumniSection({ t, locale, campusNames }: { t: AlumniText; locale: string; campusNames: Record<string, string> }) {
  const [list, setList] = useState<PublicAlum[]>([]);
  useEffect(() => {
    let alive = true;
    fetch("/api/alumni")
      .then((r) => (r.ok ? r.json() : { alumni: [] }))
      .then((d) => alive && setList(d.alumni ?? []))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  if (list.length === 0) return null;

  return (
    <section className="py-16 sm:py-24" aria-labelledby="alumni-home-title">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow">{t.eyebrow}</p>
            <h2 id="alumni-home-title" className="mt-3 text-3xl font-semibold sm:text-4xl">{t.homeTitle}</h2>
            <p className="mt-3 text-lg text-muted">{t.homeLead}</p>
          </div>
          <Link href={`/${locale}/alumni`} className="btn btn-ghost">{t.viewAll}</Link>
        </div>
        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.map((a) => <li key={a.id}><AlumCard a={a} t={t} campusNames={campusNames} /></li>)}
        </ul>
      </div>
    </section>
  );
}

/** "Join the alumni network" form. */
export function AlumniForm({ t, campuses }: { t: AlumniText; campuses: { id: string; name: string }[] }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const thisYear = new Date().getFullYear();
  const msg: Record<string, string> = { name: t.errRequired, phone: t.errPhone, email: t.errEmail, year: t.errYear };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const er: Record<string, string> = {};
    if (!data.name?.trim()) er.name = t.errRequired;
    const y = data.year?.trim();
    if (y && (!/^\d{4}$/.test(y) || Number(y) < ALUM_MIN_YEAR || Number(y) > thisYear)) er.year = t.errYear;
    const digits = (data.phone ?? "").replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) er.phone = t.errPhone;
    if (data.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) er.email = t.errEmail;
    setErrors(er);
    setBanner("");
    if (Object.keys(er).length) {
      (form.elements.namedItem(Object.keys(er)[0]) as HTMLElement | null)?.focus();
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/alumni", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, consent: data.consent === "on" }) });
      const out = await res.json().catch(() => ({}));
      if (res.ok && out.ok) {
        track("generate_lead", { form: "alumni" });
        setDone(true);
      }
      else if (out.error === "fix") {
        setErrors(Object.fromEntries((out.invalid as string[]).map((k) => [k, msg[k] ?? t.errRequired])));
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
  const opt = <span className="font-normal text-muted">({t.optional})</span>;
  const Err = ({ k }: { k: string }) => (errors[k] ? <p role="alert" className="mt-1.5 text-sm text-red-700">{errors[k]}</p> : null);

  return (
    <form onSubmit={submit} noValidate className="card p-6 sm:p-8">
      <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {banner && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">{banner}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2"><label htmlFor="al-name" className={label}>{t.name} *</label><input id="al-name" name="name" autoComplete="name" maxLength={120} className={cls("name")} /><Err k="name" /></div>
        <div><label htmlFor="al-year" className={label}>{t.year} {opt}</label><input id="al-year" name="year" inputMode="numeric" maxLength={4} placeholder={String(thisYear - 1)} dir="ltr" className={cls("year")} /><Err k="year" /></div>
        <div>
          <label htmlFor="al-campus" className={label}>{t.campus} {opt}</label>
          <select id="al-campus" name="campus" defaultValue="" className={cls("campus")}>
            <option value="">{t.anyCampus}</option>
            {campuses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div><label htmlFor="al-phone" className={label}>{t.phone} *</label><input id="al-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="03XX XXXXXXX" dir="ltr" className={cls("phone")} /><Err k="phone" /></div>
        <div><label htmlFor="al-email" className={label}>{t.email} {opt}</label><input id="al-email" name="email" type="email" autoComplete="email" dir="ltr" className={cls("email")} /><Err k="email" /></div>
        <div className="sm:col-span-2"><label htmlFor="al-now" className={label}>{t.now} {opt}</label><input id="al-now" name="now" maxLength={200} placeholder={t.nowHint} className={cls("now")} /></div>
        <div className="sm:col-span-2"><label htmlFor="al-story" className={label}>{t.story} {opt}</label><textarea id="al-story" name="story" rows={4} maxLength={1500} className={cls("story")} /></div>
      </div>
      <label className="mt-5 flex items-start gap-3">
        <input type="checkbox" name="consent" className="mt-1 h-5 w-5 shrink-0 accent-[#156a3d]" />
        <span>{t.consent}</span>
      </label>
      <button disabled={busy} className="btn btn-primary mt-7 disabled:opacity-60">{busy ? t.sending : t.submit}</button>
      <p className="mt-4 text-sm text-muted">{t.privacy}</p>
    </form>
  );
}
