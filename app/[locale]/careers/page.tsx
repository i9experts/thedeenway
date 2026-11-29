import Link from "next/link";
import { load, pageMeta, type LocaleParams } from "@/lib/page";
import { openJobs } from "@/lib/careers";
import { careersText } from "@/lib/careersShared";
import { formatDay } from "@/lib/newsShared";
import { uploadsConfigured } from "@/lib/uploads";
import { dbConfigured } from "@/lib/db";
import JobApplyForm from "@/components/JobApplyForm";
import { Arrow, PageHero, Section, SectionHead, Star } from "@/components/blocks";

export const dynamic = "force-dynamic";
export const generateMetadata = pageMeta("/careers", () => ({ title: "Careers", description: "Teaching and staff positions at The Deenway School in Karachi and Faisalabad." }));

export default async function Careers(props: LocaleParams) {
  const { t, locale, p } = await load(props);
  const c = careersText[locale];
  const jobs = await openJobs();
  const online = dbConfigured();

  return (
    <>
      <PageHero eyebrow={c.eyebrow} title={c.title} lead={c.lead} image="classroom" />
      <Section>
        <SectionHead title={c.whyTitle} />
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {c.why.map((w) => (
            <div key={w.title} className="card p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-lime-100 text-forest-700"><Star className="h-5 w-5" /></span>
              <h3 className="mt-4 text-xl font-semibold">{w.title}</h3>
              <p className="mt-2 text-muted">{w.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tint id="openings">
        <SectionHead title={c.openings} />
        {jobs.length === 0 ? <p className="card mt-8 p-8 text-lg text-muted">{c.none}</p> : (
          <ul className="mt-8 space-y-4">
            {jobs.map((j) => (
              <li key={j.id}>
                <Link href={p(`/careers/${j.id}`)} className="card group flex flex-wrap items-center gap-x-6 gap-y-3 p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-2xl font-semibold group-hover:text-forest-700" dir="auto">{j.title}</h3>
                    <p className="mt-1 text-sm font-semibold text-gold-600">{c.areas[j.area]} · {c.types[j.type]} · {j.campus ? t.campusNames[j.campus as keyof typeof t.campusNames] : c.allCampuses}</p>
                    {j.summary && <p className="mt-2 text-muted" dir="auto">{j.summary}</p>}
                    {j.deadline && <p className="mt-2 text-sm text-muted">{c.deadline}: {formatDay(j.deadline, locale, false)}</p>}
                  </div>
                  <span className="btn btn-primary">{c.view} <Arrow /></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {online && (
        <Section id="general">
          <div className="mx-auto max-w-3xl">
            <SectionHead title={c.general} lead={c.generalText} />
            <div className="mt-8"><JobApplyForm t={c} uploads={uploadsConfigured()} /></div>
          </div>
        </Section>
      )}
    </>
  );
}
