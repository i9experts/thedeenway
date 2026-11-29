export const LIFE_CATS = ["faith", "learning", "sports", "clubs", "events", "service"] as const;
export type LifeCat = (typeof LIFE_CATS)[number];

/** `photo` is "site:<name>" (a photo that ships with the website), "/media/<file>" (uploaded) or "". */
export type PublicLife = { key: string; title: string; text: string; category: LifeCat; photo: string };

// Categories for the four activities that ship with the website (home.life, in order).
export const BUILTIN_LIFE_CATS: LifeCat[] = ["faith", "learning", "learning", "sports"];
export const builtinLife = (items: { title: string; text: string; image: string }[]): PublicLife[] =>
  items.map((b, i) => ({ key: `b${i}`, title: b.title, text: b.text, category: BUILTIN_LIFE_CATS[i] ?? "clubs", photo: `site:${b.image}` }));

export function lifeImg(photo: string): { src: string; srcSet?: string } | null {
  if (photo.startsWith("site:")) {
    const n = photo.slice(5);
    return { src: `/images/${n}-1600.webp`, srcSet: `/images/${n}-800.webp 800w, /images/${n}-1600.webp 1600w` };
  }
  return photo ? { src: photo } : null;
}

export const lifeText = {
  en: {
    eyebrow: "Student life", title: "Student life at Deenway", lead: "Faith, friendship, curiosity and play. A Deenway day reaches far beyond the classroom.",
    explore: "Explore student life", moreTitle: "See it for yourself", gallery: "Photo gallery", reels: "Reel gallery", achievements: "Achievements", calendar: "Academic calendar", menu: "Student life", menuDesc: "Activities beyond the classroom",
    categories: { faith: "Faith & Tarbiyah", learning: "Learning beyond the classroom", sports: "Sports & fitness", clubs: "Clubs & co-curricular", events: "Events & trips", service: "Service & community" },
  },
  ur: {
    eyebrow: "طلبہ کی زندگی", title: "دین وے میں طلبہ کی زندگی", lead: "ایمان، دوستی، تجسس اور کھیل۔ دین وے کا دن کلاس روم سے کہیں آگے تک پھیلا ہوتا ہے۔",
    explore: "طلبہ کی زندگی دیکھیں", moreTitle: "خود دیکھیں", gallery: "تصویری گیلری", reels: "ریل گیلری", achievements: "کامیابیاں", calendar: "تعلیمی کیلنڈر", menu: "طلبہ کی زندگی", menuDesc: "کلاس روم سے باہر کی سرگرمیاں",
    categories: { faith: "ایمان اور تربیت", learning: "کلاس روم سے آگے سیکھنا", sports: "کھیل اور صحت", clubs: "کلب اور ہم نصابی سرگرمیاں", events: "تقریبات اور دورے", service: "خدمت اور معاشرہ" },
  },
  ar: {
    eyebrow: "الحياة الطلابية", title: "الحياة الطلابية في دين واي", lead: "إيمان وصداقة وفضول ولعب. يوم دين واي يمتد إلى ما هو أبعد من الصف.",
    explore: "استكشف الحياة الطلابية", moreTitle: "شاهد بنفسك", gallery: "معرض الصور", reels: "معرض المقاطع", achievements: "الإنجازات", calendar: "التقويم الدراسي", menu: "الحياة الطلابية", menuDesc: "أنشطة خارج الصف",
    categories: { faith: "الإيمان والتربية", learning: "التعلّم خارج الصف", sports: "الرياضة واللياقة", clubs: "الأندية والأنشطة", events: "الفعاليات والرحلات", service: "الخدمة والمجتمع" },
  },
};
export type LifeText = (typeof lifeText)["en"];
