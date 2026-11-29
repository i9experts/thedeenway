import Link from "next/link";
import { load, pageMeta } from "@/lib/page";
import { publicCalendar } from "@/lib/calendar";
import { CAL_KINDS, calendarText, fmt, kindTone, rangeLabel, type CalKind } from "@/lib/calendarShared";
import { todayKarachi } from "@/lib/newsShared";
import { Check, PageHero, Section } from "@/components/blocks";

export const dynamic = "force-dynamic";
export const generateMetadata = pageMeta("/academic-calendar", () => ({ title: "Academic calendar", description: "Term dates, holidays, assessments, parent meetings and events at The Deenway School." }));

export default async function AcademicCalendar(props: { params: Promise<{ locale: string }>; searchParams: Promise<{ type?: string }> }) {
  const { t, locale, p } = await load(props);
  const c = calendarText[locale];
  const all = await publicCalendar();
  const today = todayKarachi();
  const { type } = await props.searchParams;
  const used = CAL_KINDS.filter((k) => all.some((i) => i.kind === k));
  const active = used.find((k) => k === type) as CalKind | undefined;
  const items = active ? all.filter((i) => i.kind === active) : all;
  const months = new Map<string, typeof items>();
  for (const i of items) months.set(i.start.slice(0, 7), [...(months.get(i.start.slice(0, 7)) ?? []), i]);
  const next = items.find((i) => i.end >= today)?.key;
  const chip = (on: boolean) => `rounded-full border px-4 py-2 text-sm font-semibold transition ${on ? "border-forest-800 bg-forest-800 text-white" : "border-line bg-white text-forest-900 hover:bg-lime-100"}`;

  return (
    <>
      <PageHero eyebrow={c.eyebrow} title={c.title} lead={c.lead}>
        {all.length > 0 && <a href="/api/calendar.ics" className="btn btn-primary">{c.subscribe}</a>}
      </PageHero>
      <Section>
        {all.length === 0 ? (
          <div className="card mx-auto max-w-3xl p-8 sm:p-10">
            <h2 className="text-2xl font-semibold">{c.emptyTitle}</h2>
            <ul className="mt-6 space-y-3">
              {c.emptyFacts.map((f) => <li key={f} className="flex gap-3 text-lg"><Check /><span>{f}</span></li>)}
            </ul>
          </div>
        ) : (
          <div className="mx-auto max-w-4xl">
            {used.length > 1 && (
              <nav aria-label={c.eyebrow} className="mb-10 flex flex-wrap gap-2">
                <Link href={p("/academic-calendar")} aria-current={!active ? "page" : undefined} className={chip(!active)}>{c.all}</Link>
                {used.map((k) => <Link key={k} href={`${p("/academic-calendar")}?type=${k}`} aria-current={active === k ? "page" : undefined} className={chip(active === k)}>{c.kinds[k]}</Link>)}
              </nav>
            )}
            <div className="space-y-12">
              {[...months.entries()].map(([month, list]) => (
                <section key={month} aria-labelledby={`m-${month}`}>
                  <h2 id={`m-${month}`} className="border-b-2 border-gold-500 pb-2 text-2xl font-semibold sm:text-3xl">{fmt(month + "-01", locale, { month: "long", year: "numeric" })}</h2>
                  <ul className="divide-y divide-line">
                    {list.map((i) => {
                      const past = i.end < today;
                      const now = i.start <= today && i.end >= today;
                      return (
                        <li key={i.key} id={i.key === next ? "next" : undefined} className={`flex flex-wrap items-start gap-x-6 gap-y-1 py-4 ${past ? "opacity-55" : ""}`}>
                          <p className="w-40 shrink-0 font-display text-lg font-semibold text-forest-800">{rangeLabel(i.start, i.end, locale)}</p>
                          <div className="min-w-0 flex-1">
                            <p className="text-lg font-semibold text-forest-950" dir="auto">
                              {i.href ? <Link href={p(i.href)} className="underline-offset-4 hover:underline">{i.title}</Link> : i.title}
                              {now && <span className="ms-2 rounded-full bg-gold-500 px-2 py-0.5 align-middle text-xs font-bold text-forest-950">{c.today}</span>}
                            </p>
                            <p className="mt-1 text-sm text-muted" dir="auto">
                              <span className={`me-2 rounded-full px-2.5 py-0.5 text-xs font-bold ${kindTone[i.kind]}`}>{c.kinds[i.kind]}</span>
                              {[i.campus ? t.campusNames[i.campus as keyof typeof t.campusNames] : "", i.note].filter(Boolean).join(" · ")}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        )}
      </Section>
    </>
  );
}
