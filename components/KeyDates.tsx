"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fmt, kindTone, rangeLabel, type CalItem, type CalLocale, type CalendarText } from "@/lib/calendarShared";

/** Home page: the next four dates on the calendar. Hidden when there are none. */
export default function KeyDates({ t, locale }: { t: CalendarText; locale: CalLocale }) {
  const [items, setItems] = useState<CalItem[]>([]);
  useEffect(() => {
    let alive = true;
    fetch("/api/calendar")
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => alive && setItems(d.items ?? []))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  if (items.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-forest-900 py-16 text-white sm:py-20" aria-labelledby="dates-title">
      <div className="pattern-dark absolute inset-0" />
      <div className="wrap relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow !text-gold-300 before:!bg-gold-300">{t.eyebrow}</p>
            <h2 id="dates-title" className="mt-3 text-3xl font-semibold text-white sm:text-4xl">{t.homeTitle}</h2>
          </div>
          <Link href={`/${locale}/academic-calendar`} className="btn btn-gold">{t.viewAll}</Link>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((i) => (
            <li key={i.key} className="flex flex-col rounded-[var(--radius-card)] border border-white/15 bg-white/5 p-5">
              <p className="text-sm font-semibold text-gold-300">{fmt(i.start, locale, { month: "long", year: "numeric" })}</p>
              <p className="mt-1 font-display text-2xl font-semibold text-white">{rangeLabel(i.start, i.end, locale)}</p>
              <p className="mt-3 flex-1 text-lg font-semibold text-white" dir="auto">{i.title}</p>
              <p className="mt-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${kindTone[i.kind]}`}>{t.kinds[i.kind]}</span></p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
