export const DOC_CATEGORIES = ["admissions", "parents", "academics", "forms", "other"] as const;
export type DocCategory = (typeof DOC_CATEGORIES)[number];

export type PublicDoc = { key: string; title: string; description: string; category: DocCategory; ext: string; size: string; href: string };

export function sizeLabel(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export const downloadsText = {
  en: { eyebrow: "Downloads", title: "Documents and forms", lead: "Handbooks, assessment outlines, forms and other documents for Deenway families.", download: "Download", homeTitle: "Useful documents", viewAll: "All downloads", menu: "Downloads", menuDesc: "Handbook, outlines and forms", none: "Documents will appear here soon, in shaa Allah.", categories: { admissions: "Admissions", parents: "Parents & policies", academics: "Academics", forms: "Forms", other: "Other documents" } },
  ur: { eyebrow: "ڈاؤن لوڈز", title: "دستاویزات اور فارم", lead: "دین وے کے خاندانوں کے لیے ہینڈ بک، ٹیسٹ کے خاکے، فارم اور دیگر دستاویزات۔", download: "ڈاؤن لوڈ", homeTitle: "مفید دستاویزات", viewAll: "تمام ڈاؤن لوڈز", menu: "ڈاؤن لوڈز", menuDesc: "ہینڈ بک، خاکے اور فارم", none: "دستاویزات ان شاء اللہ جلد یہاں دستیاب ہوں گی۔", categories: { admissions: "داخلے", parents: "والدین اور پالیسیاں", academics: "تعلیم", forms: "فارم", other: "دیگر دستاویزات" } },
  ar: { eyebrow: "التنزيلات", title: "الوثائق والنماذج", lead: "الأدلة ومخططات الاختبارات والنماذج ووثائق أخرى لأسر دين واي.", download: "تنزيل", homeTitle: "وثائق مفيدة", viewAll: "كل التنزيلات", menu: "التنزيلات", menuDesc: "الدليل والمخططات والنماذج", none: "ستتوفر الوثائق هنا قريبًا إن شاء الله.", categories: { admissions: "القبول", parents: "أولياء الأمور والسياسات", academics: "التعليم", forms: "النماذج", other: "وثائق أخرى" } },
} as const;
export type DownloadsText = { eyebrow: string; title: string; lead: string; download: string; homeTitle: string; viewAll: string; menu: string; menuDesc: string; none: string; categories: Record<DocCategory, string> };
