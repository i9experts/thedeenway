"use client";

import { useEffect, useState } from "react";
import type { GooglePlace, GoogleText } from "@/lib/googleShared";

export function Stars({ value, label, size = 18 }: { value: number; label: string; size?: number }) {
  return (
    <span role="img" aria-label={label} className="ltr inline-flex gap-0.5 align-middle">
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - (i - 1)));
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="absolute inset-0 text-line"><path fill="currentColor" d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" /></svg>
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="text-gold-500"><path fill="currentColor" d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" /></svg>
            </span>
          </span>
        );
      })}
    </span>
  );
}

function GoogleG() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.2 5.500-4.800 7.200l7.700 6c4.500-4.200 6.900-10.300 6.900-17.700z" />
      <path fill="#FBBC05" d="M10.500 28.600A14.500 14.500 0 0 1 9.500 24c0-1.600.3-3.200.8-4.600l-7.900-6.200A24 24 0 0 0 0 24c0 3.900.9 7.500 2.600 10.800l7.900-6.200z" />
      <path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-7.900 6.200C6.500 42.600 14.600 48 24 48z" />
    </svg>
  );
}

/** Home page: live Google rating and recent reviews, one tab per campus. Hidden when there is nothing to show. */
export default function GoogleReviews({ t, locale, campusNames }: { t: GoogleText; locale: string; campusNames: Record<string, string> }) {
  const [places, setPlaces] = useState<GooglePlace[]>([]);
  const [tab, setTab] = useState(0);
  useEffect(() => {
    let alive = true;
    fetch(`/api/google-reviews?locale=${locale}`)
      .then((r) => (r.ok ? r.json() : { places: [] }))
      .then((d) => alive && setPlaces(Array.isArray(d.places) ? d.places : []))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [locale]);
  if (places.length === 0) return null;
  const p = places[Math.min(tab, places.length - 1)];
  const chip = (on: boolean) => `rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-forest-800 text-white" : "border border-line bg-white text-forest-900 hover:bg-lime-100"}`;
  const label = (v: number) => `${v.toFixed(1)} ${t.outOf}`;

  return (
    <section className="py-16 sm:py-24" aria-labelledby="google-title">
      <div className="wrap">
        <div className="max-w-2xl">
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 id="google-title" className="mt-3 text-3xl font-semibold sm:text-4xl">{t.title}</h2>
          <p className="mt-3 text-lg text-muted">{t.lead}</p>
        </div>
        {places.length > 1 && (
          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={t.eyebrow}>
            {places.map((x, i) => <button key={x.campus} type="button" aria-pressed={i === tab} onClick={() => setTab(i)} className={chip(i === tab)}>{campusNames[x.campus] ?? x.name}</button>)}
          </div>
        )}
        <div className="mt-8 grid gap-6 lg:grid-cols-[18rem_1fr]">
          <div className="card h-fit p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-muted"><GoogleG /> Google</div>
            <p className="mt-3 text-lg font-semibold text-forest-900">{campusNames[p.campus] ?? p.name}</p>
            <p className="ltr mt-2 font-display text-5xl font-semibold text-forest-900">{p.rating.toFixed(1)}</p>
            <div className="mt-2"><Stars value={p.rating} label={label(p.rating)} size={22} /></div>
            <p className="mt-2 text-muted"><span className="ltr">{p.count.toLocaleString("en")}</span> {t.reviews}</p>
            <div className="mt-5 flex flex-col gap-2">
              <a href={p.mapsUrl} target="_blank" rel="noopener" className="btn btn-primary">{t.all}</a>
              <a href={p.writeUrl} target="_blank" rel="noopener" className="btn btn-ghost">{t.write}</a>
            </div>
          </div>
          <ul className="grid gap-5 md:grid-cols-2">
            {p.reviews.filter((r) => r.text).map((r, i) => (
              <li key={i}>
                <article className="card flex h-full flex-col p-6">
                  <div className="flex items-center gap-3">
                    {r.photo ? <img src={r.photo} alt="" width={40} height={40} loading="lazy" referrerPolicy="no-referrer" className="h-10 w-10 rounded-full" /> : <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest-900 font-semibold text-gold-300" aria-hidden="true">{r.author.trim()[0] ?? "G"}</span>}
                    <div className="min-w-0">
                      {r.authorUrl ? <a href={r.authorUrl} target="_blank" rel="noopener nofollow" className="block truncate font-semibold text-forest-900 hover:underline" dir="auto">{r.author}</a> : <p className="truncate font-semibold text-forest-900" dir="auto">{r.author}</p>}
                      <p className="text-sm text-muted" dir="auto">{r.when}</p>
                    </div>
                  </div>
                  <div className="mt-3"><Stars value={r.rating} label={label(r.rating)} /></div>
                  <p className="mt-3 line-clamp-6 whitespace-pre-line break-words text-[0.95rem] text-forest-950" dir="auto">{r.text}</p>
                  <a href={r.url || p.mapsUrl} target="_blank" rel="noopener" className="mt-auto pt-4 text-sm font-semibold text-forest-700 hover:underline">{t.more}</a>
                </article>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-5 text-sm text-muted">{t.source}</p>
      </div>
    </section>
  );
}
