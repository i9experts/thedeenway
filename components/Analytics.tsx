"use client";

import { useEffect, useState } from "react";
import type { AnalyticsText } from "@/lib/analyticsShared";

const KEY = "tds_analytics_consent";

function load(id: string) {
  const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; tdsAnalyticsLoaded?: boolean };
  if (w.tdsAnalyticsLoaded) return;
  w.tdsAnalyticsLoaded = true;
  w.dataLayer = w.dataLayer || [];
  // Google's tag reads the `arguments` object itself, so this must be a plain function.
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", id);
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

/**
 * Google Analytics for the public pages. Loads straight away, or (when the cookie notice is switched on)
 * only after the visitor accepts. Their answer is remembered in this browser.
 */
export default function Analytics({ id, consent, t }: { id: string; consent: boolean; t: AnalyticsText }) {
  const [ask, setAsk] = useState(false);
  useEffect(() => {
    if (!consent) return load(id);
    let answer: string | null = null;
    try {
      answer = localStorage.getItem(KEY);
    } catch {}
    if (answer === "yes") load(id);
    else if (answer !== "no") setAsk(true);
  }, [id, consent]);

  const choose = (yes: boolean) => {
    try {
      localStorage.setItem(KEY, yes ? "yes" : "no");
    } catch {}
    setAsk(false);
    if (yes) load(id);
  };
  if (!ask) return null;

  return (
    <div role="region" aria-label={t.label} className="fixed inset-x-0 bottom-0 z-[45] border-t border-line bg-white p-4 shadow-lift print:hidden">
      <div className="wrap flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[0.95rem] text-forest-950">{t.notice}</p>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => choose(false)} className="rounded-full border border-line px-5 py-2 text-sm font-semibold hover:bg-cream">{t.decline}</button>
          <button type="button" onClick={() => choose(true)} className="rounded-full bg-forest-800 px-5 py-2 text-sm font-semibold text-white hover:bg-forest-900">{t.accept}</button>
        </div>
      </div>
    </div>
  );
}
