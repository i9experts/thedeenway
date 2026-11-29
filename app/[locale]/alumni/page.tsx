import { load, pageMeta, type LocaleParams } from "@/lib/page";
import { campuses } from "@/lib/site";
import { dbConfigured } from "@/lib/db";
import { publicAlumni } from "@/lib/alumni";
import { alumniText } from "@/lib/alumniShared";
import { AlumCard, AlumniForm } from "@/components/Alumni";
import { PageHero, Section } from "@/components/blocks";

export const dynamic = "force-dynamic";
export const generateMetadata = pageMeta("/alumni", () => ({ title: "Alumni", description: "The Deenway School alumni: stories from former students, and how to join the alumni network." }));

export default async function AlumniPage(props: LocaleParams) {
  const { t, locale } = await load(props);
  const a = alumniText[locale];
  const list = await publicAlumni();
  const canJoin = dbConfigured();

  return (
    <>
      <PageHero eyebrow={a.eyebrow} title={a.title} lead={a.lead}>
        {canJoin && <a href="#join" className="btn btn-primary">{a.join}</a>}
      </PageHero>
      <Section>
        {list.length === 0 ? (
          <div className="card mx-auto max-w-2xl p-8 text-center sm:p-10">
            <h2 className="text-2xl font-semibold">{a.emptyTitle}</h2>
            <p className="mt-3 text-lg text-muted">{a.emptyText}</p>
          </div>
        ) : (
          <>
            <h2 className="text-3xl font-semibold">{a.storiesTitle}</h2>
            <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {list.map((x) => <li key={x.id}><AlumCard a={x} t={a} campusNames={t.campusNames} /></li>)}
            </ul>
          </>
        )}
      </Section>
      {canJoin && (
        <Section tint id="join">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-semibold">{a.joinTitle}</h2>
            <p className="mt-2 text-lg text-muted">{a.joinLead}</p>
            <div className="mt-6"><AlumniForm t={a} campuses={campuses.map((c) => ({ id: c.id, name: t.campusNames[c.id] }))} /></div>
          </div>
        </Section>
      )}
    </>
  );
}
