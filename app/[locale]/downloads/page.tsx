import { load, pageMeta, type LocaleParams } from "@/lib/page";
import { publicDocs } from "@/lib/downloads";
import { DOC_CATEGORIES, downloadsText } from "@/lib/downloadsShared";
import DocList from "@/components/DocList";
import { PageHero, Section } from "@/components/blocks";

export const dynamic = "force-dynamic";
export const generateMetadata = pageMeta("/downloads", () => ({ title: "Downloads", description: "Handbooks, assessment outlines, forms and other documents from The Deenway School." }));

export default async function Downloads(props: LocaleParams) {
  const { t, locale } = await load(props);
  const d = downloadsText[locale];
  const docs = await publicDocs(t.downloadNames);
  const groups = DOC_CATEGORIES.map((c) => ({ c, list: docs.filter((x) => x.category === c) })).filter((g) => g.list.length > 0);

  return (
    <>
      <PageHero eyebrow={d.eyebrow} title={d.title} lead={d.lead} />
      <Section>
        {groups.length === 0 ? <p className="card p-10 text-center text-lg text-muted">{d.none}</p> : (
          <div className="space-y-12">
            {groups.map((g) => (
              <section key={g.c} aria-labelledby={`cat-${g.c}`}>
                <h2 id={`cat-${g.c}`} className="mb-5 text-2xl font-semibold sm:text-3xl">{d.categories[g.c]}</h2>
                <DocList docs={g.list} download={d.download} />
              </section>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
