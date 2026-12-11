// The campus, Dream Tahfiz, fees and AKU-EB pages. Shared by the server and the browser.
// Facts here come from the Parents' Handbook 2025–26 and the rest of the website; staff add more in the admin panel.
import type { Locale } from "./i18n";
import type { CampusId } from "./site";

export const CAMPUS_PAGE_IDS = ["fatima", "ansari", "faisalabad"] as const satisfies readonly CampusId[];
export const PAGE_KEYS = ["tahfiz", "fees", "akueb", "campus_fatima", "campus_ansari", "campus_faisalabad"] as const;
export type PageKey = (typeof PAGE_KEYS)[number];
export const isPageKey = (s: string): s is PageKey => (PAGE_KEYS as readonly string[]).includes(s);

/** What staff can change for one page. Empty intro means the built-in opening paragraph. */
export type PageSetting = { on: boolean; intro: string; sections: { title: string; text: string }[] };
export const DEFAULT_PAGE: PageSetting = { on: true, intro: "", sections: [] };
export const MAX_SECTIONS = 4;

/** Where each page lives on the website, without the language. */
export const PAGE_PATH: Record<PageKey, string> = {
  tahfiz: "/tahfiz",
  fees: "/fees",
  akueb: "/academics/aku-eb",
  campus_fatima: "/campuses/fatima",
  campus_ansari: "/campuses/ansari",
  campus_faisalabad: "/campuses/faisalabad",
};
export const PAGE_LABEL: Record<PageKey, string> = {
  tahfiz: "Dream Tahfiz Program",
  fees: "Fees",
  akueb: "AKU-EB",
  campus_fatima: "Fatima Campus",
  campus_ansari: "A.A. Ansari Campus",
  campus_faisalabad: "Faisalabad Campus",
};

type Card = { title: string; text: string };
type QA = { q: string; a: string };

export const landingText: Record<Locale, {
  more: string; faqTitle: string; askTitle: string; askText: string; contact: string; details: string; allCampuses: string; seeFees: string; seeAcademics: string; seeTahfiz: string; seeAkueb: string;
  tahfiz: { eyebrow: string; title: string; lead: string; howTitle: string; how: Card[]; rootTitle: string; rootText: string; note: string; faqs: QA[] };
  fees: { eyebrow: string; title: string; lead: string; confirmTitle: string; confirmText: string };
  akueb: { eyebrow: string; title: string; lead: string; whatTitle: string; whatText: string; whyTitle: string; why: Card[]; pathTitle: string; pathText: string; faqs: QA[] };
  campus: { eyebrow: string; lead: (name: string, area: string) => string; findTitle: string; address: string; phone: string; sameTitle: string; sameText: string; otherTitle: string; area: Record<CampusId, string> };
}> = {
  en: {
    more: "More about this page", faqTitle: "Common questions", askTitle: "Talk to our admissions team", askText: "We are glad to answer your questions and show you around.", contact: "Contact us", details: "Campus details", allCampuses: "All campuses", seeFees: "Fee schedule", seeAcademics: "Academics", seeTahfiz: "Dream Tahfiz Program", seeAkueb: "About AKU-EB",
    tahfiz: {
      eyebrow: "Dream Tahfiz Program", title: "Hifz and schooling, side by side",
      lead: "A dedicated Hifz programme in calm, purpose-built halls, led by qualified teachers, so students can memorise the Qur'an without stepping away from their academic education.",
      howTitle: "How the programme works",
      how: [
        { title: "Qualified teachers", text: "Students memorise the Qur'an under the guidance of qualified Hifz teachers." },
        { title: "Calm, dedicated halls", text: "Hifz takes place in purpose-built halls set apart for the programme." },
        { title: "Schooling continues", text: "Students keep up their academic studies alongside their Hifz, so neither is left behind." },
      ],
      rootTitle: "Part of a Tarbiyah school",
      rootText: "Daily Qur'an recitation, du'a and Tarbiyah reflections are part of every Deenway student's day. The Dream Tahfiz Program builds on that foundation.",
      note: "Places, timings and entry requirements can differ by campus. Please ask the admissions team at your campus.",
      faqs: [
        { q: "Can my child do Hifz and regular schooling together?", a: "Yes. The Dream Tahfiz Program lets students memorise the Qur'an alongside their academic studies. Ask the admissions team about availability at your campus." },
        { q: "How do I apply for the Dream Tahfiz Program?", a: "Choose “Dream Tahfiz Program” in the online application form, or contact the admissions team at your campus." },
      ],
    },
    fees: { eyebrow: "Admissions", title: "Fee schedule", lead: "Admission and monthly tuition fees for each stage of The Deenway School, with the fee policies and optional annual activities.", confirmTitle: "Please confirm before you pay", confirmText: "Fees can change between sessions. Please confirm the current fees with the admissions office of your campus." },
    akueb: {
      eyebrow: "Grades 9–10", title: "AKU-EB at The Deenway School",
      lead: "Our secondary students sit the Secondary School Certificate (SSC) of the Aga Khan University Examination Board: a rigorous, concept-based programme recognised by the Government of Pakistan and IBCC.",
      whatTitle: "What is AKU-EB?",
      whatText: "The Aga Khan University Examination Board (AKU-EB) is a national examination board in Pakistan, set up by the Aga Khan University. Its Secondary School Certificate is the qualification students complete at the end of Grade 10.",
      whyTitle: "Why we chose AKU-EB",
      why: [
        { title: "Concepts over rote learning", text: "AKU-EB syllabi focus on concept-based learning and higher-order thinking skills, moving away from rote memorisation." },
        { title: "Teacher training", text: "The board trains teachers in instructional strategies that promote critical thinking and problem-solving." },
        { title: "Fair e-marking", text: "A state-of-the-art e-marking system gives fair, transparent and reliable assessment of student responses." },
        { title: "Detailed feedback", text: "E-marking produces detailed feedback reports that help the school find areas to improve and act on them." },
        { title: "Recognised qualification", text: "AKU-EB qualifications are recognised by the Government of Pakistan and the Inter Board Committee of Chairmen (IBCC) for equivalence." },
      ],
      pathTitle: "The path to the SSC at Deenway",
      pathText: "From first Qaida lessons to Grade 8, students build the concepts and habits they will need. In Grades 9 and 10 they follow the AKU-EB SSC syllabus, with Tarbiyah woven through every day.",
      faqs: [
        { q: "Which board do secondary students sit?", a: "Grades 9–10 follow the Aga Khan University Examination Board (AKU-EB) SSC programme, recognised by the Government of Pakistan and IBCC." },
        { q: "Is an AKU-EB certificate recognised?", a: "Yes. AKU-EB qualifications are recognised by the Government of Pakistan and by the Inter Board Committee of Chairmen (IBCC) for equivalence purposes." },
      ],
    },
    campus: {
      eyebrow: "Our campuses", lead: (name, area) => `The ${name} of The Deenway School is in ${area}. Find the address, phone numbers and map, and book a visit.`,
      findTitle: "Find us", address: "Address", phone: "Phone", sameTitle: "One school, shared values", sameText: "Each campus shares the same vision, curriculum and Tarbiyah, with its own close-knit community.", otherTitle: "Our other campuses",
      area: { fatima: "Block 5, F.B. Area (Gulberg Town), Karachi", ansari: "Block 11, F.B. Area (Gulberg Town), Karachi", faisalabad: "Madina Town, Faisalabad" },
    },
  },
  ur: {
    more: "مزید تفصیل", faqTitle: "عام سوالات", askTitle: "ہماری داخلہ ٹیم سے بات کریں", askText: "ہمیں آپ کے سوالوں کے جواب دے کر اور آپ کو اسکول دکھا کر خوشی ہوگی۔", contact: "رابطہ کریں", details: "کیمپس کی تفصیل", allCampuses: "تمام کیمپس", seeFees: "فیس کا شیڈول", seeAcademics: "تعلیم", seeTahfiz: "ڈریم تحفیظ پروگرام", seeAkueb: "اے کے یو-ای بی کے بارے میں",
    tahfiz: {
      eyebrow: "ڈریم تحفیظ پروگرام", title: "حفظ اور اسکول، ساتھ ساتھ",
      lead: "پُرسکون اور خاص طور پر بنائے گئے ہالز میں، مستند اساتذہ کی نگرانی میں حفظ کا پروگرام، تاکہ طلبہ اپنی تعلیم چھوڑے بغیر قرآن حفظ کر سکیں۔",
      howTitle: "پروگرام کیسے چلتا ہے",
      how: [
        { title: "مستند اساتذہ", text: "طلبہ مستند اساتذۂ حفظ کی رہنمائی میں قرآن حفظ کرتے ہیں۔" },
        { title: "پُرسکون، الگ ہالز", text: "حفظ پروگرام کے لیے مخصوص ہالز میں ہوتا ہے۔" },
        { title: "تعلیم جاری رہتی ہے", text: "طلبہ حفظ کے ساتھ اپنی تعلیم بھی جاری رکھتے ہیں، تاکہ دونوں میں سے کوئی پیچھے نہ رہے۔" },
      ],
      rootTitle: "تربیت والے اسکول کا حصہ",
      rootText: "روزانہ تلاوتِ قرآن، دعا اور تربیتی گفتگو ہر دین وے طالب علم کے دن کا حصہ ہے۔ ڈریم تحفیظ پروگرام اسی بنیاد پر قائم ہے۔",
      note: "نشستیں، اوقات اور داخلے کی شرائط ہر کیمپس میں مختلف ہو سکتی ہیں۔ براہِ کرم اپنے کیمپس کی داخلہ ٹیم سے پوچھیں۔",
      faqs: [
        { q: "کیا میرا بچہ حفظ اور اسکول ساتھ ساتھ کر سکتا ہے؟", a: "جی ہاں۔ ڈریم تحفیظ پروگرام میں طلبہ اپنی تعلیم کے ساتھ قرآن حفظ کرتے ہیں۔ اپنے کیمپس میں دستیابی کے بارے میں داخلہ ٹیم سے پوچھیں۔" },
        { q: "ڈریم تحفیظ پروگرام کے لیے درخواست کیسے دوں؟", a: "آن لائن درخواست فارم میں ”ڈریم تحفیظ پروگرام“ منتخب کریں، یا اپنے کیمپس کی داخلہ ٹیم سے رابطہ کریں۔" },
      ],
    },
    fees: { eyebrow: "داخلے", title: "فیس کا شیڈول", lead: "دی دین وے اسکول کے ہر مرحلے کی داخلہ اور ماہانہ فیس، فیس کی پالیسیوں اور اختیاری سالانہ سرگرمیوں کے ساتھ۔", confirmTitle: "ادائیگی سے پہلے تصدیق کر لیں", confirmText: "فیس ہر سیشن میں بدل سکتی ہے۔ براہِ کرم اپنے کیمپس کے داخلہ دفتر سے موجودہ فیس کی تصدیق کر لیں۔" },
    akueb: {
      eyebrow: "جماعت ۹ تا ۱۰", title: "دی دین وے اسکول میں اے کے یو-ای بی",
      lead: "ہمارے سیکنڈری طلبہ آغا خان یونیورسٹی ایگزامینیشن بورڈ کا سیکنڈری اسکول سرٹیفکیٹ (ایس ایس سی) دیتے ہیں: تصورات پر مبنی معیاری پروگرام جسے حکومتِ پاکستان اور آئی بی سی سی تسلیم کرتے ہیں۔",
      whatTitle: "اے کے یو-ای بی کیا ہے؟",
      whatText: "آغا خان یونیورسٹی ایگزامینیشن بورڈ (اے کے یو-ای بی) پاکستان کا ایک قومی امتحانی بورڈ ہے جسے آغا خان یونیورسٹی نے قائم کیا۔ اس کا سیکنڈری اسکول سرٹیفکیٹ وہ سند ہے جو طلبہ دسویں جماعت کے اختتام پر مکمل کرتے ہیں۔",
      whyTitle: "ہم نے اے کے یو-ای بی کیوں چُنا",
      why: [
        { title: "رٹّے کے بجائے تصورات", text: "اے کے یو-ای بی کا نصاب تصورات کی سمجھ اور اعلیٰ درجے کی سوچ پر زور دیتا ہے، رٹّے سے ہٹ کر۔" },
        { title: "اساتذہ کی تربیت", text: "بورڈ اساتذہ کو ایسے تدریسی طریقوں کی تربیت دیتا ہے جو تنقیدی سوچ اور مسئلہ حل کرنے کی صلاحیت بڑھاتے ہیں۔" },
        { title: "منصفانہ ای-مارکنگ", text: "جدید ای-مارکنگ نظام طلبہ کے جوابات کی منصفانہ، شفاف اور قابلِ اعتماد جانچ کرتا ہے۔" },
        { title: "تفصیلی فیڈبیک", text: "ای-مارکنگ سے تفصیلی رپورٹس ملتی ہیں جن سے اسکول بہتری کے شعبے پہچان کر ان پر کام کرتا ہے۔" },
        { title: "تسلیم شدہ سند", text: "اے کے یو-ای بی کی اسناد کو حکومتِ پاکستان اور انٹر بورڈ کمیٹی آف چیئرمین (آئی بی سی سی) مساوات کے لیے تسلیم کرتے ہیں۔" },
      ],
      pathTitle: "دین وے میں ایس ایس سی تک کا سفر",
      pathText: "قاعدہ کے پہلے سبق سے آٹھویں جماعت تک طلبہ وہ تصورات اور عادتیں پختہ کرتے ہیں جن کی انہیں ضرورت ہوگی۔ نویں اور دسویں جماعت میں وہ اے کے یو-ای بی ایس ایس سی کا نصاب پڑھتے ہیں، اور تربیت ہر دن کا حصہ رہتی ہے۔",
      faqs: [
        { q: "سیکنڈری طلبہ کس بورڈ کا امتحان دیتے ہیں؟", a: "جماعت ۹ تا ۱۰ آغا خان یونیورسٹی ایگزامینیشن بورڈ (اے کے یو-ای بی) کے ایس ایس سی پروگرام کے مطابق ہیں، جسے حکومتِ پاکستان اور آئی بی سی سی تسلیم کرتے ہیں۔" },
        { q: "کیا اے کے یو-ای بی کی سند تسلیم شدہ ہے؟", a: "جی ہاں۔ اے کے یو-ای بی کی اسناد کو حکومتِ پاکستان اور انٹر بورڈ کمیٹی آف چیئرمین (آئی بی سی سی) مساوات کے لیے تسلیم کرتے ہیں۔" },
      ],
    },
    campus: {
      eyebrow: "ہمارے کیمپس", lead: (name, area) => `دی دین وے اسکول کا ${name}، ${area} میں واقع ہے۔ پتا، فون نمبر اور نقشہ دیکھیں اور دورہ بک کریں۔`,
      findTitle: "ہم تک پہنچیں", address: "پتا", phone: "فون", sameTitle: "ایک اسکول، مشترکہ اقدار", sameText: "ہر کیمپس کا وژن، نصاب اور تربیت ایک ہی ہے، اور ہر ایک کی اپنی قریبی برادری ہے۔", otherTitle: "ہمارے دوسرے کیمپس",
      area: { fatima: "بلاک 5، ایف بی ایریا (گلبرگ ٹاؤن)، کراچی", ansari: "بلاک 11، ایف بی ایریا (گلبرگ ٹاؤن)، کراچی", faisalabad: "مدینہ ٹاؤن، فیصل آباد" },
    },
  },
  ar: {
    more: "المزيد عن هذه الصفحة", faqTitle: "أسئلة شائعة", askTitle: "تحدّث إلى فريق القبول", askText: "يسعدنا أن نجيب عن أسئلتكم وأن نعرّفكم بالمدرسة.", contact: "اتصل بنا", details: "تفاصيل الفرع", allCampuses: "جميع الفروع", seeFees: "جدول الرسوم", seeAcademics: "البرامج الأكاديمية", seeTahfiz: "برنامج دريم للتحفيظ", seeAkueb: "عن AKU-EB",
    tahfiz: {
      eyebrow: "برنامج دريم للتحفيظ", title: "الحفظ والدراسة جنبًا إلى جنب",
      lead: "برنامج مخصص لحفظ القرآن في قاعات هادئة مجهزة لهذا الغرض، بإشراف معلمين مؤهلين، ليحفظ الطلاب القرآن دون الانقطاع عن دراستهم.",
      howTitle: "كيف يسير البرنامج",
      how: [
        { title: "معلمون مؤهلون", text: "يحفظ الطلاب القرآن بإشراف معلمي تحفيظ مؤهلين." },
        { title: "قاعات هادئة مخصصة", text: "يُقام الحفظ في قاعات مخصصة للبرنامج." },
        { title: "الدراسة مستمرة", text: "يواصل الطلاب دراستهم الأكاديمية مع الحفظ، فلا يتأخر أحدهما عن الآخر." },
      ],
      rootTitle: "جزء من مدرسة تُعنى بالتربية",
      rootText: "تلاوة القرآن والدعاء ووقفات التربية اليومية جزء من يوم كل طالب في دين واي، وعلى هذا الأساس يقوم برنامج دريم للتحفيظ.",
      note: "قد تختلف المقاعد والمواعيد وشروط الالتحاق من فرع إلى آخر. يُرجى سؤال فريق القبول في فرعكم.",
      faqs: [
        { q: "هل يستطيع طفلي الجمع بين الحفظ والدراسة النظامية؟", a: "نعم. يتيح برنامج دريم للتحفيظ للطلاب حفظ القرآن مع دراستهم الأكاديمية. اسألوا فريق القبول عن توفر البرنامج في فرعكم." },
        { q: "كيف أقدّم على برنامج دريم للتحفيظ؟", a: "اختر «برنامج دريم للتحفيظ» في نموذج التقديم الإلكتروني، أو تواصل مع فريق القبول في فرعك." },
      ],
    },
    fees: { eyebrow: "القبول", title: "جدول الرسوم", lead: "رسوم القبول والرسوم الدراسية الشهرية لكل مرحلة في مدرسة دين واي، مع سياسات الرسوم والأنشطة السنوية الاختيارية.", confirmTitle: "يُرجى التأكد قبل الدفع", confirmText: "قد تتغير الرسوم من عام دراسي إلى آخر. يُرجى التأكد من الرسوم الحالية من مكتب القبول في فرعكم." },
    akueb: {
      eyebrow: "الصفوف ٩–١٠", title: "AKU-EB في مدرسة دين واي",
      lead: "يتقدّم طلابنا في المرحلة الثانوية لشهادة الثانوية (SSC) من مجلس امتحانات جامعة الآغا خان: برنامج متين قائم على المفاهيم ومعترف به من حكومة باكستان ومن IBCC.",
      whatTitle: "ما هو AKU-EB؟",
      whatText: "مجلس امتحانات جامعة الآغا خان (AKU-EB) مجلس امتحانات وطني في باكستان أنشأته جامعة الآغا خان. وشهادته الثانوية هي المؤهل الذي يكمله الطلاب في نهاية الصف العاشر.",
      whyTitle: "لماذا اخترنا AKU-EB",
      why: [
        { title: "المفاهيم لا الحفظ الآلي", text: "تركّز مناهج AKU-EB على التعلم القائم على المفاهيم ومهارات التفكير العليا، بعيدًا عن الحفظ الآلي." },
        { title: "تدريب المعلمين", text: "يدرّب المجلس المعلمين على أساليب تدريس تنمّي التفكير النقدي وحل المشكلات." },
        { title: "تصحيح إلكتروني عادل", text: "نظام تصحيح إلكتروني حديث يضمن تقييمًا عادلًا وشفافًا وموثوقًا لإجابات الطلاب." },
        { title: "تقارير مفصلة", text: "يُصدر التصحيح الإلكتروني تقارير مفصلة تساعد المدرسة على تحديد مواطن التحسين والعمل عليها." },
        { title: "مؤهل معترف به", text: "مؤهلات AKU-EB معترف بها من حكومة باكستان ومن لجنة رؤساء المجالس (IBCC) لأغراض المعادلة." },
      ],
      pathTitle: "الطريق إلى الشهادة الثانوية في دين واي",
      pathText: "من دروس القاعدة الأولى حتى الصف الثامن يبني الطلاب المفاهيم والعادات التي سيحتاجون إليها. وفي الصفين التاسع والعاشر يدرسون منهج AKU-EB للشهادة الثانوية، والتربية حاضرة في كل يوم.",
      faqs: [
        { q: "أي مجلس امتحانات يتقدّم له طلاب الثانوية؟", a: "يتبع الصفان ٩ و١٠ برنامج الشهادة الثانوية لمجلس امتحانات جامعة الآغا خان (AKU-EB)، المعترف به من حكومة باكستان ومن IBCC." },
        { q: "هل شهادة AKU-EB معترف بها؟", a: "نعم. مؤهلات AKU-EB معترف بها من حكومة باكستان ومن لجنة رؤساء المجالس (IBCC) لأغراض المعادلة." },
      ],
    },
    campus: {
      eyebrow: "فروعنا", lead: (name, area) => `يقع ${name} لمدرسة دين واي في ${area}. اطّلع على العنوان وأرقام الهاتف والخريطة واحجز زيارة.`,
      findTitle: "موقعنا", address: "العنوان", phone: "الهاتف", sameTitle: "مدرسة واحدة وقيم مشتركة", sameText: "تتشارك جميع الفروع الرؤية والمنهج والتربية نفسها، ولكل فرع مجتمعه المتقارب.", otherTitle: "فروعنا الأخرى",
      area: { fatima: "بلوك 5، إف بي إيريا (غلبرغ تاون)، كراتشي", ansari: "بلوك 11، إف بي إيريا (غلبرغ تاون)، كراتشي", faisalabad: "مدينة تاون، فيصل آباد" },
    },
  },
};
