import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { alternatesFor, load, shareCard } from "@/lib/page";
import { isLocale } from "@/lib/i18n";
import { publicPost } from "@/lib/news";
import { formatDay, newsText } from "@/lib/newsShared";
import { Arrow, Section } from "@/components/blocks";

type Props = { params: Promise<{ locale: string; id: string }> };

// Cached after its first visit, like every other public page.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const post = await publicPost(Number(id));
  if (!post || !isLocale(locale)) return {};
  return { title: post.title, description: post.summary || undefined, alternates: alternatesFor(locale, `/news/${post.id}`), ...shareCard(locale, post.title, post.summary || undefined, post.image || undefined) };
}

export default async function PostPage(props: Props) {
  const { t, locale, p } = await load(props);
  const id = Number((await props.params).id);
  const post = Number.isInteger(id) ? await publicPost(id) : null;
  if (!post) notFound();
  const n = newsText[locale];
  const isEvent = post.kind === "event";
  const place = post.location || (post.campus ? t.campusNames[post.campus as keyof typeof t.campusNames] : "");
  const paragraphs = post.body.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const external = /^https?:\/\//i.test(post.link);

  return (
    <>
      <section className="pattern border-b border-line bg-sand">
        <div className="wrap max-w-4xl py-12 sm:py-16">
          <Link href={p("/news")} className="text-sm font-semibold text-forest-700 hover:underline"><span className="rtl:hidden">← </span>{n.back}<span className="ltr:hidden"> →</span></Link>
          <p className="mt-6"><span className={`rounded-full px-3 py-1 text-sm font-bold ${isEvent ? "bg-gold-500 text-forest-950" : "bg-forest-800 text-white"}`}>{isEvent ? n.event : n.news}</span></p>
          <h1 className="mt-4 text-4xl font-semibold sm:text-5xl" dir="auto">{post.title}</h1>
          {!isEvent && <p className="mt-3 text-muted">{formatDay(post.date, locale)}</p>}
          {post.summary && <p className="mt-4 text-xl text-muted" dir="auto">{post.summary}</p>}
        </div>
      </section>
      <Section className="!pt-10">
        <div className="mx-auto max-w-4xl">
          {post.image && <img src={post.image} alt="" className="aspect-[16/9] w-full rounded-[1.75rem] object-cover shadow-lift" />}
          {isEvent && (
            <dl className="card mt-8 grid gap-6 p-6 sm:grid-cols-3">
              <div><dt className="text-sm font-semibold text-gold-600">{n.when}</dt><dd className="mt-1 text-lg font-semibold text-forest-950">{formatDay(post.date, locale)}</dd></div>
              {post.time && <div><dt className="text-sm font-semibold text-gold-600">{n.time}</dt><dd className="mt-1 text-lg font-semibold text-forest-950" dir="auto">{post.time}</dd></div>}
              {place && <div><dt className="text-sm font-semibold text-gold-600">{n.where}</dt><dd className="mt-1 text-lg font-semibold text-forest-950" dir="auto">{place}</dd></div>}
            </dl>
          )}
          {paragraphs.length > 0 && (
            <div className="mt-8 space-y-5 text-lg">
              {paragraphs.map((para, i) => <p key={i} className="whitespace-pre-line" dir="auto">{para}</p>)}
            </div>
          )}
          {post.link && (
            <a href={post.link} {...(external ? { target: "_blank", rel: "noopener" } : {})} className="btn btn-primary mt-8">{n.more} <Arrow /></a>
          )}
        </div>
      </Section>
    </>
  );
}
