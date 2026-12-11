import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/lib/i18n";
import { site } from "@/lib/site";
import { listPosts } from "@/lib/news";
import { openJobs } from "@/lib/careers";
import { dbConfigured } from "@/lib/db";
import { livePages } from "@/lib/landing";
import { publicGuides } from "@/lib/guides";
import { PAGE_KEYS, PAGE_PATH } from "@/lib/landingShared";

// Built on each request, so a news post or job appears as soon as it is published.
export const dynamic = "force-dynamic";

const paths = ["", "/about", "/about/founder", "/about/leadership", "/about/faculty", "/careers", "/alumni", "/achievements", "/student-life", "/facilities", "/visit", "/academics", "/academic-calendar", "/admissions", "/admissions/apply", "/campuses", "/parents", "/news", "/guides", "/reels", "/gallery", "/downloads", "/faq", "/contact"];

function entries(path: string, extra: Partial<MetadataRoute.Sitemap[number]>): MetadataRoute.Sitemap {
  const languages = { ...Object.fromEntries(locales.map((x) => [x, `${site.url}/${x}${path}`])), "x-default": `${site.url}/${defaultLocale}${path}` };
  return locales.map((l) => ({ url: `${site.url}/${l}${path}`, alternates: { languages }, ...extra }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixed = paths.flatMap((path) => entries(path, { changeFrequency: "weekly", priority: path === "" ? 1 : 0.7 }));
  let posts: MetadataRoute.Sitemap = [];
  if (dbConfigured()) {
    try {
      posts = (await listPosts(true)).flatMap((p) => entries(`/news/${p.id}`, { lastModified: p.created_at, changeFrequency: "monthly", priority: 0.6 }));
    } catch (e) {
      console.error("sitemap: could not list news posts", e);
    }
  }
  const jobs = (await openJobs()).flatMap((j) => entries(`/careers/${j.id}`, { changeFrequency: "weekly", priority: 0.5 }));
  // The campus, Tahfiz, fees and AKU-EB pages, unless staff have hidden them.
  const pages = await livePages();
  const landing = PAGE_KEYS.filter((k) => pages[k].on).flatMap((k) => entries(PAGE_PATH[k], { changeFrequency: "monthly", priority: 0.8 }));
  const guides = (await publicGuides()).flatMap((x) => entries(`/guides/${x.slug}`, { lastModified: new Date(x.date + "T00:00:00Z"), changeFrequency: "monthly", priority: 0.7 }));
  return [...fixed, ...landing, ...guides, ...posts, ...jobs];
}
