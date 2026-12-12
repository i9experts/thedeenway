import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { alternatesFor, load, shareCard } from "@/lib/page";
import { isLocale } from "@/lib/i18n";
import { openJob } from "@/lib/careers";
import { careersText } from "@/lib/careersShared";
import { formatDay } from "@/lib/newsShared";
import { uploadsConfigured } from "@/lib/uploads";
import JobApplyForm from "@/components/JobApplyForm";
import { Check, Section } from "@/components/blocks";

type Props = { params: Promise<{ locale: string; id: string }> };

// Cached after its first visit, like every other public page.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const job = await openJob(Number(id));
  if (!job || !isLocale(locale)) return {};
  const title = `${job.title} · Careers`;
  return { title, description: job.summary || undefined, alternates: alternatesFor(locale, `/careers/${job.id}`), ...shareCard(locale, title, job.summary || undefined) };
}

const lines = (s: string) => s.split(/\r?\n/).map((x) => x.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);

export default async function JobPage(props: Props) {
  const { t, locale, p } = await load(props);
  const id = Number((await props.params).id);
  const job = Number.isInteger(id) ? await openJob(id) : null;
  if (!job) notFound();
  const c = careersText[locale];
  const reqs = lines(job.requirements);

  return (
    <>
      <section className="pattern border-b border-line bg-sand">
        <div className="wrap max-w-4xl py-12 sm:py-16">
          <Link href={p("/careers")} className="text-sm font-semibold text-forest-700 hover:underline"><span className="rtl:hidden">← </span>{c.back}<span className="ltr:hidden"> →</span></Link>
          <h1 className="mt-6 text-4xl font-semibold sm:text-5xl" dir="auto">{job.title}</h1>
          <p className="mt-3 font-semibold text-gold-600">{c.areas[job.area]} · {c.types[job.type]} · {job.campus ? t.campusNames[job.campus as keyof typeof t.campusNames] : c.allCampuses}</p>
          {job.summary && <p className="mt-4 text-xl text-muted" dir="auto">{job.summary}</p>}
          {job.deadline && <p className="mt-4 inline-block rounded-full bg-gold-100 px-4 py-1.5 text-sm font-semibold text-forest-950">{c.deadline}: {formatDay(job.deadline, locale)}</p>}
        </div>
      </section>
      <Section className="!pt-10">
        <div className="mx-auto max-w-4xl space-y-10">
          {job.description && (
            <div>
              <h2 className="text-2xl font-semibold">{c.about}</h2>
              <div className="mt-4 space-y-4 text-lg">{job.description.split(/\n\s*\n/).map((para, i) => <p key={i} className="whitespace-pre-line" dir="auto">{para.trim()}</p>)}</div>
            </div>
          )}
          {reqs.length > 0 && (
            <div>
              <h2 className="text-2xl font-semibold">{c.requirements}</h2>
              <ul className="mt-4 space-y-3">{reqs.map((r) => <li key={r} className="flex gap-3 text-lg"><Check /><span dir="auto">{r}</span></li>)}</ul>
            </div>
          )}
          <div id="apply" className="scroll-mt-40">
            <h2 className="mb-5 text-2xl font-semibold">{c.applyTitle}</h2>
            <JobApplyForm t={c} jobId={job.id} uploads={uploadsConfigured()} />
          </div>
        </div>
      </Section>
    </>
  );
}
