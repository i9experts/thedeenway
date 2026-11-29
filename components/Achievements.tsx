"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ACH_CATS, monthYear, type AchCat, type AchievementsText, type PublicAchievement } from "@/lib/achievementsShared";

type Loc = "en" | "ur" | "ar";

function Trophy() {
  return (
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M8.5 20h7M10 17h4" />
    </svg>
  );
}

export function AchievementCard({ a, t, locale, campusNames }: { a: PublicAchievement; t: AchievementsText; locale: Loc; campusNames: Record<string, string> }) {
  const by = [a.who, a.campus ? campusNames[a.campus] ?? "" : ""].filter(Boolean);
  return (
    <article className="card flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[16/10] overflow-hidden bg-forest-900">
        {a.photo ? <img src={a.photo} alt="" loading="lazy" className="h-full w-full object-cover" /> : <div className="pattern-dark flex h-full w-full items-center justify-center text-gold-300"><Trophy /></div>}
        <span className="absolute start-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-forest-900">{t.categories[a.category]}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm font-semibold text-gold-600">{a.when ?? monthYear(a.day, locale)}</p>
        <h3 className="mt-1 text-xl font-semibold" dir="auto">{a.title}</h3>
        {by.length > 0 && <p className="mt-1 text-sm font-semibold text-forest-800" dir="auto">{by.join(" · ")}</p>}
        {a.detail && <p className="mt-3 whitespace-pre-line text-[0.95rem] text-muted" dir="auto">{a.detail}</p>}
      </div>
    </article>
  );
}

/** Achievements page: category chips, then cards (newest first). */
export function AchievementsBrowser({ list, t, locale, campusNames }: { list: PublicAchievement[]; t: AchievementsText; locale: Loc; campusNames: Record<string, string> }) {
  const [cat, setCat] = useState<AchCat | "all">("all");
  const used = ACH_CATS.filter((c) => list.some((a) => a.category === c));
  const shown = cat === "all" ? list : list.filter((a) => a.category === cat);
  const chip = (on: boolean) => `rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-forest-800 text-white" : "border border-line bg-white text-forest-900 hover:bg-lime-100"}`;

  return (
    <>
      {used.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label={t.title}>
          <button type="button" aria-pressed={cat === "all"} onClick={() => setCat("all")} className={chip(cat === "all")}>{t.all}</button>
          {used.map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={chip(cat === c)}>{t.categories[c]}</button>)}
        </div>
      )}
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((a) => <li key={a.id}><AchievementCard a={a} t={t} locale={locale} campusNames={campusNames} /></li>)}
      </ul>
    </>
  );
}

/** Home page: achievements the school has chosen to feature. Hidden when there are none. */
export function AchievementsSection({ t, locale, campusNames }: { t: AchievementsText; locale: Loc; campusNames: Record<string, string> }) {
  const [list, setList] = useState<PublicAchievement[]>([]);
  useEffect(() => {
    let alive = true;
    fetch("/api/achievements")
      .then((r) => (r.ok ? r.json() : { achievements: [] }))
      .then((d) => alive && setList(d.achievements ?? []))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  if (list.length === 0) return null;

  return (
    <section className="py-16 sm:py-24" aria-labelledby="ach-home-title">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow">{t.eyebrow}</p>
            <h2 id="ach-home-title" className="mt-3 text-3xl font-semibold sm:text-4xl">{t.homeTitle}</h2>
            <p className="mt-3 text-lg text-muted">{t.homeLead}</p>
          </div>
          <Link href={`/${locale}/achievements`} className="btn btn-ghost">{t.viewAll}</Link>
        </div>
        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.map((a) => <li key={a.id}><AchievementCard a={a} t={t} locale={locale} campusNames={campusNames} /></li>)}
        </ul>
      </div>
    </section>
  );
}
