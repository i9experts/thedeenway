// Parent guides. Shared by the server and the browser.
import type { Locale } from "./i18n";

export type Guide = { id: number; slug: string; title: string; summary: string; body: string; image: string; date: string; published: boolean; created_at: Date };
export type PublicGuide = Pick<Guide, "slug" | "title" | "summary" | "body" | "image" | "date">;

/** "How to choose a school?" → "how-to-choose-a-school" */
export function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}
export const validSlug = (s: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s.length <= 80;

/** A guide's text as blocks: "## " starts a heading, "- " a list item, a blank line a new paragraph. */
export type Block = { kind: "h"; text: string } | { kind: "p"; text: string } | { kind: "ul"; items: string[] };
export function parseBody(body: string): Block[] {
  const out: Block[] = [];
  let para: string[] = [], list: string[] = [];
  const flush = () => {
    if (para.length) out.push({ kind: "p", text: para.join(" ") });
    if (list.length) out.push({ kind: "ul", items: list });
    para = []; list = [];
  };
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) flush();
    else if (line.startsWith("## ")) { flush(); out.push({ kind: "h", text: line.slice(3).trim() }); }
    else if (/^[-•*]\s+/.test(line)) { if (para.length) flush(); list.push(line.replace(/^[-•*]\s+/, "")); }
    else { if (list.length) flush(); para.push(line); }
  }
  flush();
  return out;
}

export const guidesText: Record<Locale, { eyebrow: string; title: string; lead: string; read: string; back: string; more: string; empty: string; menu: string; menuDesc: string; askTitle: string; askText: string }> = {
  en: { eyebrow: "For parents", title: "Parent guides", lead: "Practical guides for families, from choosing a school to supporting learning at home.", read: "Read the guide", back: "All guides", more: "More guides", empty: "Our first guides are on their way. Please check back soon.", menu: "Parent guides", menuDesc: "Advice for families", askTitle: "Thinking about The Deenway School?", askText: "Visit a campus, meet the team and ask us anything." },
  ur: { eyebrow: "والدین کے لیے", title: "والدین کے لیے رہنمائی", lead: "خاندانوں کے لیے عملی رہنمائی: اسکول کے انتخاب سے لے کر گھر پر پڑھائی میں مدد تک۔", read: "مکمل پڑھیں", back: "تمام رہنما مضامین", more: "مزید رہنما مضامین", empty: "ہمارے پہلے رہنما مضامین جلد آ رہے ہیں۔ براہِ کرم دوبارہ دیکھیں۔", menu: "والدین کے لیے رہنمائی", menuDesc: "خاندانوں کے لیے مشورے", askTitle: "دی دین وے اسکول کے بارے میں سوچ رہے ہیں؟", askText: "کیمپس آئیں، ٹیم سے ملیں اور جو چاہیں پوچھیں۔" },
  ar: { eyebrow: "لأولياء الأمور", title: "أدلة أولياء الأمور", lead: "أدلة عملية للأسر، من اختيار المدرسة إلى دعم التعلم في البيت.", read: "اقرأ الدليل", back: "جميع الأدلة", more: "أدلة أخرى", empty: "أدلتنا الأولى في الطريق. يُرجى العودة قريبًا.", menu: "أدلة أولياء الأمور", menuDesc: "نصائح للأسر", askTitle: "تفكرون في مدرسة دين واي؟", askText: "زوروا أحد الفروع والتقوا بالفريق واسألونا ما شئتم." },
};
