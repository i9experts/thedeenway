import Link from "next/link";
import { redirect } from "next/navigation";
import { load, pageMeta, type LocaleParams } from "@/lib/page";
import { livePage } from "@/lib/landing";
import { landingText } from "@/lib/landingShared";
import { liveVisits } from "@/lib/visits";
import { visitText } from "@/lib/visitsShared";
import { AskBand, ExtraSections, FaqBlock, Related } from "@/components/landing";
import { Arrow, PageHero, Section, SectionHead, Star } from "@/components/blocks";

export const generateMetadata = pageMeta("/tahfiz", (t) => ({ title: t.academics.tahfizTitle, description: t.academics.tahfizText }));
export const dynamic = "force-dynamic";

export default async function Tahfiz(props: LocaleParams) {
  const { locale, t, p } = await load(props);
  const [page, visits] = await Promise.all([livePage("tahfiz"), liveVisits()]);
  if (!page.on) redirect(`${p("/academics")}#tahfiz`);
  const L = landingText[locale], x = L.tahfiz;

  return (
    <>
      <PageHero eyebrow={x.eyebrow} title={x.title} lead={page.intro || x.lead} image="tahfiz">
        <Link href={p("/admissions/apply")} className="btn btn-primary">{t.common.applyNow} <Arrow /></Link>
        {visits.open && <Link href={p("/visit")} className="btn btn-ghost">{visitText[locale].cta}</Link>}
      </PageHero>

      <Section>
        <SectionHead title={x.howTitle} />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {x.how.map((c) => (
            <div key={c.title} className="card p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gold-100 text-gold-600"><Star className="h-5 w-5" /></span>
              <h3 className="mt-4 text-xl font-semibold">{c.title}</h3>
              <p className="mt-2 text-muted">{c.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 rounded-2xl border border-line bg-white px-5 py-4 text-muted">{x.note}</p>
      </Section>

      <Section tint>
        <div className="max-w-3xl">
          <SectionHead title={x.rootTitle} lead={x.rootText} />
          <Related links={[{ href: p("/academics"), label: L.seeAcademics }, { href: p("/campuses"), label: L.allCampuses }]} />
        </div>
      </Section>

      <ExtraSections page={page} title={L.more} />
      <FaqBlock title={L.faqTitle} faqs={x.faqs} />
      <AskBand title={L.askTitle} text={L.askText}>
        <Link href={p("/admissions/apply")} className="btn btn-gold">{t.common.applyNow}</Link>
        <Link href={p("/contact")} className="btn border-[1.5px] border-white/70 text-white hover:bg-white/10">{L.contact}</Link>
      </AskBand>
    </>
  );
}
