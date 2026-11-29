import Link from "next/link";
import { load, pageMeta, type LocaleParams } from "@/lib/page";
import { dbConfigured } from "@/lib/db";
import { liveCampuses } from "@/lib/settings";
import { liveVisits } from "@/lib/visits";
import { VISIT_MAX_AHEAD, addDays, dayNames, visitText } from "@/lib/visitsShared";
import { todayKarachi } from "@/lib/newsShared";
import VisitForm from "@/components/VisitForm";
import { PageHero, Section } from "@/components/blocks";

export const dynamic = "force-dynamic";
export const generateMetadata = pageMeta("/visit", () => ({ title: "Book a campus visit", description: "Arrange a visit to a campus of The Deenway School in Karachi or Faisalabad." }));

export default async function VisitPage(props: LocaleParams & { searchParams: Promise<Record<string, string | undefined>> }) {
  const { t, locale, p } = await load(props);
  const v = visitText[locale];
  const [cfg, allCampuses, q] = await Promise.all([liveVisits(), liveCampuses(), props.searchParams]);
  const campuses = allCampuses.filter((c) => cfg.campuses.includes(c.id));
  const open = dbConfigured() && cfg.open && campuses.length > 0 && cfg.slots.length > 0 && cfg.days.length > 0;
  const today = todayKarachi();

  return (
    <>
      <PageHero eyebrow={v.eyebrow} title={v.title} lead={v.lead} image="circle-time" />
      <Section>
        {open ? (
          <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
            <div>
              {cfg.note && <p className="mb-5 rounded-xl border border-gold-300 bg-gold-100 px-4 py-3 text-forest-900" dir="auto">{cfg.note}</p>}
              <VisitForm t={v} locale={locale} campuses={campuses.map((c) => ({ id: c.id, name: t.campusNames[c.id] }))} slots={cfg.slots} days={cfg.days} closed={cfg.closed} today={today} minDay={addDays(today, 1)} maxDay={addDays(today, VISIT_MAX_AHEAD)} grades={t.apply.grades} initialCampus={q.campus ?? ""} />
            </div>
            <aside className="space-y-6">
              <div className="card p-6">
                <h2 className="text-xl font-semibold">{v.stepsTitle}</h2>
                <ol className="mt-4 space-y-3">
                  {v.steps.map((s, i) => (
                    <li key={s} className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest-800 text-sm font-bold text-white">{i + 1}</span><span>{s}</span></li>
                  ))}
                </ol>
              </div>
              <div className="card p-6">
                <h2 className="text-xl font-semibold">{v.hosted}</h2>
                <p className="mt-2 text-muted">{dayNames(cfg.days, locale).join(locale === "en" ? ", " : "، ")}</p>
                <ul className="ltr mt-3 space-y-1 font-semibold text-forest-900">{cfg.slots.map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
            </aside>
          </div>
        ) : (
          <div className="card mx-auto max-w-2xl p-8 text-center sm:p-10">
            <h2 className="text-2xl font-semibold">{v.closedTitle}</h2>
            <p className="mt-3 text-lg text-muted">{v.closedText}</p>
            <Link href={p("/contact")} className="btn btn-primary mt-6">{v.contact}</Link>
          </div>
        )}
      </Section>
    </>
  );
}
