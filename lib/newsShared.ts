// Shared by the server and the browser.
export const SITE_PHOTOS = ["assembly", "assembly-2", "books", "circle-time", "classroom", "classroom-primary", "cocurricular", "early-years", "library", "quran-girls", "reading", "science", "science-2", "sports", "sports-2", "tahfiz", "tahfiz-2"] as const;

export type PublicPost = { id: number; kind: "news" | "event"; title: string; summary: string; image: string; date: string; time: string; location: string; campus: string | null; link: string; upcoming: boolean };

export const todayKarachi = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date());

const dateLocale = { en: "en-GB", ur: "ur-PK", ar: "ar-EG" } as const;
export function formatDay(iso: string, locale: keyof typeof dateLocale, long = true) {
  const d = new Date(iso + "T00:00:00Z");
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(dateLocale[locale], { timeZone: "UTC", day: "numeric", month: long ? "long" : "short", year: "numeric", ...(long ? { weekday: "long" } : {}) }).format(d);
}

export const newsText = {
  en: { event: "Event", news: "News", upcoming: "Upcoming events", latest: "Latest news", past: "Past events", readMore: "Read more", back: "All news & events", when: "Date", time: "Time", where: "Where", more: "More details", homeEyebrow: "News & events", homeTitle: "What's happening at Deenway", viewAll: "All news & events", none: "News and events will appear here soon, in shaa Allah." },
  ur: { event: "تقریب", news: "خبر", upcoming: "آنے والی تقریبات", latest: "تازہ خبریں", past: "گزشتہ تقریبات", readMore: "مزید پڑھیں", back: "تمام خبریں اور تقریبات", when: "تاریخ", time: "وقت", where: "مقام", more: "مزید تفصیل", homeEyebrow: "خبریں اور تقریبات", homeTitle: "دین وے میں کیا ہو رہا ہے", viewAll: "تمام خبریں اور تقریبات", none: "خبریں اور تقریبات ان شاء اللہ جلد یہاں نظر آئیں گی۔" },
  ar: { event: "فعالية", news: "خبر", upcoming: "الفعاليات القادمة", latest: "آخر الأخبار", past: "فعاليات سابقة", readMore: "اقرأ المزيد", back: "كل الأخبار والفعاليات", when: "التاريخ", time: "الوقت", where: "المكان", more: "تفاصيل أكثر", homeEyebrow: "الأخبار والفعاليات", homeTitle: "ماذا يحدث في دين واي", viewAll: "كل الأخبار والفعاليات", none: "ستظهر الأخبار والفعاليات هنا قريبًا إن شاء الله." },
} as const;
export type NewsText = { [K in keyof (typeof newsText)["en"]]: string };
