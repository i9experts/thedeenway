"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import DocList from "@/components/DocList";
import type { DownloadsText, PublicDoc } from "@/lib/downloadsShared";

/** Home page: up to four documents. Hidden when there are none. */
export default function DownloadsSection({ t, locale }: { t: DownloadsText; locale: string }) {
  const [docs, setDocs] = useState<PublicDoc[]>([]);
  useEffect(() => {
    let alive = true;
    fetch(`/api/downloads?locale=${locale}`)
      .then((r) => (r.ok ? r.json() : { docs: [] }))
      .then((d) => alive && setDocs(d.docs ?? []))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [locale]);
  if (docs.length === 0) return null;

  return (
    <section className="bg-sand py-16 sm:py-24" aria-labelledby="downloads-title">
      <div className="wrap">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{t.eyebrow}</p>
            <h2 id="downloads-title" className="mt-3 text-3xl font-semibold sm:text-4xl">{t.homeTitle}</h2>
          </div>
          <Link href={`/${locale}/downloads`} className="inline-flex items-center gap-2 font-semibold text-forest-700 hover:text-forest-900">
            {t.viewAll}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="rtl:-scale-x-100"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
        <DocList docs={docs} download={t.download} />
      </div>
    </section>
  );
}
