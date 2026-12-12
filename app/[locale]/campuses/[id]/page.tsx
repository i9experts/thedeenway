import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { getDict } from "@/content";
import { isLocale } from "@/lib/i18n";
import { alternatesFor, load, shareCard } from "@/lib/page";
import { seo } from "@/lib/seo";
import { mapsUrl, site, type CampusId } from "@/lib/site";
import { liveCampuses, liveMaps } from "@/lib/settings";
import { mapSrc, mapsText } from "@/lib/mapsShared";
import { MapFrame } from "@/components/CampusMap";
import { liveVisits } from "@/lib/visits";
import { visitText } from "@/lib/visitsShared";
import { googlePlaces } from "@/lib/google";
import { googleText } from "@/lib/googleShared";
import { Stars } from "@/components/GoogleReviews";
import { livePages } from "@/lib/landing";
import { CAMPUS_PAGE_IDS, landingText } from "@/lib/landingShared";
import { AskBand, ExtraSections, Related } from "@/components/landing";
import { Arrow, PageHero, Section, SectionHead } from "@/components/blocks";

type Props = { params: Promise<{ locale: string; id: string }> };

// Cached after its first visit, like every other public page.
export function generateStaticParams() {
  return [];
}
const isCampus = (s: string): s is CampusId => (CAMPUS_PAGE_IDS as readonly string[]).includes(s);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  if (!isLocale(locale) || !isCampus(id)) return {};
  const path = `/campuses/${id}`;
  const set = seo[path]?.[locale];
  const name = getDict(locale).campusNames[id];
  const title = set?.title ?? name, description = set?.description ?? landingText[locale].campus.lead(name, landingText[locale].campus.area[id]);
  return { title: set ? { absolute: title } : title, description, alternates: alternatesFor(locale, path), ...shareCard(locale, title, description) };
}

export default async function CampusPage(props: Props) {
  const { locale, t, p } = await load(props);
  const { id } = await props.params;
  if (!isCampus(id)) notFound();
  const [campuses, pages, visits, places, maps] = await Promise.all([liveCampuses(), livePages(), liveVisits(), googlePlaces(locale), liveMaps()]);
  const page = pages[`campus_${id}`];
  const cp = campuses.find((c) => c.id === id);
  if (!cp) notFound();
  if (!page.on) redirect(`${p("/campuses")}#${id}`);
  const L = landingText[locale], x = L.campus, name = t.campusNames[id];
  const rating = places.find((r) => r.campus === id);
  const others = campuses.filter((c) => c.id !== id && pages[`campus_${c.id}`].on);
  const cityName = { karachi: "Karachi", faisalabad: "Faisalabad" } as const, region = { karachi: "Sindh", faisalabad: "Punjab" } as const;
  // Tells Google this page is about one campus, with its own address and phone number.
  const schema = {
    "@context": "https://schema.org",
    "@type": "School",
    "@id": `${site.url}/#campus-${id}`,
    name: `The Deenway School, ${getDict("en").campusNames[id]}`,
    url: `${site.url}/${locale}/campuses/${id}`,
    telephone: cp.phones[0]?.tel,
    parentOrganization: { "@id": `${site.url}/#school` },
    address: { "@type": "PostalAddress", streetAddress: cp.address, addressLocality: cityName[cp.city], addressRegion: region[cp.city], addressCountry: "PK" },
  };

  return (
    <>
      <PageHero eyebrow={`${x.eyebrow} · ${t.common[cp.city]}`} title={name} lead={page.intro || x.lead(name, x.area[id])} image={cp.image} imageAlt={`${name} — The Deenway School`}>
        {visits.open && visits.campuses.includes(id) && <Link href={`${p("/visit")}?campus=${id}`} className="btn btn-primary">{visitText[locale].cta} <Arrow /></Link>}
        <a href={`https://wa.me/${cp.whatsapp}`} target="_blank" rel="noopener" className="btn btn-ghost">{t.common.whatsapp}</a>
      </PageHero>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <SectionHead title={x.findTitle} />
            <dl className="mt-8 space-y-6">
              <div>
                <dt className="text-sm font-semibold text-gold-600">{x.address}</dt>
                <dd className="ltr mt-1 text-lg">{cp.address}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-gold-600">{x.phone}</dt>
                <dd className="mt-1 space-y-1">
                  {cp.phones.map((ph) => (
                    <a key={ph.tel} href={`tel:${ph.tel}`} className="ltr block text-lg font-semibold text-forest-800 hover:text-forest-950">{ph.display}</a>
                  ))}
                </dd>
              </div>
            </dl>
            {rating && (
              <a href={rating.mapsUrl} target="_blank" rel="noopener" className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm font-semibold text-forest-900 hover:bg-cream">
                <Stars value={rating.rating} label={`${rating.rating.toFixed(1)} ${googleText[locale].outOf}`} size={16} />
                <span className="ltr">{rating.rating.toFixed(1)}</span>
                <span className="font-normal text-muted">· <span className="ltr">{rating.count.toLocaleString("en")}</span> {googleText[locale].reviews} · Google</span>
              </a>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={mapsUrl(cp.mapQuery)} target="_blank" rel="noopener" className="btn btn-ghost">{t.common.directions}</a>
              <Link href={p("/contact")} className="btn btn-ghost">{L.contact}</Link>
            </div>
          </div>
          {maps.on && maps.campusesPage && (
            <div className="h-80 overflow-hidden rounded-[var(--radius-card)] border border-line lg:h-full lg:min-h-[24rem]">
              <MapFrame src={mapSrc(cp, maps.embeds, locale)} title={`${mapsText[locale].map}: ${name}`} />
            </div>
          )}
        </div>
      </Section>

      <Section tint>
        <div className="max-w-3xl">
          <SectionHead title={x.sameTitle} lead={x.sameText} />
          <Related links={[{ href: p("/academics"), label: L.seeAcademics }, { href: p("/admissions"), label: t.nav.admissions }, ...(pages.fees.on ? [{ href: p("/fees"), label: L.seeFees }] : []), ...(pages.tahfiz.on ? [{ href: p("/tahfiz"), label: L.seeTahfiz }] : [])]} />
        </div>
      </Section>

      <ExtraSections page={page} title={L.more} />

      {others.length > 0 && (
        <Section>
          <SectionHead title={x.otherTitle} />
          <Related links={[...others.map((c) => ({ href: p(`/campuses/${c.id}`), label: `${t.campusNames[c.id]} · ${t.common[c.city]}` })), { href: p("/campuses"), label: L.allCampuses }]} />
        </Section>
      )}

      <AskBand title={L.askTitle} text={L.askText}>
        <Link href={p("/admissions/apply")} className="btn btn-gold">{t.common.applyNow}</Link>
        <a href={`tel:${cp.phones[0]?.tel}`} className="btn border-[1.5px] border-white/70 text-white hover:bg-white/10"><span className="ltr">{cp.phones[0]?.display}</span></a>
      </AskBand>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </>
  );
}
