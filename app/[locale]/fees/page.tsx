import Link from "next/link";
import { redirect } from "next/navigation";
import { load, pageMeta, type LocaleParams } from "@/lib/page";
import { liveCampuses, liveFees } from "@/lib/settings";
import { livePage } from "@/lib/landing";
import { landingText } from "@/lib/landingShared";
import { AskBand, ExtraSections, FeeTable } from "@/components/landing";
import { Arrow, PageHero, Section, SectionHead } from "@/components/blocks";

export const generateMetadata = pageMeta("/fees", (t) => ({ title: t.admissions.feesTitle, description: t.admissions.feesYear }));
export const dynamic = "force-dynamic";

export default async function Fees(props: LocaleParams) {
  const { locale, t, p } = await load(props);
  const [page, { rows, note }, campuses] = await Promise.all([livePage("fees"), liveFees(), liveCampuses()]);
  if (!page.on) redirect(`${p("/admissions")}#fees`);
  const L = landingText[locale], x = L.fees, a = t.admissions;

  return (
    <>
      <PageHero eyebrow={x.eyebrow} title={x.title} lead={page.intro || x.lead}>
        <Link href={p("/admissions/apply")} className="btn btn-primary">{t.common.applyNow} <Arrow /></Link>
        <Link href={p("/admissions")} className="btn btn-ghost">{t.nav.admissions}</Link>
      </PageHero>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <SectionHead title={a.feesTitle} lead={note || a.feesYear} />
            <FeeTable t={t} locale={locale} fees={rows} />
          </div>
          <div className="space-y-6">
            <div className="card p-6">
              <h2 className="text-xl font-semibold">{a.extrasTitle}</h2>
              <ul className="mt-4 divide-y divide-line">
                {a.extras.map((e) => (
                  <li key={e.item} className="flex justify-between gap-4 py-3">
                    <span>{e.item}</span>
                    <span className="font-semibold text-forest-800">{e.amount}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-6">
              <h2 className="text-xl font-semibold">{x.confirmTitle}</h2>
              <p className="mt-2 text-muted">{x.confirmText}</p>
              <ul className="mt-4 divide-y divide-line">
                {campuses.map((c) => (
                  <li key={c.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3">
                    <span>{t.campusNames[c.id]}</span>
                    {c.phones[0] && <a href={`tel:${c.phones[0].tel}`} className="ltr font-semibold text-forest-800 hover:text-forest-950">{c.phones[0].display}</a>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Section>

      <ExtraSections page={page} title={L.more} />
      <AskBand title={L.askTitle} text={L.askText}>
        <Link href={p("/admissions/apply")} className="btn btn-gold">{t.common.applyNow}</Link>
        <Link href={p("/contact")} className="btn border-[1.5px] border-white/70 text-white hover:bg-white/10">{L.contact}</Link>
      </AskBand>
    </>
  );
}
