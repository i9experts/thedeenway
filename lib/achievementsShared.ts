export const ACH_CATS = ["academic", "quran", "sports", "competition", "school"] as const;
export type AchCat = (typeof ACH_CATS)[number];

export type PublicAchievement = { id: number; title: string; detail: string; category: AchCat; day: string; who: string; campus: string | null; photo: string; /** Date label already formatted on the server. */ when?: string };

const dateLocale = { en: "en-GB", ur: "ur-PK", ar: "ar-EG" } as const;
/** "March 2026" from "2026-03-14", in the visitor's language. */
export function monthYear(iso: string, locale: keyof typeof dateLocale) {
  const d = new Date(iso + "T00:00:00Z");
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(dateLocale[locale], { timeZone: "UTC", month: "long", year: "numeric" }).format(d);
}

export const achievementsText = {
  en: {
    eyebrow: "Achievements", title: "Achievements", lead: "Moments we are proud of: in the classroom, in the Qur'an, on the field and beyond.",
    all: "All", emptyTitle: "Our achievements will appear here soon", emptyText: "We are gathering our students' results, awards and milestones. Please check back shortly.", noneInCat: "Nothing in this category yet.",
    homeTitle: "Proud moments", homeLead: "Recent achievements from our students and campuses.", viewAll: "All achievements", menu: "Achievements", menuDesc: "Results, awards and milestones",
    categories: { academic: "Academic", quran: "Qur'an & Hifz", sports: "Sports", competition: "Competitions & co-curricular", school: "School milestones" },
  },
  ur: {
    eyebrow: "کامیابیاں", title: "کامیابیاں", lead: "وہ لمحات جن پر ہمیں فخر ہے: کلاس روم میں، قرآن میں، میدان میں اور اس سے آگے۔",
    all: "تمام", emptyTitle: "ہماری کامیابیاں جلد یہاں نظر آئیں گی", emptyText: "ہم اپنے طلبہ کے نتائج، اعزازات اور سنگِ میل جمع کر رہے ہیں۔ براہِ کرم جلد دوبارہ دیکھیں۔", noneInCat: "اس زمرے میں ابھی کچھ نہیں۔",
    homeTitle: "فخر کے لمحات", homeLead: "ہمارے طلبہ اور کیمپسز کی تازہ کامیابیاں۔", viewAll: "تمام کامیابیاں", menu: "کامیابیاں", menuDesc: "نتائج، اعزازات اور سنگِ میل",
    categories: { academic: "تعلیمی", quran: "قرآن و حفظ", sports: "کھیل", competition: "مقابلے اور ہم نصابی سرگرمیاں", school: "اسکول کے سنگِ میل" },
  },
  ar: {
    eyebrow: "الإنجازات", title: "الإنجازات", lead: "لحظات نفخر بها: في الصف، وفي القرآن، وفي الملعب وما بعد ذلك.",
    all: "الكل", emptyTitle: "ستظهر إنجازاتنا هنا قريبًا", emptyText: "نجمع نتائج طلابنا وجوائزهم ومحطاتهم البارزة. يرجى العودة قريبًا.", noneInCat: "لا يوجد شيء في هذا القسم بعد.",
    homeTitle: "لحظات فخر", homeLead: "أحدث إنجازات طلابنا وفروعنا.", viewAll: "كل الإنجازات", menu: "الإنجازات", menuDesc: "النتائج والجوائز والمحطات البارزة",
    categories: { academic: "أكاديمية", quran: "القرآن والحفظ", sports: "الرياضة", competition: "المسابقات والأنشطة", school: "محطات المدرسة" },
  },
};
export type AchievementsText = (typeof achievementsText)["en"];
