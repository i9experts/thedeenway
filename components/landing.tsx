import Link from "next/link";
import type { ReactNode } from "react";
import type { Dict } from "@/content";
import type { Locale } from "@/lib/i18n";
import type { FeeRow } from "@/lib/settingsShared";
import type { PageSetting } from "@/lib/landingShared";
import { FAQ_CATS, type PublicFaq } from "@/lib/faqShared";
import { FaqItems } from "@/components/Faq";
import { money } from "@/lib/format";
import { Check, Section, SectionHead } from "@/components/blocks";

/** Sections staff added to a page in the admin panel. Shown as typed, in every language. */
export function ExtraSections({ page, title }: { page: PageSetting; title: string }) {
  if (page.sections.length === 0) return null;
  return (
    <Section tint>
      <SectionHead title={title} />
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {page.sections.map((s, i) => (
          <article key={i} className="card p-6 sm:p-8">
            <h3 className="text-xl font-semibold" dir="auto">{s.title}</h3>
            <p className="mt-3 whitespace-pre-line text-muted" dir="auto">{s.text}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}

/** Questions and answers, with the markup that lets Google show them in search results. */
export function FaqBlock({ title, faqs }: { title: string; faqs: { q: string; a: string }[] }) {
  const list: PublicFaq[] = faqs.map((f, i) => ({ key: `p${i}`, q: f.q, a: f.a, category: FAQ_CATS[0] }));
  const schema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) };
  return (
    <Section>
      <div className="mx-auto max-w-3xl">
        <SectionHead title={title} />
        <div className="mt-8"><FaqItems list={list} /></div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </Section>
  );
}

/** Closing band with the page's next steps. */
export function AskBand({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-forest-900 py-14 text-white sm:py-20">
      <div className="pattern-dark absolute inset-0" />
      <div className="wrap relative flex flex-wrap items-center justify-between gap-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold text-white sm:text-4xl">{title}</h2>
          <p className="mt-3 text-lg text-white/80">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">{children}</div>
      </div>
    </section>
  );
}

/** A row of links to related pages. */
export function Related({ links }: { links: { href: string; label: string }[] }) {
  return (
    <ul className="mt-8 flex flex-wrap gap-3">
      {links.map((l) => (
        <li key={l.href}><Link href={l.href} className="block rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-forest-900 hover:bg-lime-100">{l.label}</Link></li>
      ))}
    </ul>
  );
}

/** The fee table and the fee policies, as shown on the admissions and fees pages. */
export function FeeTable({ t, locale, fees }: { t: Dict; locale: Locale; fees: readonly FeeRow[] }) {
  const a = t.admissions;
  return (
    <>
      <div className="card mt-8 overflow-x-auto">
        <table className="w-full min-w-[30rem] text-start">
          <thead>
            <tr className="bg-forest-800 text-white">
              <th scope="col" className="px-5 py-3.5 text-start font-semibold">&nbsp;</th>
              <th scope="col" className="px-5 py-3.5 text-start font-semibold">{a.feeAdmission}</th>
              <th scope="col" className="px-5 py-3.5 text-start font-semibold">{a.feeMonthly}</th>
            </tr>
          </thead>
          <tbody>
            {fees.map((f) => (
              <tr key={f.stage} className="border-t border-line even:bg-cream">
                <th scope="row" className="px-5 py-4 text-start font-semibold text-forest-900">{t.stageNames[f.stage]}</th>
                <td className="px-5 py-4">{t.common.pkr} <span className="ltr">{money(f.admission, locale)}</span></td>
                <td className="px-5 py-4">{t.common.pkr} <span className="ltr">{money(f.monthly, locale)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-8 space-y-3">
        {a.feePolicies.map((x) => (
          <li key={x} className="flex gap-3"><Check /><span>{x}</span></li>
        ))}
      </ul>
    </>
  );
}
