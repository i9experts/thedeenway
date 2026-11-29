export const ALUM_STATUSES = ["pending", "published", "hidden"] as const;
export type AlumStatus = (typeof ALUM_STATUSES)[number];
export const alumStatusLabel: Record<AlumStatus, string> = { pending: "Waiting for review", published: "On the website", hidden: "Hidden" };
export const ALUM_MIN_YEAR = 1990;

/** What visitors may see. Phone and email never leave the server. */
export type PublicAlum = { id: number; name: string; year: number | null; campus: string | null; now: string; story: string; photo: string };

export const alumniText = {
  en: {
    eyebrow: "Alumni", title: "Deenway alumni", lead: "Once a Deenway student, always part of the Deenway family. Stay connected with your school and with each other.",
    storiesTitle: "Our alumni", classOf: "Class of {y}", emptyTitle: "Alumni stories are on their way", emptyText: "We are gathering news from our former students. If you studied at Deenway, we would love to hear where life has taken you.",
    joinTitle: "Join the alumni network", joinLead: "Studied at The Deenway School? Tell us where you are now. We will keep you in touch with reunions, events and ways to give back.",
    name: "Your full name", year: "Year you left Deenway", campus: "Campus", anyCampus: "Select a campus", now: "What are you doing now?", nowHint: "e.g. Studying medicine at Dow University", story: "A memory of Deenway, or a message for today's students",
    phone: "Mobile number", email: "Email", optional: "optional", consent: "The school may show my name, year, campus and story on the website. My phone number and email stay private.",
    submit: "Join the network", sending: "Sending…", okTitle: "Welcome back to the family", okText: "Thank you. The school office has received your details and will be in touch.", again: "Register another person",
    errRequired: "Please fill this in.", errPhone: "Please enter a valid mobile number.", errEmail: "Please enter a valid email address.", errYear: "Please enter a valid year.", errMany: "Too many attempts. Please try again later.", errServer: "Something went wrong. Please try again, or contact your campus.",
    privacy: "We use your details only to stay in touch about alumni news and events.",
    homeTitle: "Where Deenway students go next", homeLead: "Former students carrying their values into the world.", viewAll: "Meet our alumni", join: "Join the network", menu: "Alumni", menuDesc: "Our former students",
  },
  ur: {
    eyebrow: "سابق طلبہ", title: "دین وے کے سابق طلبہ", lead: "جو ایک بار دین وے کا طالب علم رہا، وہ ہمیشہ دین وے خاندان کا حصہ ہے۔ اپنے اسکول اور ایک دوسرے سے جڑے رہیں۔",
    storiesTitle: "ہمارے سابق طلبہ", classOf: "بیچ {y}", emptyTitle: "سابق طلبہ کی کہانیاں جلد آ رہی ہیں", emptyText: "ہم اپنے سابق طلبہ کی خبریں جمع کر رہے ہیں۔ اگر آپ نے دین وے میں تعلیم حاصل کی ہے تو ہمیں بتائیں کہ آپ آج کہاں ہیں۔",
    joinTitle: "سابق طلبہ کے نیٹ ورک میں شامل ہوں", joinLead: "کیا آپ نے دی دین وے اسکول میں تعلیم حاصل کی؟ ہمیں بتائیں کہ آپ اب کہاں ہیں۔ ہم آپ کو تقریبات اور اسکول کی خدمت کے مواقع سے باخبر رکھیں گے۔",
    name: "آپ کا پورا نام", year: "دین وے چھوڑنے کا سال", campus: "کیمپس", anyCampus: "کیمپس منتخب کریں", now: "آپ اب کیا کر رہے ہیں؟", nowHint: "مثلاً: ڈاؤ یونیورسٹی میں میڈیکل کی تعلیم", story: "دین وے کی کوئی یاد، یا آج کے طلبہ کے لیے پیغام",
    phone: "موبائل نمبر", email: "ای میل", optional: "اختیاری", consent: "اسکول میرا نام، سال، کیمپس اور کہانی ویب سائٹ پر دکھا سکتا ہے۔ میرا فون نمبر اور ای میل نجی رہیں گے۔",
    submit: "نیٹ ورک میں شامل ہوں", sending: "بھیجا جا رہا ہے…", okTitle: "خاندان میں دوبارہ خوش آمدید", okText: "شکریہ۔ اسکول آفس کو آپ کی تفصیلات مل گئی ہیں اور وہ آپ سے رابطہ کرے گا۔", again: "ایک اور فرد کا اندراج کریں",
    errRequired: "براہِ کرم یہ خانہ پُر کریں۔", errPhone: "براہِ کرم درست موبائل نمبر درج کریں۔", errEmail: "براہِ کرم درست ای میل درج کریں۔", errYear: "براہِ کرم درست سال درج کریں۔", errMany: "بہت زیادہ کوششیں۔ براہِ کرم بعد میں دوبارہ کوشش کریں۔", errServer: "کچھ غلط ہو گیا۔ براہِ کرم دوبارہ کوشش کریں یا اپنے کیمپس سے رابطہ کریں۔",
    privacy: "ہم آپ کی معلومات صرف سابق طلبہ کی خبروں اور تقریبات کے لیے رابطے میں استعمال کرتے ہیں۔",
    homeTitle: "دین وے کے طلبہ آگے کہاں جاتے ہیں", homeLead: "سابق طلبہ جو اپنی اقدار دنیا میں لے کر جا رہے ہیں۔", viewAll: "ہمارے سابق طلبہ سے ملیں", join: "نیٹ ورک میں شامل ہوں", menu: "سابق طلبہ", menuDesc: "ہمارے سابق طلبہ",
  },
  ar: {
    eyebrow: "الخريجون", title: "خريجو دين واي", lead: "من درس في دين واي يبقى دائمًا فردًا من أسرتها. ابقَ على تواصل مع مدرستك ومع زملائك.",
    storiesTitle: "خريجونا", classOf: "دفعة {y}", emptyTitle: "قصص الخريجين قادمة قريبًا", emptyText: "نجمع أخبار طلابنا السابقين. إن كنت قد درست في دين واي فيسعدنا أن نعرف أين وصلت بك الحياة.",
    joinTitle: "انضم إلى شبكة الخريجين", joinLead: "هل درست في مدرسة دين واي؟ أخبرنا أين أنت الآن، وسنبقيك على اطلاع باللقاءات والفعاليات وفرص خدمة المدرسة.",
    name: "الاسم الكامل", year: "سنة مغادرة دين واي", campus: "الفرع", anyCampus: "اختر الفرع", now: "ماذا تفعل الآن؟", nowHint: "مثال: أدرس الطب في جامعة داو", story: "ذكرى من دين واي، أو رسالة لطلاب اليوم",
    phone: "رقم الجوال", email: "البريد الإلكتروني", optional: "اختياري", consent: "يجوز للمدرسة عرض اسمي وسنتي وفرعي وقصتي على الموقع. يبقى رقم هاتفي وبريدي الإلكتروني خاصَّين.",
    submit: "انضم إلى الشبكة", sending: "جارٍ الإرسال…", okTitle: "مرحبًا بعودتك إلى الأسرة", okText: "شكرًا لك. استلم مكتب المدرسة بياناتك وسيتواصل معك.", again: "تسجيل شخص آخر",
    errRequired: "يرجى تعبئة هذا الحقل.", errPhone: "يرجى إدخال رقم جوال صحيح.", errEmail: "يرجى إدخال بريد إلكتروني صحيح.", errYear: "يرجى إدخال سنة صحيحة.", errMany: "محاولات كثيرة. يرجى المحاولة لاحقًا.", errServer: "حدث خطأ. يرجى المحاولة مرة أخرى أو التواصل مع فرعك.",
    privacy: "نستخدم بياناتك فقط للتواصل معك بشأن أخبار الخريجين وفعالياتهم.",
    homeTitle: "إلى أين يمضي طلاب دين واي", homeLead: "طلاب سابقون يحملون قيمهم إلى العالم.", viewAll: "تعرّف على خريجينا", join: "انضم إلى الشبكة", menu: "الخريجون", menuDesc: "طلابنا السابقون",
  },
};
export type AlumniText = (typeof alumniText)["en"];
