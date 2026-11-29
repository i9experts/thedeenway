// Shared by the server and the browser.
export type GoogleSetting = { on: boolean; home: boolean; places: Record<string, string> };
export const validPlaceId = (s: string) => /^[A-Za-z0-9_-]{20,300}$/.test(s);

export type GoogleReview = { author: string; authorUrl: string; photo: string; rating: number; text: string; when: string; url: string };
export type GooglePlace = { campus: string; name: string; rating: number; count: number; mapsUrl: string; writeUrl: string; reviews: GoogleReview[] };

export const googleText = {
  en: { eyebrow: "Google reviews", title: "What families say on Google", lead: "Live ratings and recent reviews from our Google listings.", outOf: "out of 5", reviews: "reviews", all: "See all reviews on Google", write: "Write a review", more: "Read on Google", source: "Reviews are shown as posted on Google." },
  ur: { eyebrow: "گوگل ریویوز", title: "گوگل پر خاندان کیا کہتے ہیں", lead: "ہماری گوگل لسٹنگز سے براہِ راست ریٹنگز اور تازہ ریویوز۔", outOf: "5 میں سے", reviews: "ریویوز", all: "گوگل پر تمام ریویوز دیکھیں", write: "ریویو لکھیں", more: "گوگل پر پڑھیں", source: "ریویوز ویسے ہی دکھائے گئے ہیں جیسے گوگل پر شائع ہوئے۔" },
  ar: { eyebrow: "تقييمات Google", title: "ماذا تقول الأسر على Google", lead: "تقييمات مباشرة وأحدث المراجعات من صفحاتنا على Google.", outOf: "من 5", reviews: "مراجعة", all: "كل المراجعات على Google", write: "اكتب مراجعة", more: "اقرأ على Google", source: "تُعرض المراجعات كما نُشرت على Google." },
};
export type GoogleText = (typeof googleText)["en"];
