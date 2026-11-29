export const FAQ_CATS = ["admissions", "academics", "fees", "parents", "general"] as const;
export type FaqCat = (typeof FAQ_CATS)[number];
export type PublicFaq = { key: string; q: string; a: string; category: FaqCat };

export const faqText = {
  en: { eyebrow: "FAQ", title: "Frequently asked questions", lead: "Answers to the questions families ask us most.", search: "Search questions", noMatch: "No questions match your search.", homeTitle: "Questions families ask", viewAll: "All questions", still: "Still have a question?", contact: "Contact us", menu: "FAQs", menuDesc: "Answers to common questions", categories: { admissions: "Admissions", academics: "Academics", fees: "Fees", parents: "School life & parents", general: "General" } },
  ur: { eyebrow: "سوالات", title: "اکثر پوچھے جانے والے سوالات", lead: "ان سوالات کے جوابات جو خاندان ہم سے سب سے زیادہ پوچھتے ہیں۔", search: "سوال تلاش کریں", noMatch: "آپ کی تلاش سے کوئی سوال نہیں ملا۔", homeTitle: "خاندانوں کے عام سوالات", viewAll: "تمام سوالات", still: "اب بھی کوئی سوال ہے؟", contact: "ہم سے رابطہ کریں", menu: "سوالات و جوابات", menuDesc: "عام سوالات کے جوابات", categories: { admissions: "داخلے", academics: "تعلیم", fees: "فیس", parents: "اسکول کی زندگی اور والدین", general: "عمومی" } },
  ar: { eyebrow: "الأسئلة الشائعة", title: "الأسئلة الشائعة", lead: "إجابات عن أكثر الأسئلة التي تطرحها الأسر علينا.", search: "ابحث في الأسئلة", noMatch: "لا توجد أسئلة تطابق بحثك.", homeTitle: "أسئلة تطرحها الأسر", viewAll: "كل الأسئلة", still: "ما زال لديك سؤال؟", contact: "تواصل معنا", menu: "الأسئلة الشائعة", menuDesc: "إجابات عن الأسئلة المتكررة", categories: { admissions: "القبول", academics: "التعليم", fees: "الرسوم", parents: "الحياة المدرسية وأولياء الأمور", general: "عام" } },
};
export type FaqText = (typeof faqText)["en"];
