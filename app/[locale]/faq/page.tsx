import Link from "next/link";
import { load, pageMeta, type LocaleParams } from "@/lib/page";
import { publicFaqs } from "@/lib/faqs";
import { faqText } from "@/lib/faqShared";
import { FaqBrowser } from "@/components/Faq";
import { PageHero, Section } from "@/components/blocks";

export const dynamic = "force-dynamic";
export const generateMetadata = pageMeta("/faq", () => ({ title: "Frequently asked questions", description: "Answers to common questions about admissions, academics, fees and school life at The Deenway School." }));

export default async function FaqPage(props: LocaleParams) {
  const { t, locale, p } = await load(props);
  const f = faqText[locale];
  const faqs = await publicFaqs(t.admissions.faqs);
  // Lets Google show the questions directly in search results.
  const schema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) };

  return (
    <>
      <PageHero eyebrow={f.eyebrow} title={f.title} lead={f.lead} />
      <Section>
        <div className="mx-auto max-w-3xl">
          <FaqBrowser faqs={faqs} t={f} />
          <div className="pattern mt-12 flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-card)] border border-line bg-sand p-6 sm:p-8">
            <p className="font-display text-xl font-semibold text-forest-900 sm:text-2xl">{f.still}</p>
            <Link href={p("/contact")} className="btn btn-primary">{f.contact}</Link>
          </div>
        </div>
      </Section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </>
  );
}
