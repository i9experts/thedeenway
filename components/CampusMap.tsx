"use client";

import { useState } from "react";
import type { MapsText } from "@/lib/mapsShared";

export function MapFrame({ src, title, className = "" }: { src: string; title: string; className?: string }) {
  return <iframe src={src} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className={`block h-full w-full border-0 ${className}`} />;
}

/** Contact page: one map at a time, with a tab per campus, so only one Google frame loads. */
export function CampusMaps({ t, items }: { t: MapsText; items: { id: string; name: string; src: string; link: string }[] }) {
  const [tab, setTab] = useState(0);
  if (items.length === 0) return null;
  const c = items[Math.min(tab, items.length - 1)];
  const chip = (on: boolean) => `rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-forest-800 text-white" : "border border-line bg-white text-forest-900 hover:bg-lime-100"}`;
  return (
    <section aria-labelledby="maps-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="maps-title" className="text-3xl font-semibold">{t.title}</h2>
        <a href={c.link} target="_blank" rel="noopener" className="font-semibold text-forest-700 underline-offset-4 hover:underline">{t.open} ↗</a>
      </div>
      {items.length > 1 && (
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={t.title}>
          {items.map((x, i) => <button key={x.id} type="button" aria-pressed={i === tab} onClick={() => setTab(i)} className={chip(i === tab)}>{x.name}</button>)}
        </div>
      )}
      <div className="card mt-5 h-[22rem] overflow-hidden sm:h-[28rem]">
        <MapFrame key={c.id} src={c.src} title={`${t.map}: ${c.name}`} />
      </div>
    </section>
  );
}
