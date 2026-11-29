import { load, pageMeta, type LocaleParams } from "@/lib/page";
import { publicAchievements } from "@/lib/achievements";
import { achievementsText, monthYear } from "@/lib/achievementsShared";
import { AchievementsBrowser } from "@/components/Achievements";
import { PageHero, Section } from "@/components/blocks";

export const dynamic = "force-dynamic";
export const generateMetadata = pageMeta("/achievements", () => ({ title: "Achievements", description: "Results, awards and milestones from the students and campuses of The Deenway School." }));

export default async function AchievementsPage(props: LocaleParams) {
  const { t, locale } = await load(props);
  const a = achievementsText[locale];
  // Dates are formatted here so the server and the browser always show the same text.
  const list = (await publicAchievements()).map((x) => ({ ...x, when: monthYear(x.day, locale) }));

  return (
    <>
      <PageHero eyebrow={a.eyebrow} title={a.title} lead={a.lead} />
      <Section>
        {list.length === 0 ? (
          <div className="card mx-auto max-w-2xl p-8 text-center sm:p-10">
            <h2 className="text-2xl font-semibold">{a.emptyTitle}</h2>
            <p className="mt-3 text-lg text-muted">{a.emptyText}</p>
          </div>
        ) : (
          <AchievementsBrowser list={list} t={a} locale={locale} campusNames={t.campusNames} />
        )}
      </Section>
    </>
  );
}
