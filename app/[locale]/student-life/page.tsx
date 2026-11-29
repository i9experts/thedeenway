import Link from "next/link";
import { load, pageMeta, type LocaleParams } from "@/lib/page";
import { publicLife } from "@/lib/life";
import { lifeText } from "@/lib/lifeShared";
import { LifeGroups } from "@/components/Life";
import { PageHero, Section } from "@/components/blocks";

export const dynamic = "force-dynamic";
export const generateMetadata = pageMeta("/student-life", () => ({ title: "Student life", description: "Faith, sports, clubs, events and service: student life beyond the classroom at The Deenway School." }));

export default async function StudentLifePage(props: LocaleParams) {
  const { t, locale, p } = await load(props);
  const l = lifeText[locale];
  const items = await publicLife(t.home.life);
  const more = [[l.gallery, "/gallery"], [l.reels, "/reels"], [l.achievements, "/achievements"], [l.calendar, "/academic-calendar"]] as const;

  return (
    <>
      <PageHero eyebrow={l.eyebrow} title={l.title} lead={l.lead} image="cocurricular" />
      <Section>
        <LifeGroups items={items} t={l} />
        <div className="pattern mt-14 rounded-[var(--radius-card)] border border-line bg-sand p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">{l.moreTitle}</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {more.map(([label, href], i) => <Link key={href} href={p(href)} className={`btn ${i === 0 ? "btn-primary" : "btn-ghost"}`}>{label}</Link>)}
          </div>
        </div>
      </Section>
    </>
  );
}
