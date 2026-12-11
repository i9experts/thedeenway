import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict, type Dict } from "@/content";
import { defaultLocale, isLocale, locales, type Locale } from "@/lib/i18n";
import { seo } from "@/lib/seo";

export type LocaleParams = { params: Promise<{ locale: string }> };

export async function load({ params }: LocaleParams): Promise<{ locale: Locale; t: Dict; p: (path: string) => string }> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { locale, t: getDict(locale), p: (path: string) => `/${locale}${path}` };
}

/** Canonical address plus one alternate per language and an x-default, for a path such as "/about" (or "" for the home page). */
export function alternatesFor(locale: Locale, path: string): NonNullable<Metadata["alternates"]> {
  return {
    canonical: `/${locale}${path}`,
    languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])), "x-default": `/${defaultLocale}${path}` },
  };
}

/** Share-card fields every page repeats, because a page's own openGraph replaces the layout's. */
export function shareCard(locale: Locale, title: string, description: string | undefined, image?: string): Pick<Metadata, "openGraph" | "twitter"> {
  const images = image ? [image] : [{ url: "/images/assembly-1600.webp", width: 1156, height: 867 }];
  return {
    openGraph: { type: "website", siteName: getDict(locale).meta.siteName, title, description, images, locale },
    twitter: { card: "summary_large_image", title, description, images: images.map((x) => (typeof x === "string" ? x : x.url)) },
  };
}

export function pageMeta(path: string, pick: (t: Dict) => { title: string; description: string }) {
  return async ({ params }: LocaleParams): Promise<Metadata> => {
    const { locale } = await params;
    if (!isLocale(locale)) return {};
    const set = seo[path]?.[locale];
    const { title, description } = set ?? pick(getDict(locale));
    return {
      title: set ? { absolute: title } : title,
      description,
      alternates: alternatesFor(locale, path),
      ...shareCard(locale, title, description),
    };
  };
}
