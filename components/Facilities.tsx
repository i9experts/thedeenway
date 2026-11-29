"use client";

import { useState } from "react";
import { lifeImg } from "@/lib/lifeShared";
import type { FacilitiesText, PublicFacility } from "@/lib/facilitiesShared";

export function FacilityCard({ f, campusNames }: { f: PublicFacility; campusNames: Record<string, string> }) {
  const im = lifeImg(f.photo);
  return (
    <article className="card flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[16/9] overflow-hidden">
        {im ? <img src={im.src} srcSet={im.srcSet} sizes="(min-width: 640px) 50vw, 100vw" alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" /> : <div className="pattern-dark h-full w-full bg-forest-900" />}
        {f.campus && campusNames[f.campus] && <span className="absolute start-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-forest-900">{campusNames[f.campus]}</span>}
      </div>
      <div className="p-6">
        <h3 className="text-2xl font-semibold" dir="auto">{f.title}</h3>
        {f.text && <p className="mt-2 whitespace-pre-line text-muted" dir="auto">{f.text}</p>}
      </div>
    </article>
  );
}

/** Facilities page: campus chips (when some facilities belong to one campus), then cards. */
export function FacilitiesBrowser({ list, t, campuses }: { list: PublicFacility[]; t: FacilitiesText; campuses: { id: string; name: string }[] }) {
  const [campus, setCampus] = useState("all");
  const names = Object.fromEntries(campuses.map((c) => [c.id, c.name]));
  const specific = list.some((f) => f.campus);
  // A facility with no campus is at every campus.
  const shown = campus === "all" ? list : list.filter((f) => !f.campus || f.campus === campus);
  const chip = (on: boolean) => `rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-forest-800 text-white" : "border border-line bg-white text-forest-900 hover:bg-lime-100"}`;

  return (
    <>
      {specific && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label={t.campuses}>
          <button type="button" aria-pressed={campus === "all"} onClick={() => setCampus("all")} className={chip(campus === "all")}>{t.all}</button>
          {campuses.map((c) => <button key={c.id} type="button" aria-pressed={campus === c.id} onClick={() => setCampus(c.id)} className={chip(campus === c.id)}>{c.name}</button>)}
        </div>
      )}
      {shown.length === 0 ? <p className="card p-8 text-center text-lg text-muted">{t.noneAt}</p> : (
        <ul className="grid gap-6 sm:grid-cols-2">
          {shown.map((f) => <li key={f.key}><FacilityCard f={f} campusNames={names} /></li>)}
        </ul>
      )}
    </>
  );
}
