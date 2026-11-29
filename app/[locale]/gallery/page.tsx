import Link from "next/link";
import { load, pageMeta } from "@/lib/page";
import { publicGallery } from "@/lib/gallery";
import { galleryText } from "@/lib/galleryShared";
import { localeInfo } from "@/lib/i18n";
import { GalleryGrid } from "@/components/Gallery";
import { PageHero, Section } from "@/components/blocks";

export const dynamic = "force-dynamic";
export const generateMetadata = pageMeta("/gallery", () => ({ title: "Photo gallery", description: "Photos from the classrooms, assemblies, celebrations and campuses of The Deenway School." }));

export default async function GalleryPage(props: { params: Promise<{ locale: string }>; searchParams: Promise<{ album?: string }> }) {
  const { locale, p } = await load(props);
  const t = galleryText[locale];
  const all = await publicGallery();
  const albums = Array.from(new Set(all.map((x) => x.album).filter(Boolean)));
  const { album } = await props.searchParams;
  const active = albums.includes(album ?? "") ? album! : "";
  const photos = active ? all.filter((x) => x.album === active) : all;
  const chip = (on: boolean) => `rounded-full border px-4 py-2 text-sm font-semibold transition ${on ? "border-forest-800 bg-forest-800 text-white" : "border-line bg-white text-forest-900 hover:bg-lime-100"}`;

  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} lead={t.lead} />
      <Section>
        {albums.length > 0 && (
          <nav aria-label={t.eyebrow} className="mb-8 flex flex-wrap gap-2">
            <Link href={p("/gallery")} aria-current={!active ? "page" : undefined} className={chip(!active)}>{t.all}</Link>
            {albums.map((a) => (
              <Link key={a} href={`${p("/gallery")}?album=${encodeURIComponent(a)}`} aria-current={active === a ? "page" : undefined} className={chip(active === a)} dir="auto">{a}</Link>
            ))}
          </nav>
        )}
        <GalleryGrid photos={photos} t={t} rtl={localeInfo[locale].dir === "rtl"} />
      </Section>
    </>
  );
}
