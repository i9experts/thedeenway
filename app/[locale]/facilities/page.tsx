import Link from "next/link";
import { load, pageMeta, type LocaleParams } from "@/lib/page";
import { campuses } from "@/lib/site";
import { publicFacilities } from "@/lib/facilities";
import { facilitiesText } from "@/lib/facilitiesShared";
import { FacilitiesBrowser } from "@/components/Facilities";
import { PageHero, Section } from "@/components/blocks";

export const dynamic = "force-dynamic";
export const generateMetadata = pageMeta("/facilities", () => ({ title: "Campus facilities", description: "Classrooms, labs, libraries and other facilities at the campuses of The Deenway School." }));

export default async function FacilitiesPage(props: LocaleParams) {
  const { t, locale, p } = await load(props);
  const f = facilitiesText[locale];
  const list = await publicFacilities(t.about.facilities);

  return (
    <>
      <PageHero eyebrow={f.eyebrow} title={f.title} lead={f.lead} image="classroom-primary" />
      <Section>
        <FacilitiesBrowser list={list} t={f} campuses={campuses.map((c) => ({ id: c.id, name: t.campusNames[c.id] }))} />
        <div className="pattern mt-14 rounded-[var(--radius-card)] border border-line bg-sand p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">{f.visitTitle}</h2>
          <p className="mt-2 max-w-2xl text-lg text-muted">{f.visitText}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={p("/contact")} className="btn btn-primary">{f.visit}</Link>
            <Link href={p("/campuses")} className="btn btn-ghost">{f.campuses}</Link>
            <Link href={p("/about#safety")} className="btn btn-ghost">{f.safety}</Link>
          </div>
        </div>
      </Section>
    </>
  );
}
