import Link from "next/link";
import { redirect } from "next/navigation";
import { load, pageMeta, type LocaleParams } from "@/lib/page";
import { livePage } from "@/lib/landing";
import { landingText } from "@/lib/landingShared";
import { AskBand, ExtraSections, FaqBlock, Related } from "@/components/landing";
import { Arrow, Check, PageHero, Section, SectionHead } from "@/components/blocks";

export const generateMetadata = pageMeta("/academics/aku-eb", () => ({ title: "AKU-EB", description: "The AKU-EB Secondary School Certificate at The Deenway School." }));
export const dynamic = "force-dynamic";

export default async function AkuEb(props: LocaleParams) {
  const { locale, t, p } = await load(props);
  const page = await livePage("akueb");
  if (!page.on) redirect(`${p("/academics")}#secondary`);
  const L = landingText[locale], x = L.akueb;

  return (
    <>
      <PageHero eyebrow={x.eyebrow} title={x.title} lead={page.intro || x.lead} image="library">
        <Link href={p("/admissions/apply")} className="btn btn-primary">{t.common.applyNow} <Arrow /></Link>
        <Link href={p("/academics")} className="btn btn-ghost">{L.seeAcademics}</Link>
      </PageHero>

      <Section>
        <div className="max-w-3xl">
          <SectionHead title={x.whatTitle} lead={x.whatText} />
        </div>
      </Section>

      <Section tint>
        <SectionHead title={x.whyTitle} />
        <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {x.why.map((c) => (
            <li key={c.title} className="card p-6">
              <div className="flex items-start gap-3"><Check /><h3 className="text-xl font-semibold">{c.title}</h3></div>
              <p className="mt-3 text-muted">{c.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <div className="max-w-3xl">
          <SectionHead title={x.pathTitle} lead={x.pathText} />
          <Related links={[{ href: p("/academics"), label: L.seeAcademics }, { href: p("/admissions"), label: t.nav.admissions }]} />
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
