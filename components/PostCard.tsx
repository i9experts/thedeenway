import Link from "next/link";
import { formatDay, type NewsText, type PublicPost } from "@/lib/newsShared";

type Loc = "en" | "ur" | "ar";

export function DateBadge({ date, locale }: { date: string; locale: Loc }) {
  const d = new Date(date + "T00:00:00Z");
  const loc = { en: "en-GB", ur: "ur-PK", ar: "ar-EG" }[locale];
  return (
    <span className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-gold-500 text-forest-950">
      <span className="ltr font-display text-2xl font-semibold leading-none">{d.getUTCDate()}</span>
      <span className="mt-1 text-xs font-bold uppercase">{new Intl.DateTimeFormat(loc, { month: "short", timeZone: "UTC" }).format(d)}</span>
    </span>
  );
}

export default function PostCard({ post, locale, t, campusNames }: { post: PublicPost; locale: Loc; t: NewsText; campusNames: Record<string, string> }) {
  const meta = [post.kind === "event" && post.time, post.location || (post.campus ? campusNames[post.campus] : "")].filter(Boolean).join(" · ");
  return (
    <Link href={`/${locale}/news/${post.id}`} className="card group flex h-full flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[16/10] overflow-hidden bg-forest-900">
        {post.image ? <img src={post.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="pattern-dark h-full w-full" />}
        <span className={`absolute start-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${post.kind === "event" ? "bg-gold-500 text-forest-950" : "bg-white text-forest-900"}`}>{post.kind === "event" ? t.event : t.news}</span>
      </div>
      <div className="flex flex-1 gap-4 p-5">
        {post.kind === "event" && <DateBadge date={post.date} locale={locale} />}
        <div className="min-w-0 flex-1">
          {post.kind === "news" && <p className="text-sm font-semibold text-gold-600">{formatDay(post.date, locale, false)}</p>}
          <h3 className="text-xl font-semibold group-hover:text-forest-700" dir="auto">{post.title}</h3>
          {meta && <p className="mt-1 text-sm text-muted" dir="auto">{meta}</p>}
          {post.summary && <p className="mt-2 text-[0.95rem] text-muted" dir="auto">{post.summary}</p>}
        </div>
      </div>
    </Link>
  );
}
