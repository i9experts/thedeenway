import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/lib/i18n";
import { alternatesFor, load, shareCard } from "@/lib/page";
import { img, site } from "@/lib/site";
import { publicGuide, publicGuides } from "@/lib/guides";
import { guidesText, parseBody } from "@/lib/guidesShared";
import { formatDay } from "@/lib/newsShared";
import { liveVisits } from "@/lib/visits";
import { visitText } from "@/lib/visitsShared";
import { AskBand, Related } from "@/components/landing";
import { Photo, Section, SectionHead } from "@/components/blocks";

type Props = { params: Promise<{ locale: string; slug: string }> };

// Cached after its first visit, like every other public page.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const x = await publicGuide(slug);
  if (!x || !isLocale(locale)) return {};
  return { title: x.title, description: x.summary || undefined, alternates: alternatesFor(locale, `/guides/${x.slug}`), ...shareCard(locale, x.title, x.summary || undefined, x.image ? img(x.image, 1600) : undefined) };
}

export default async function GuidePage(props: Props) {
  const { locale, t, p } = await load(props);
  const { slug } = await props.params;
  const [x, all, visits] = await Promise.all([publicGuide(slug), publicGuides(), liveVisits()]);
  if (!x) notFound();
  const g = guidesText[locale];
  const others = all.filter((o) => o.slug !== x.slug).slice(0, 3);
  // Tells Google this page is an article, with its date and publisher.
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: x.title,
    description: x.summary || undefined,
    datePublished: x.date,
    image: x.image ? `${site.url}${img(x.image, 1600)}` : undefined,
    mainEntityOfPage: `${site.url}/${locale}/guides/${x.slug}`,
    author: { "@type": "Organization", name: "The Deenway School", url: site.url },
    publisher: { "@id": `${site.url}/#school` },
  };

  return (
    <>
      <section className="pattern border-b border-line bg-sand">
        <div className="wrap max-w-4xl py-12 sm:py-16">
          <p><Link href={p("/guides")} className="text-sm font-semibold text-forest-700 hover:underline">← {g.back}</Link></p>
          <p className="eyebrow mt-6">{g.eyebrow} · {formatDay(x.date, locale, false)}</p>
          <h1 className="mt-4 text-4xl font-semibold sm:text-5xl" dir="auto">{x.title}</h1>
          {x.summary && <p className="mt-5 text-lg text-muted sm:text-xl" dir="auto">{x.summary}</p>}
        </div>
      </section>

      <Section>
        <article className="mx-auto max-w-3xl" dir="auto">
          {x.image && <div className="mb-10 aspect-[16/9] overflow-hidden rounded-[1.75rem] shadow-lift"><Photo name={x.image} alt="" priority /></div>}
          {parseBody(x.body).map((b, i) =>
            b.kind === "h" ? <h2 key={i} className="mt-10 text-2xl font-semibold sm:text-3xl" dir="auto">{b.text}</h2>
            : b.kind === "ul" ? <ul key={i} className="mt-4 list-disc space-y-2 ps-6 text-lg" dir="auto">{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>
            : <p key={i} className="mt-4 text-lg leading-relaxed" dir="auto">{b.text}</p>,
          )}
        </article>
      </Section>

      {others.length > 0 && (
        <Section tint>
          <SectionHead title={g.more} />
          <Related links={[...others.map((o) => ({ href: p(`/guides/${o.slug}`), label: o.title })), { href: p("/guides"), label: g.back }]} />
        </Section>
      )}

      <AskBand title={g.askTitle} text={g.askText}>
        {visits.open && <Link href={p("/visit")} className="btn btn-gold">{visitText[locale].cta}</Link>}
        <Link href={p("/admissions")} className="btn border-[1.5px] border-white/70 text-white hover:bg-white/10">{t.nav.admissions}</Link>
      </AskBand>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </>
  );
}
