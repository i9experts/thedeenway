"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FAQ_CATS, type FaqText, type PublicFaq } from "@/lib/faqShared";

export function FaqItems({ list }: { list: PublicFaq[] }) {
  return (
    <div className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-white">
      {list.map((f) => (
        <details key={f.key} className="faq group p-5 sm:p-6">
          <summary className="flex items-start justify-between gap-4 text-lg font-semibold text-forest-900">
            <span dir="auto">{f.q}</span>
            <span className="faq-icon mt-1 text-2xl leading-none text-gold-600 transition-transform" aria-hidden="true">+</span>
          </summary>
          <p className="mt-3 whitespace-pre-line text-muted" dir="auto">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/** FAQ page: search box, then questions grouped by category. */
export function FaqBrowser({ faqs, t }: { faqs: PublicFaq[]; t: FaqText }) {
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? faqs.filter((f) => (f.q + " " + f.a).toLowerCase().includes(q)) : faqs;
  }, [faqs, query]);
  const groups = FAQ_CATS.map((c) => ({ c, list: shown.filter((f) => f.category === c) })).filter((g) => g.list.length > 0);

  return (
    <>
      <label htmlFor="faq-search" className="sr-only">{t.search}</label>
      <div className="relative">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        <input id="faq-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} className="block w-full rounded-full border border-line bg-white py-3.5 pe-5 ps-12 text-lg outline-none focus:border-forest-600 focus:ring-4 focus:ring-lime-100" />
      </div>
      <p className="sr-only" role="status">{shown.length}</p>
      {groups.length === 0 ? <p className="card mt-8 p-8 text-center text-lg text-muted">{t.noMatch}</p> : (
        <div className="mt-10 space-y-10">
          {groups.map((g) => (
            <section key={g.c} aria-labelledby={`faq-${g.c}`}>
              {(groups.length > 1 || g.c !== "admissions") && <h2 id={`faq-${g.c}`} className="mb-4 text-2xl font-semibold">{t.categories[g.c]}</h2>}
              <FaqItems list={g.list} />
            </section>
          ))}
        </div>
      )}
    </>
  );
}

/** Home page: up to five questions. Hidden when there are none. */
export function FaqSection({ t, locale }: { t: FaqText; locale: string }) {
  const [faqs, setFaqs] = useState<PublicFaq[]>([]);
  useEffect(() => {
    let alive = true;
    fetch(`/api/faqs?locale=${locale}`)
      .then((r) => (r.ok ? r.json() : { faqs: [] }))
      .then((d) => alive && setFaqs(d.faqs ?? []))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [locale]);
  if (faqs.length === 0) return null;

  return (
    <section className="py-16 sm:py-24" aria-labelledby="faq-home-title">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 id="faq-home-title" className="mt-3 text-3xl font-semibold sm:text-4xl">{t.homeTitle}</h2>
          <p className="mt-4 text-lg text-muted">{t.lead}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/${locale}/faq`} className="btn btn-primary">{t.viewAll}</Link>
            <Link href={`/${locale}/contact`} className="btn btn-ghost">{t.contact}</Link>
          </div>
        </div>
        <FaqItems list={faqs} />
      </div>
    </section>
  );
}
