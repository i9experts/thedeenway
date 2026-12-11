import Link from "next/link";
import { load, pageMeta, type LocaleParams } from "@/lib/page";
import { publicGuides } from "@/lib/guides";
import { guidesText } from "@/lib/guidesShared";
import { formatDay } from "@/lib/newsShared";
import { Arrow, PageHero, Photo, Section } from "@/components/blocks";

export const generateMetadata = pageMeta("/guides", () => ({ title: "Parent guides", description: "Practical guides for families from The Deenway School." }));
export const dynamic = "force-dynamic";

export default async function Guides(props: LocaleParams) {
  const { locale, p } = await load(props);
  const guides = await publicGuides();
  const g = guidesText[locale];

  return (
    <>
      <PageHero eyebrow={g.eyebrow} title={g.title} lead={g.lead} />
      <Section>
        {guides.length === 0 ? (
          <p className="rounded-2xl border border-line bg-white px-5 py-4 text-muted">{g.empty}</p>
        ) : (
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {guides.map((x) => (
              <li key={x.slug} className="card flex flex-col overflow-hidden">
                {x.image && <div className="aspect-[16/10] overflow-hidden"><Photo name={x.image} alt="" className="!rounded-none" sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" /></div>}
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-sm font-semibold text-gold-600">{formatDay(x.date, locale, false)}</p>
                  <h2 className="mt-2 text-2xl font-semibold" dir="auto"><Link href={p(`/guides/${x.slug}`)} className="hover:text-forest-700">{x.title}</Link></h2>
                  <p className="mt-3 flex-1 text-muted" dir="auto">{x.summary}</p>
                  <p className="mt-5"><Link href={p(`/guides/${x.slug}`)} className="inline-flex items-center gap-2 font-semibold text-forest-800 hover:text-forest-950" aria-label={`${g.read}: ${x.title}`}>{g.read} <Arrow /></Link></p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
