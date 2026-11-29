"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PostCard from "@/components/PostCard";
import type { NewsText, PublicPost } from "@/lib/newsShared";

/** Home page: the next events and latest news. Hidden until the school has posted something. */
export default function NewsSection({ t, locale, campusNames }: { t: NewsText; locale: "en" | "ur" | "ar"; campusNames: Record<string, string> }) {
  const [posts, setPosts] = useState<PublicPost[]>([]);
  useEffect(() => {
    let alive = true;
    fetch("/api/news")
      .then((r) => (r.ok ? r.json() : { posts: [] }))
      .then((d) => alive && setPosts(d.posts ?? []))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  if (posts.length === 0) return null;

  return (
    <section className="py-16 sm:py-24" aria-labelledby="news-title">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{t.homeEyebrow}</p>
            <h2 id="news-title" className="mt-3 text-3xl font-semibold sm:text-4xl">{t.homeTitle}</h2>
          </div>
          <Link href={`/${locale}/news`} className="inline-flex items-center gap-2 font-semibold text-forest-700 hover:text-forest-900">
            {t.viewAll}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="rtl:-scale-x-100"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => <li key={p.id}><PostCard post={p} locale={locale} t={t} campusNames={campusNames} /></li>)}
        </ul>
      </div>
    </section>
  );
}
