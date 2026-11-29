"use client";

import { useEffect, useRef, useState } from "react";

type Item = { id: number; quote: string; name: string; relation: string; campus: string | null };
export type TestimonialsText = { eyebrow: string; title: string; lead: string; prev: string; next: string };

/** Home-page testimonials. Renders nothing until the school has published at least one. */
export default function Testimonials({ t, campusNames, rtl }: { t: TestimonialsText; campusNames: Record<string, string>; rtl: boolean }) {
  const [items, setItems] = useState<Item[]>([]);
  const track = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/testimonials")
      .then((r) => (r.ok ? r.json() : { testimonials: [] }))
      .then((d) => alive && setItems(d.testimonials ?? []))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  if (items.length === 0) return null;

  const nudge = (d: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: (rtl ? -d : d) * Math.min(el.clientWidth * 0.9, 460), behavior: "smooth" });
  };
  const arrows = items.length > 3;

  return (
    <section className="pattern border-y border-line bg-sand py-16 sm:py-24" aria-labelledby="testimonials-title">
      <div className="wrap flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 id="testimonials-title" className="mt-3 text-3xl font-semibold sm:text-4xl">{t.title}</h2>
          <p className="mt-3 text-lg text-muted">{t.lead}</p>
        </div>
        <div className={`gap-2 ${arrows ? "flex" : items.length > 1 ? "flex lg:hidden" : "hidden"}`}>
          <button type="button" onClick={() => nudge(-1)} aria-label={t.prev} className="flex h-11 w-11 items-center justify-center rounded-full border border-forest-800/30 bg-white text-forest-900 hover:bg-lime-100">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="rtl:-scale-x-100"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
          <button type="button" onClick={() => nudge(1)} aria-label={t.next} className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-800 text-white hover:bg-forest-900">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="rtl:-scale-x-100"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        </div>
      </div>

      <ul
        ref={track}
        tabIndex={0}
        aria-label={t.title}
        className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-3 sm:px-7 lg:px-[max(1.75rem,calc((100vw-76rem)/2+1.75rem))] scroll-px-4 sm:scroll-px-7 lg:[scroll-padding-inline:max(1.75rem,calc((100vw-76rem)/2+1.75rem))]"
      >
        {items.map((it) => (
          <li key={it.id} className={`shrink-0 snap-start ${items.length === 1 ? "w-full max-w-3xl" : "w-[85vw] max-w-[26rem] sm:w-[26rem]"}`}>
            <figure className="card flex h-full flex-col p-7">
              <svg width="40" height="30" viewBox="0 0 40 30" aria-hidden="true" className="text-gold-500 rtl:-scale-x-100">
                <path fill="currentColor" d="M0 30V18C0 8 5 2 15 0l2 5c-5 2-7 5-7 9h7v16H0zm22 0V18c0-10 5-16 15-18l2 5c-5 2-7 5-7 9h7v16H22z" />
              </svg>
              <blockquote className="mt-5 flex-1 font-display text-xl leading-relaxed text-forest-950" dir="auto">{it.quote}</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest-800 font-display text-lg font-semibold text-white" aria-hidden="true">{it.name.trim()[0]}</span>
                <span className="min-w-0">
                  <span className="block font-semibold text-forest-900" dir="auto">{it.name}</span>
                  <span className="block text-sm text-muted" dir="auto">{[it.relation, it.campus ? campusNames[it.campus] : ""].filter(Boolean).join(" · ")}</span>
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
