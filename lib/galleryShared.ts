import { SITE_PHOTOS } from "./newsShared";

export type GalleryItem = { id: number; src: string; thumb: string; album: string; caption: string; w: number; h: number };

// Shown while the school has not added any photos of its own.
export const BUILTIN_GALLERY: GalleryItem[] = SITE_PHOTOS.map((name, i) => ({ id: -1 - i, src: `/images/${name}-1600.webp`, thumb: `/images/${name}-800.webp`, album: "", caption: "", w: 4, h: 3 }));

export const galleryText = {
  en: { eyebrow: "Photo gallery", title: "Life at Deenway in pictures", lead: "Moments from our classrooms, assemblies, celebrations and campuses.", all: "All photos", viewAll: "Open the gallery", homeTitle: "A glimpse of Deenway", menu: "Photo gallery", menuDesc: "Moments from our campuses", close: "Close", prev: "Previous photo", next: "Next photo", open: "Open photo", of: "of" },
  ur: { eyebrow: "تصویری گیلری", title: "تصویروں میں دین وے کی زندگی", lead: "ہمارے کلاس رومز، اسمبلیوں، تقریبات اور کیمپسز کے لمحات۔", all: "تمام تصاویر", viewAll: "گیلری کھولیں", homeTitle: "دین وے کی ایک جھلک", menu: "تصویری گیلری", menuDesc: "ہمارے کیمپسز کے لمحات", close: "بند کریں", prev: "پچھلی تصویر", next: "اگلی تصویر", open: "تصویر کھولیں", of: "میں سے" },
  ar: { eyebrow: "معرض الصور", title: "الحياة في دين واي بالصور", lead: "لحظات من فصولنا وطوابيرنا واحتفالاتنا وفروعنا.", all: "كل الصور", viewAll: "افتح المعرض", homeTitle: "لمحة من دين واي", menu: "معرض الصور", menuDesc: "لحظات من فروعنا", close: "إغلاق", prev: "الصورة السابقة", next: "الصورة التالية", open: "افتح الصورة", of: "من" },
} as const;
export type GalleryText = { [K in keyof (typeof galleryText)["en"]]: string };
