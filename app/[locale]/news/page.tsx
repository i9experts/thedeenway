import { load, pageMeta, type LocaleParams } from "@/lib/page";
import { Arrow, PageHero, Photo, Section } from "@/components/blocks";
import PostCard from "@/components/PostCard";
import { publicPosts } from "@/lib/news";
import { newsText } from "@/lib/newsShared";

export const generateMetadata = pageMeta("/news", (t) => ({ title: t.nav.news, description: t.news.lead }));

// Rendered per request so new posts appear straight away.
export const dynamic = "force-dynamic";

export default async function News(props: LocaleParams) {
  const { t, locale } = await load(props);
  const n = t.news;
  const posts = await publicPosts();
  if (posts.length > 0) {
    const nt = newsText[locale];
    const upcoming = posts.filter((x) => x.upcoming);
    const rest = posts.filter((x) => !x.upcoming);
    const grid = (list: typeof posts) => (
      <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {list.map((x) => <li key={x.id}><PostCard post={x} locale={locale} t={nt} campusNames={t.campusNames} /></li>)}
      </ul>
    );
    return (
      <>
        <PageHero eyebrow={n.eyebrow} title={n.title} lead={n.lead} />
        {upcoming.length > 0 && (
          <Section>
            <h2 className="text-3xl font-semibold">{nt.upcoming}</h2>
            {grid(upcoming)}
          </Section>
        )}
        {rest.length > 0 && (
          <Section tint={upcoming.length > 0}>
            <h2 className="text-3xl font-semibold">{nt.latest}</h2>
            {grid(rest)}
          </Section>
        )}
      </>
    );
  }
  const [featured, ...rest] = n.items;

  return (
    <>
      <PageHero eyebrow={n.eyebrow} title={n.title} lead={n.lead} />
      <Section>
        <a href={featured.href} className="card group grid overflow-hidden transition hover:shadow-lift lg:grid-cols-[1.3fr_1fr]">
          <div className="aspect-[16/10] overflow-hidden">
            <Photo name={featured.image} alt="" className="!rounded-none transition duration-500 group-hover:scale-105" />
          </div>
          <div className="flex flex-col justify-center p-7 sm:p-10">
            <p className="text-sm font-semibold text-gold-600">{featured.tag} · {featured.date}</p>
            <h2 className="mt-2 text-3xl font-semibold">{featured.title}</h2>
            <p className="mt-3 text-lg text-muted">{featured.text}</p>
            <span className="mt-6 inline-flex items-center gap-2 font-semibold text-forest-700">{t.home.eventCta} <Arrow /></span>
          </div>
        </a>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {rest.map((item) => (
            <article key={item.title} className="card overflow-hidden">
              <div className="aspect-[16/10] overflow-hidden">
                <Photo name={item.image} alt="" className="!rounded-none" />
              </div>
              <div className="p-6">
                <p className="text-sm font-semibold text-gold-600">{item.tag} · {item.date}</p>
                <h3 className="mt-1 text-xl font-semibold">{item.title}</h3>
                <p className="mt-2 text-muted">{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </Section>
    </>
  );
}
