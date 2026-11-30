"use client";

import { track } from "@/lib/analyticsShared";
import { useState, type FormEvent } from "react";
import { longDay, visitDayProblem, type VisitText } from "@/lib/visitsShared";

type Props = { t: VisitText; locale: "en" | "ur" | "ar"; campuses: { id: string; name: string }[]; slots: string[]; days: number[]; closed: string[]; today: string; minDay: string; maxDay: string; grades: string[]; initialCampus: string };

export default function VisitForm({ t, locale, campuses, slots, days, closed, today, minDay, maxDay, grades, initialCampus }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ day: string; slot: string; campus: string } | null>(null);
  const msg: Record<string, string> = { required: t.errRequired, phone: t.errPhone, email: t.errEmail, range: t.errRange, day: t.errDay, closed: t.errClosed };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const er: Record<string, string> = {};
    if (!data.name?.trim()) er.name = t.errRequired;
    const digits = (data.phone ?? "").replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) er.phone = t.errPhone;
    if (data.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) er.email = t.errEmail;
    if (!data.campus) er.campus = t.errRequired;
    if (!data.date) er.date = t.errRequired;
    else {
      const p = visitDayProblem(data.date, { days, closed }, today);
      if (p) er.date = msg[p];
    }
    if (!data.time) er.time = t.errRequired;
    setErrors(er);
    setBanner("");
    if (Object.keys(er).length) {
      (form.elements.namedItem(Object.keys(er)[0]) as HTMLElement | null)?.focus();
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/visits", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, locale }) });
      const out = await res.json().catch(() => ({}));
      if (res.ok && out.ok) track("generate_lead", { form: "campus_visit", campus: data.campus });
      if (res.ok && out.ok) setDone({ day: data.date, slot: data.time, campus: campuses.find((c) => c.id === data.campus)?.name ?? "" });
      else if (out.error === "fix") {
        setErrors(Object.fromEntries(Object.entries(out.invalid as Record<string, string>).map(([k, v]) => [k, msg[v] ?? t.errRequired])));
        setBanner(t.errRequired);
      } else setBanner(out.error === "many" ? t.errMany : out.error === "closed" ? t.closedText : t.errServer);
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
        <p className="mt-3 font-semibold text-forest-900">{done.campus} · {longDay(done.day, locale)} · <span className="ltr">{done.slot}</span></p>
        <p className="mx-auto mt-3 max-w-md text-muted">{t.okText}</p>
        <button type="button" onClick={() => setDone(null)} className="btn btn-ghost mt-6">{t.again}</button>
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
        <div className="sm:col-span-2">
          <label htmlFor="vf-campus" className={label}>{t.campus} *</label>
          <select id="vf-campus" name="campus" defaultValue={campuses.some((c) => c.id === initialCampus) ? initialCampus : campuses.length === 1 ? campuses[0].id : ""} className={cls("campus")}>
            <option value="">{t.chooseCampus}</option>
            {campuses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <Err k="campus" />
        </div>
        <div><label htmlFor="vf-date" className={label}>{t.date} *</label><input id="vf-date" name="date" type="date" min={minDay} max={maxDay} className={cls("date")} /><Err k="date" /></div>
        <div>
          <label htmlFor="vf-time" className={label}>{t.time} *</label>
          <select id="vf-time" name="time" defaultValue={slots.length === 1 ? slots[0] : ""} dir="ltr" className={cls("time")}>
            <option value="">—</option>
            {slots.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <Err k="time" />
        </div>
        <div><label htmlFor="vf-name" className={label}>{t.name} *</label><input id="vf-name" name="name" autoComplete="name" maxLength={120} className={cls("name")} /><Err k="name" /></div>
        <div><label htmlFor="vf-phone" className={label}>{t.phone} *</label><input id="vf-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="03XX XXXXXXX" dir="ltr" className={cls("phone")} /><Err k="phone" /></div>
        <div><label htmlFor="vf-email" className={label}>{t.email} {opt}</label><input id="vf-email" name="email" type="email" autoComplete="email" dir="ltr" className={cls("email")} /><Err k="email" /></div>
        <div>
          <label htmlFor="vf-grade" className={label}>{t.grade} {opt}</label>
          <select id="vf-grade" name="grade" defaultValue="" className={cls("grade")}>
            <option value="">{t.anyGrade}</option>
            {grades.map((gr) => <option key={gr} value={gr}>{gr}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2"><label htmlFor="vf-note" className={label}>{t.note} {opt}</label><textarea id="vf-note" name="note" rows={3} maxLength={1000} placeholder={t.noteHint} className={cls("note")} /></div>
      </div>
      <button disabled={busy} className="btn btn-primary mt-7 disabled:opacity-60">{busy ? t.sending : t.submit}</button>
      <p className="mt-4 text-sm text-muted">{t.privacy}</p>
    </form>
  );
}
