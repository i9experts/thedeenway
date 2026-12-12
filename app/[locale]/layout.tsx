import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/inter";
import "@fontsource/noto-nastaliq-urdu/400.css";
import "@fontsource/noto-nastaliq-urdu/700.css";
import "@fontsource/noto-naskh-arabic/400.css";
import "@fontsource/noto-naskh-arabic/700.css";
import "../globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getDict } from "@/content";
import { isLocale, localeInfo, locales } from "@/lib/i18n";
import { site } from "@/lib/site";
import { alternatesFor, shareCard } from "@/lib/page";
import { seo } from "@/lib/seo";
import { liveAnalytics, liveCampuses, liveEmail, liveNotice, liveWhatsApp } from "@/lib/settings";
import { analyticsText, validMeasurementId } from "@/lib/analyticsShared";
import Analytics from "@/components/Analytics";
import { whatsappText } from "@/lib/whatsappShared";
import WhatsAppButton from "@/components/WhatsAppButton";
import { linkFor } from "@/lib/settingsShared";

// Public pages are kept ready-made and served from the cache. Saving anything in the admin panel clears the
// cache at once; otherwise each page is rebuilt at most every five minutes, which is how dated content
// (a notice that ends, a guide whose day arrives) changes by itself.
export const revalidate = 300;

// No page is built during deployment, when the database may not be reachable. Each is built on its first visit.
export function generateStaticParams() {
  return [];
}

export const viewport: Viewport = {
  themeColor: "#0f4d2f",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDict(locale);
  const home = seo[""][locale];
  return {
    metadataBase: new URL(site.url),
    title: { default: home.title, template: `%s · ${t.meta.siteName}` },
    description: home.description,
    alternates: alternatesFor(locale, ""),
    ...shareCard(locale, home.title, home.description),
    icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
    manifest: "/manifest.webmanifest",
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  const info = localeInfo[locale];
  const [campuses, email, notice, wa, ga] = await Promise.all([liveCampuses(), liveEmail(), liveNotice(), liveWhatsApp(), liveAnalytics()]);
  const waText = whatsappText[locale];

  const cityName = { karachi: "Karachi", faisalabad: "Faisalabad" } as const;
  const region = { karachi: "Sindh", faisalabad: "Punjab" } as const;
  const schema = {
    "@context": "https://schema.org",
    "@type": "School",
    "@id": `${site.url}/#school`,
    name: "The Deenway School",
    url: site.url,
    logo: `${site.url}/brand/logo.png`,
    image: `${site.url}/images/assembly-1600.webp`,
    email,
    telephone: campuses[0]?.phones[0]?.tel,
    slogan: "Enlightening the roots of knowledge",
    areaServed: ["Karachi", "Faisalabad"],
    sameAs: site.facebook.map((f) => f.href),
    // One entry per campus, so each has its own address and phone number for local search.
    department: campuses.map((c) => ({
      "@type": "School",
      "@id": `${site.url}/#campus-${c.id}`,
      name: `The Deenway School, ${getDict("en").campusNames[c.id]}`,
      url: `${site.url}/en/campuses`,
      telephone: c.phones[0]?.tel,
      address: { "@type": "PostalAddress", streetAddress: c.address, addressLocality: cityName[c.city], addressRegion: region[c.city], addressCountry: "PK" },
    })),
  };

  return (
    <html lang={info.htmlLang} dir={info.dir}>
      <body>
        {notice && (
          <div role="status" className={`px-4 py-2.5 text-center text-[0.95rem] font-semibold ${notice.tone === "urgent" ? "bg-red-700 text-white" : "bg-gold-500 text-forest-950"}`}>
            <span dir="auto">{notice.text}</span>
            {notice.link && <a href={linkFor(notice.link, locale)} className="ms-3 underline underline-offset-4">{t.common.learnMore}</a>}
          </div>
        )}
        <Header locale={locale} t={{ nav: t.nav, menu: t.menu, campusNames: t.campusNames, common: t.common, meta: t.meta }} campuses={campuses} email={email} />
        <main id="main">{children}</main>
        <Footer locale={locale} t={t} campuses={campuses} email={email} />
        {wa.on && <WhatsAppButton t={waText} greeting={wa.greeting || waText.greeting} message={wa.message || waText.message} items={campuses.filter((c) => wa.campuses.includes(c.id) && /^\d{10,15}$/.test(c.whatsapp)).map((c) => ({ id: c.id, name: t.campusNames[c.id], number: c.whatsapp }))} />}
        {ga.on && validMeasurementId(ga.id) && <Analytics id={ga.id} consent={ga.consent} t={analyticsText[locale]} />}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
