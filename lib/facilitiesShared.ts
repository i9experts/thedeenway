/** `photo` is "site:<name>" (a photo that ships with the website), "/media/<file>" (uploaded) or "". `campus` null = every campus. */
export type PublicFacility = { key: string; title: string; text: string; campus: string | null; photo: string };

export const builtinFacilities = (items: { title: string; text: string; image: string }[]): PublicFacility[] =>
  items.map((b, i) => ({ key: `b${i}`, title: b.title, text: b.text, campus: null, photo: `site:${b.image}` }));

export const facilitiesText = {
  en: {
    eyebrow: "Facilities", title: "Campus facilities", lead: "Bright classrooms, labs, libraries and prayer and play spaces, built around how children learn.",
    all: "All campuses", noneAt: "No facilities are listed for this campus yet.", viewAll: "All facilities",
    visitTitle: "Come and see our campuses", visitText: "The best way to judge a school is to walk through it. Book a visit and we will show you around.", visit: "Arrange a visit", campuses: "Our campuses", safety: "Safety & care", menu: "Campus facilities", menuDesc: "Classrooms, labs, library",
  },
  ur: {
    eyebrow: "سہولیات", title: "کیمپس کی سہولیات", lead: "روشن کلاس روم، لیبز، لائبریریاں اور نماز و کھیل کی جگہیں، جو بچوں کے سیکھنے کے انداز کے مطابق بنائی گئی ہیں۔",
    all: "تمام کیمپس", noneAt: "اس کیمپس کے لیے ابھی کوئی سہولت درج نہیں۔", viewAll: "تمام سہولیات",
    visitTitle: "آئیں اور ہمارے کیمپس دیکھیں", visitText: "اسکول کو پرکھنے کا بہترین طریقہ اسے خود دیکھنا ہے۔ وزٹ کا وقت لیں، ہم آپ کو کیمپس دکھائیں گے۔", visit: "وزٹ کا وقت لیں", campuses: "ہمارے کیمپس", safety: "حفاظت اور نگہداشت", menu: "کیمپس کی سہولیات", menuDesc: "کلاس روم، لیبز، لائبریری",
  },
  ar: {
    eyebrow: "المرافق", title: "مرافق الفروع", lead: "صفوف مضيئة ومختبرات ومكتبات ومساحات للصلاة واللعب، صُممت وفق طريقة تعلّم الأطفال.",
    all: "كل الفروع", noneAt: "لا توجد مرافق مدرجة لهذا الفرع بعد.", viewAll: "كل المرافق",
    visitTitle: "تفضّل بزيارة فروعنا", visitText: "أفضل طريقة للحكم على مدرسة هي أن تتجول فيها. احجز زيارة وسنعرّفك على المكان.", visit: "رتّب زيارة", campuses: "فروعنا", safety: "السلامة والرعاية", menu: "مرافق الفروع", menuDesc: "الصفوف والمختبرات والمكتبة",
  },
};
export type FacilitiesText = (typeof facilitiesText)["en"];
