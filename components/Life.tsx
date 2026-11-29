"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LIFE_CATS, lifeImg, type LifeText, type PublicLife } from "@/lib/lifeShared";

function Img({ photo, className }: { photo: string; className: string }) {
  const im = lifeImg(photo);
  return im ? <img src={im.src} srcSet={im.srcSet} sizes="(min-width: 768px) 50vw, 100vw" alt="" loading="lazy" decoding="async" className={className} /> : <div className="pattern-dark h-full w-full bg-forest-900" />;
}

/** Home page "School life": starts with the built-in activities, then shows what staff chose for the home page. */
export function LifeSection({ initial, t, locale, eyebrow, title }: { initial: PublicLife[]; t: LifeText; locale: string; eyebrow: string; title: string }) {
  const [items, setItems] = useState(initial);
  useEffect(() => {
    let alive = true;
    fetch(`/api/student-life?locale=${locale}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && d && Array.isArray(d.items) && setItems(d.items))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [locale]);
  if (items.length === 0) return null;

  return (
    <section className="py-16 sm:py-24" aria-labelledby="life-home-title">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow">{eyebrow}</p>
            <h2 id="life-home-title" className="mt-3 text-3xl font-semibold sm:text-4xl">{title}</h2>
          </div>
          <Link href={`/${locale}/student-life`} className="btn btn-ghost">{t.explore}</Link>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {items.map((li) => (
            <figure key={li.key} className="group relative overflow-hidden rounded-[1.5rem]">
              <div className="aspect-[16/10] overflow-hidden">
                <Img photo={li.photo} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/90 via-forest-950/50 to-transparent p-6 pt-16 text-white">
                <h3 className="text-2xl font-semibold text-white" dir="auto">{li.title}</h3>
                {li.text && <p className="mt-1 line-clamp-2 text-white/85" dir="auto">{li.text}</p>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Student life page: activities grouped by category. */
export function LifeGroups({ items, t }: { items: PublicLife[]; t: LifeText }) {
  const groups = LIFE_CATS.map((c) => ({ c, list: items.filter((x) => x.category === c) })).filter((g) => g.list.length > 0);
  return (
    <div className="space-y-14">
      {groups.map((g) => (
        <section key={g.c} aria-labelledby={`life-${g.c}`}>
          <h2 id={`life-${g.c}`} className="text-3xl font-semibold">{t.categories[g.c]}</h2>
          <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {g.list.map((x) => (
              <li key={x.key}>
                <article className="card flex h-full flex-col overflow-hidden">
                  <div className="aspect-[16/10] overflow-hidden"><Img photo={x.photo} className="h-full w-full object-cover" /></div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-xl font-semibold" dir="auto">{x.title}</h3>
                    {x.text && <p className="mt-2 whitespace-pre-line text-[0.95rem] text-muted" dir="auto">{x.text}</p>}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
