export const CAL_KINDS = ["term", "holiday", "exam", "event", "meeting", "other"] as const;
export type CalKind = (typeof CAL_KINDS)[number];

export type CalItem = { key: string; title: string; start: string; end: string; kind: CalKind; campus: string | null; note: string; href?: string };

export const kindTone: Record<CalKind, string> = {
  term: "bg-forest-800 text-white",
  holiday: "bg-gold-100 text-gold-600",
  exam: "bg-red-100 text-red-800",
  event: "bg-lime-100 text-forest-800",
  meeting: "bg-sky-100 text-sky-800",
  other: "bg-line text-forest-900",
};

export const calendarText = {
  en: { eyebrow: "Academic calendar", title: "Key dates for the school year", lead: "Term dates, holidays, assessments, parent meetings and school events.", all: "All", upcoming: "Coming up", homeTitle: "Key dates", viewAll: "Full calendar", subscribe: "Add to my calendar", menu: "Academic calendar", menuDesc: "Terms, holidays and exams", today: "Today", to: "to", emptyTitle: "This year's calendar will be published here soon, in shaa Allah.", emptyFacts: ["The academic year runs from August to May.", "Winter break is in December and summer break in June.", "The full calendar, published at the start of the year, lists term dates, public holidays and teacher in-service days."], kinds: { term: "Term dates", holiday: "Holidays", exam: "Assessments", event: "Events", meeting: "Parent meetings", other: "Other" } },
  ur: { eyebrow: "تعلیمی کیلنڈر", title: "تعلیمی سال کی اہم تاریخیں", lead: "ٹرم کی تاریخیں، تعطیلات، امتحانات، والدین کی ملاقاتیں اور اسکول کی تقریبات۔", all: "سب", upcoming: "آنے والی تاریخیں", homeTitle: "اہم تاریخیں", viewAll: "مکمل کیلنڈر", subscribe: "میرے کیلنڈر میں شامل کریں", menu: "تعلیمی کیلنڈر", menuDesc: "ٹرم، تعطیلات اور امتحانات", today: "آج", to: "تا", emptyTitle: "اس سال کا کیلنڈر ان شاء اللہ جلد یہاں شائع کیا جائے گا۔", emptyFacts: ["تعلیمی سال اگست سے مئی تک ہوتا ہے۔", "سرمائی تعطیلات دسمبر میں اور گرمائی تعطیلات جون میں ہوتی ہیں۔", "سال کے آغاز میں شائع ہونے والے مکمل کیلنڈر میں ٹرم کی تاریخیں، سرکاری تعطیلات اور اساتذہ کی تربیت کے دن درج ہوتے ہیں۔"], kinds: { term: "ٹرم کی تاریخیں", holiday: "تعطیلات", exam: "امتحانات", event: "تقریبات", meeting: "والدین کی ملاقاتیں", other: "دیگر" } },
  ar: { eyebrow: "التقويم الدراسي", title: "أهم مواعيد العام الدراسي", lead: "مواعيد الفصول والعطلات والاختبارات ولقاءات أولياء الأمور وفعاليات المدرسة.", all: "الكل", upcoming: "المواعيد القادمة", homeTitle: "مواعيد مهمة", viewAll: "التقويم الكامل", subscribe: "أضف إلى تقويمي", menu: "التقويم الدراسي", menuDesc: "الفصول والعطلات والاختبارات", today: "اليوم", to: "إلى", emptyTitle: "سيُنشر تقويم هذا العام هنا قريبًا إن شاء الله.", emptyFacts: ["يمتد العام الدراسي من أغسطس إلى مايو.", "العطلة الشتوية في ديسمبر والعطلة الصيفية في يونيو.", "التقويم الكامل الذي يُنشر في بداية العام يتضمن مواعيد الفصول والعطلات الرسمية وأيام تدريب المعلمين."], kinds: { term: "مواعيد الفصول", holiday: "العطلات", exam: "الاختبارات", event: "الفعاليات", meeting: "لقاءات أولياء الأمور", other: "أخرى" } },
} as const;
export type CalendarText = { eyebrow: string; title: string; lead: string; all: string; upcoming: string; homeTitle: string; viewAll: string; subscribe: string; menu: string; menuDesc: string; today: string; to: string; emptyTitle: string; emptyFacts: readonly string[]; kinds: Record<CalKind, string> };

const dl = { en: "en-GB", ur: "ur-PK", ar: "ar-EG" } as const;
export type CalLocale = keyof typeof dl;
const d = (iso: string) => new Date(iso + "T00:00:00Z");
export const fmt = (iso: string, locale: CalLocale, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(dl[locale], { timeZone: "UTC", ...o }).format(d(iso));
/** "Mon 14 Dec" or "14 – 31 Dec" / "28 Dec – 4 Jan" */
export function rangeLabel(start: string, end: string, locale: CalLocale) {
  if (!end || end === start) return fmt(start, locale, { weekday: "short", day: "numeric", month: "short" });
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  return `${fmt(start, locale, sameMonth ? { day: "numeric" } : { day: "numeric", month: "short" })} – ${fmt(end, locale, { day: "numeric", month: "short" })}`;
}
