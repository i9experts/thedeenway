import type { Locale } from "@/lib/i18n";

// Search titles (shown whole, about 50–60 characters) and descriptions (about 150–160) for the public pages.
// A page not listed here keeps the title and description it sets itself.
type Entry = { title: string; description: string };
const S = "The Deenway School";

export const seo: Record<string, Record<Locale, Entry>> = {
  "": {
    en: { title: `${S} | Islamic School in Karachi & Faisalabad`, description: "Islamic school in Karachi and Faisalabad, from Pre-primary to AKU-EB SSC, with Tarbiyah and the Dream Tahfiz Program. Book a visit or apply online." },
    ur: { title: "دی دین وے اسکول | کراچی اور فیصل آباد میں اسلامی اسکول", description: "کراچی اور فیصل آباد میں اسلامی اسکول: پری پرائمری سے اے کے یو-ای بی ایس ایس سی تک، تربیت اور ڈریم تحفیظ پروگرام کے ساتھ۔ دورہ بک کریں یا آن لائن درخواست دیں۔" },
    ar: { title: "مدرسة دين واي | مدرسة إسلامية في كراتشي وفيصل آباد", description: "مدرسة إسلامية في كراتشي وفيصل آباد من المرحلة التمهيدية حتى شهادة AKU-EB الثانوية، مع التربية وبرنامج تحفيظ القرآن. احجز زيارة أو قدّم طلبك عبر الإنترنت." },
  },
  "/about": {
    en: { title: `About Us | ${S}, Karachi & Faisalabad`, description: "Our vision, values and story: an Islamic school in Karachi and Faisalabad that pairs strong academics with Tarbiyah and character." },
    ur: { title: "ہمارے بارے میں | دی دین وے اسکول، کراچی اور فیصل آباد", description: "ہمارا وژن، اقدار اور کہانی: کراچی اور فیصل آباد کا اسلامی اسکول جو معیاری تعلیم کو تربیت اور کردار سازی کے ساتھ جوڑتا ہے۔" },
    ar: { title: "من نحن | مدرسة دين واي، كراتشي وفيصل آباد", description: "رؤيتنا وقيمنا وقصتنا: مدرسة إسلامية في كراتشي وفيصل آباد تجمع بين التميز الأكاديمي والتربية وبناء الشخصية." },
  },
  "/about/leadership": {
    en: { title: `Leadership Team | ${S}`, description: "Meet the principals and leaders who guide The Deenway School's campuses in Karachi and Faisalabad." },
    ur: { title: "قیادت | دی دین وے اسکول", description: "دی دین وے اسکول کے کراچی اور فیصل آباد کیمپسز کی رہنمائی کرنے والی قیادت سے ملیے۔" },
    ar: { title: "فريق القيادة | مدرسة دين واي", description: "تعرّف على القيادات التي تدير فروع مدرسة دين واي في كراتشي وفيصل آباد." },
  },
  "/about/faculty": {
    en: { title: `Our Teachers & Faculty | ${S}`, description: "Meet the teachers of The Deenway School: caring educators across our Karachi and Faisalabad campuses." },
    ur: { title: "ہمارے اساتذہ | دی دین وے اسکول", description: "دی دین وے اسکول کے اساتذہ سے ملیے: کراچی اور فیصل آباد کیمپسز کے مخلص معلمین۔" },
    ar: { title: "المعلمون وهيئة التدريس | مدرسة دين واي", description: "تعرّف على معلمي مدرسة دين واي في فروع كراتشي وفيصل آباد." },
  },
  "/careers": {
    en: { title: `Teaching Jobs in Karachi & Faisalabad | ${S}`, description: "Current teaching and staff vacancies at The Deenway School in Karachi and Faisalabad. See open positions and apply online." },
    ur: { title: "کراچی اور فیصل آباد میں تدریسی ملازمتیں | دی دین وے اسکول", description: "دی دین وے اسکول، کراچی اور فیصل آباد میں اساتذہ اور عملے کی موجودہ آسامیاں۔ آسامیاں دیکھیں اور آن لائن درخواست دیں۔" },
    ar: { title: "وظائف تعليمية في كراتشي وفيصل آباد | مدرسة دين واي", description: "الوظائف التعليمية والإدارية المتاحة حاليًا في مدرسة دين واي في كراتشي وفيصل آباد. اطّلع على الشواغر وقدّم طلبك عبر الإنترنت." },
  },
  "/alumni": {
    en: { title: `Alumni Network | ${S}`, description: "The Deenway School alumni: stories from former students, and how to join the alumni network." },
    ur: { title: "سابق طلبہ | دی دین وے اسکول", description: "دی دین وے اسکول کے سابق طلبہ کی کہانیاں، اور المنائی نیٹ ورک میں شامل ہونے کا طریقہ۔" },
    ar: { title: "شبكة الخريجين | مدرسة دين واي", description: "خريجو مدرسة دين واي: قصص طلابنا السابقين وطريقة الانضمام إلى شبكة الخريجين." },
  },
  "/achievements": {
    en: { title: `Student Achievements & Results | ${S}`, description: "Results, awards and milestones from the students and campuses of The Deenway School in Karachi and Faisalabad." },
    ur: { title: "طلبہ کی کامیابیاں اور نتائج | دی دین وے اسکول", description: "دی دین وے اسکول کے طلبہ اور کیمپسز کے نتائج، اعزازات اور سنگِ میل۔" },
    ar: { title: "إنجازات الطلاب ونتائجهم | مدرسة دين واي", description: "نتائج وجوائز وإنجازات طلاب وفروع مدرسة دين واي في كراتشي وفيصل آباد." },
  },
  "/student-life": {
    en: { title: `Student Life: Faith, Sports & Clubs | ${S}`, description: "Faith, sports, clubs, events and service: student life beyond the classroom at The Deenway School." },
    ur: { title: "طلبہ کی زندگی: ایمان، کھیل اور کلب | دی دین وے اسکول", description: "ایمان، کھیل، کلب، تقریبات اور خدمت: دی دین وے اسکول میں کلاس روم سے باہر طلبہ کی زندگی۔" },
    ar: { title: "الحياة الطلابية: الإيمان والرياضة والأندية | مدرسة دين واي", description: "الإيمان والرياضة والأندية والفعاليات والخدمة: الحياة الطلابية خارج الصف في مدرسة دين واي." },
  },
  "/facilities": {
    en: { title: `Campus Facilities: Labs, Library & ICT | ${S}`, description: "Classrooms, science labs, libraries, ICT and other facilities at the campuses of The Deenway School." },
    ur: { title: "کیمپس کی سہولیات: لیب، لائبریری اور آئی سی ٹی | دی دین وے اسکول", description: "دی دین وے اسکول کے کیمپسز میں کلاس رومز، سائنس لیب، لائبریری، آئی سی ٹی اور دیگر سہولیات۔" },
    ar: { title: "مرافق المدرسة: المختبرات والمكتبة والحاسوب | مدرسة دين واي", description: "الفصول والمختبرات العلمية والمكتبات وتقنية المعلومات وغيرها من المرافق في فروع مدرسة دين واي." },
  },
  "/visit": {
    en: { title: `Book a Campus Visit | ${S}, Karachi & Faisalabad`, description: "Book a visit to The Deenway School in Karachi or Faisalabad. Tour the campus, meet the team and ask about admissions." },
    ur: { title: "کیمپس کا دورہ بک کریں | دی دین وے اسکول", description: "کراچی یا فیصل آباد میں دی دین وے اسکول کا دورہ بک کریں۔ کیمپس دیکھیں، ٹیم سے ملیں اور داخلوں کے بارے میں پوچھیں۔" },
    ar: { title: "احجز زيارة للمدرسة | مدرسة دين واي", description: "احجز زيارة لمدرسة دين واي في كراتشي أو فيصل آباد. تجوّل في المدرسة والتقِ بالفريق واسأل عن القبول." },
  },
  "/academics": {
    en: { title: `Academics: Pre-Primary to AKU-EB SSC | ${S}`, description: "From first Qaida lessons to the AKU-EB Secondary School Certificate: the curriculum, Tarbiyah and Dream Tahfiz Program at The Deenway School." },
    ur: { title: "تعلیم: پری پرائمری سے اے کے یو-ای بی ایس ایس سی تک | دی دین وے اسکول", description: "قاعدہ کے پہلے سبق سے اے کے یو-ای بی سیکنڈری اسکول سرٹیفکیٹ تک: دی دین وے اسکول کا نصاب، تربیت اور ڈریم تحفیظ پروگرام۔" },
    ar: { title: "البرامج الأكاديمية: من التمهيدي إلى AKU-EB | مدرسة دين واي", description: "من دروس القاعدة الأولى إلى شهادة AKU-EB الثانوية: المنهج والتربية وبرنامج تحفيظ القرآن في مدرسة دين واي." },
  },
  "/academic-calendar": {
    en: { title: `Academic Calendar & Term Dates | ${S}`, description: "Term dates, holidays, assessments, parent meetings and events at The Deenway School." },
    ur: { title: "تعلیمی کیلنڈر اور ٹرم کی تاریخیں | دی دین وے اسکول", description: "دی دین وے اسکول میں ٹرم کی تاریخیں، تعطیلات، جائزے، والدین سے ملاقاتیں اور تقریبات۔" },
    ar: { title: "التقويم الدراسي ومواعيد الفصول | مدرسة دين واي", description: "مواعيد الفصول والعطل والاختبارات ولقاءات أولياء الأمور والفعاليات في مدرسة دين واي." },
  },
  "/admissions": {
    en: { title: `Admissions | Islamic School in Karachi & Faisalabad`, description: "How to apply to The Deenway School: the admission steps for our campuses in Karachi and Faisalabad. Apply online or book a visit." },
    ur: { title: "داخلے | کراچی اور فیصل آباد میں اسلامی اسکول", description: "دی دین وے اسکول میں داخلے کا طریقہ: کراچی اور فیصل آباد کیمپسز کے لیے داخلے کے مراحل۔ آن لائن درخواست دیں یا دورہ بک کریں۔" },
    ar: { title: "القبول | مدرسة إسلامية في كراتشي وفيصل آباد", description: "طريقة التقديم إلى مدرسة دين واي: خطوات القبول في فروعنا بكراتشي وفيصل آباد. قدّم طلبك عبر الإنترنت أو احجز زيارة." },
  },
  "/admissions/apply": {
    en: { title: `Apply Online for Admission | ${S}`, description: "Start your child's admission to The Deenway School online. Share a few details and continue with our admissions team on WhatsApp." },
    ur: { title: "داخلے کے لیے آن لائن درخواست | دی دین وے اسکول", description: "اپنے بچے کا دی دین وے اسکول میں داخلہ آن لائن شروع کریں۔ چند تفصیلات دیں اور واٹس ایپ پر ہماری داخلہ ٹیم سے بات جاری رکھیں۔" },
    ar: { title: "قدّم طلب القبول عبر الإنترنت | مدرسة دين واي", description: "ابدأ تسجيل طفلك في مدرسة دين واي عبر الإنترنت. أدخل بعض البيانات وتابع مع فريق القبول عبر واتساب." },
  },
  "/campuses": {
    en: { title: `Our Campuses in Karachi (F.B. Area) & Faisalabad | Deenway`, description: "Addresses, phone numbers and maps for The Deenway School's Fatima and A.A. Ansari campuses in F.B. Area, Karachi, and the Faisalabad campus." },
    ur: { title: "ہمارے کیمپس: ایف بی ایریا کراچی اور فیصل آباد | دین وے", description: "دی دین وے اسکول کے فاطمہ اور اے اے انصاری کیمپس (ایف بی ایریا، کراچی) اور فیصل آباد کیمپس کے پتے، فون نمبر اور نقشے۔" },
    ar: { title: "فروعنا في كراتشي (إف بي إيريا) وفيصل آباد | دين واي", description: "عناوين وأرقام هواتف وخرائط فرعي فاطمة وأ. أ. أنصاري في إف بي إيريا بكراتشي، وفرع فيصل آباد لمدرسة دين واي." },
  },
  "/parents": {
    en: { title: `Parents: Handbook, Timings & Fees | ${S}`, description: "Everything Deenway families need: the parents' handbook, school timings, fee information and policies, in one place." },
    ur: { title: "والدین: ہینڈ بک، اوقات اور فیس | دی دین وے اسکول", description: "دین وے کے خاندانوں کے لیے سب کچھ ایک جگہ: والدین کی ہینڈ بک، اسکول کے اوقات، فیس کی معلومات اور پالیسیاں۔" },
    ar: { title: "أولياء الأمور: الدليل والمواعيد والرسوم | مدرسة دين واي", description: "كل ما تحتاجه أسر دين واي في مكان واحد: دليل أولياء الأمور ومواعيد الدوام ومعلومات الرسوم والسياسات." },
  },
  "/news": {
    en: { title: `News & Events | ${S}`, description: "Celebrations, achievements and important dates from The Deenway School's campuses in Karachi and Faisalabad." },
    ur: { title: "خبریں اور تقریبات | دی دین وے اسکول", description: "دی دین وے اسکول کے کراچی اور فیصل آباد کیمپسز کی تقریبات، کامیابیاں اور اہم تاریخیں۔" },
    ar: { title: "الأخبار والفعاليات | مدرسة دين واي", description: "احتفالات وإنجازات ومواعيد مهمة من فروع مدرسة دين واي في كراتشي وفيصل آباد." },
  },
  "/reels": {
    en: { title: `Video Reels from Our Campuses | ${S}`, description: "Short reels from The Deenway School: assemblies, classrooms, Tahfiz, sports and celebrations." },
    ur: { title: "ہمارے کیمپسز کی ویڈیو ریلز | دی دین وے اسکول", description: "دی دین وے اسکول کی مختصر ریلز: اسمبلی، کلاس رومز، تحفیظ، کھیل اور تقریبات۔" },
    ar: { title: "مقاطع فيديو من فروعنا | مدرسة دين واي", description: "مقاطع قصيرة من مدرسة دين واي: الطابور الصباحي والفصول والتحفيظ والرياضة والاحتفالات." },
  },
  "/gallery": {
    en: { title: `Photo Gallery | ${S}`, description: "Photos from the classrooms, assemblies, celebrations and campuses of The Deenway School." },
    ur: { title: "تصویری گیلری | دی دین وے اسکول", description: "دی دین وے اسکول کے کلاس رومز، اسمبلی، تقریبات اور کیمپسز کی تصاویر۔" },
    ar: { title: "معرض الصور | مدرسة دين واي", description: "صور من فصول مدرسة دين واي وطابورها الصباحي واحتفالاتها وفروعها." },
  },
  "/downloads": {
    en: { title: `Downloads: Handbooks & Forms | ${S}`, description: "Handbooks, assessment outlines, forms and other documents from The Deenway School." },
    ur: { title: "ڈاؤن لوڈز: ہینڈ بک اور فارم | دی دین وے اسکول", description: "دی دین وے اسکول کی ہینڈ بک، جائزوں کے خاکے، فارم اور دیگر دستاویزات۔" },
    ar: { title: "التنزيلات: الأدلة والنماذج | مدرسة دين واي", description: "الأدلة وخطط التقييم والنماذج وغيرها من وثائق مدرسة دين واي." },
  },
  "/faq": {
    en: { title: `FAQ: Admissions, Fees & School Life | ${S}`, description: "Answers to common questions about admissions, academics, fees and school life at The Deenway School." },
    ur: { title: "عام سوالات: داخلے، فیس اور اسکول | دی دین وے اسکول", description: "دی دین وے اسکول میں داخلوں، تعلیم، فیس اور اسکول کی زندگی کے بارے میں عام سوالات کے جوابات۔" },
    ar: { title: "الأسئلة الشائعة: القبول والرسوم | مدرسة دين واي", description: "إجابات عن الأسئلة الشائعة حول القبول والدراسة والرسوم والحياة المدرسية في مدرسة دين واي." },
  },
  "/contact": {
    en: { title: `Contact ${S} | Karachi & Faisalabad Campuses`, description: "Phone, WhatsApp, email and addresses for The Deenway School's campuses in Karachi and Faisalabad. Send us a message." },
    ur: { title: "رابطہ کریں | دی دین وے اسکول، کراچی اور فیصل آباد", description: "دی دین وے اسکول کے کراچی اور فیصل آباد کیمپسز کے فون، واٹس ایپ، ای میل اور پتے۔ ہمیں پیغام بھیجیں۔" },
    ar: { title: "اتصل بنا | مدرسة دين واي، كراتشي وفيصل آباد", description: "أرقام الهاتف وواتساب والبريد الإلكتروني وعناوين فروع مدرسة دين واي في كراتشي وفيصل آباد. أرسل لنا رسالة." },
  },
  "/tahfiz": {
    en: { title: `Dream Tahfiz Program | Hifz with Schooling in Karachi`, description: "Memorise the Qur'an with qualified teachers while continuing school. The Dream Tahfiz Program at The Deenway School, Karachi and Faisalabad." },
    ur: { title: "ڈریم تحفیظ پروگرام | کراچی میں اسکول کے ساتھ حفظ", description: "اسکول کی تعلیم جاری رکھتے ہوئے مستند اساتذہ سے قرآن حفظ کریں۔ دی دین وے اسکول، کراچی اور فیصل آباد کا ڈریم تحفیظ پروگرام۔" },
    ar: { title: "برنامج دريم للتحفيظ | الحفظ مع الدراسة في كراتشي", description: "احفظ القرآن مع معلمين مؤهلين دون الانقطاع عن الدراسة. برنامج دريم للتحفيظ في مدرسة دين واي، كراتشي وفيصل آباد." },
  },
  "/fees": {
    en: { title: `Fee Structure | ${S}, Karachi & Faisalabad`, description: "Admission and monthly tuition fees for each stage of The Deenway School, with fee policies and optional annual activities." },
    ur: { title: "فیس کا ڈھانچہ | دی دین وے اسکول، کراچی اور فیصل آباد", description: "دی دین وے اسکول کے ہر مرحلے کی داخلہ اور ماہانہ فیس، فیس کی پالیسیاں اور اختیاری سالانہ سرگرمیاں۔" },
    ar: { title: "هيكل الرسوم | مدرسة دين واي، كراتشي وفيصل آباد", description: "رسوم القبول والرسوم الشهرية لكل مرحلة في مدرسة دين واي، مع سياسات الرسوم والأنشطة السنوية الاختيارية." },
  },
  "/academics/aku-eb": {
    en: { title: `AKU-EB School in Karachi | SSC at ${S}`, description: "Why The Deenway School follows the Aga Khan University Examination Board (AKU-EB) for the SSC: concept-based learning, fair e-marking and IBCC recognition." },
    ur: { title: "کراچی میں اے کے یو-ای بی اسکول | دی دین وے اسکول میں ایس ایس سی", description: "دی دین وے اسکول ایس ایس سی کے لیے آغا خان یونیورسٹی ایگزامینیشن بورڈ کیوں اپناتا ہے: تصورات پر مبنی تعلیم، منصفانہ ای-مارکنگ اور آئی بی سی سی کی منظوری۔" },
    ar: { title: "مدرسة AKU-EB في كراتشي | الشهادة الثانوية في دين واي", description: "لماذا تتبع مدرسة دين واي مجلس امتحانات جامعة الآغا خان (AKU-EB) للشهادة الثانوية: تعلم قائم على المفاهيم وتصحيح إلكتروني عادل واعتراف IBCC." },
  },
  "/campuses/fatima": {
    en: { title: `Fatima Campus, F.B. Area Block 5, Karachi | ${S}`, description: "The Deenway School's Fatima Campus on Shahrah-e-Jahangir, Block 5, F.B. Area, Karachi: address, phone, map and campus visits." },
    ur: { title: "فاطمہ کیمپس، ایف بی ایریا بلاک 5، کراچی | دی دین وے اسکول", description: "دی دین وے اسکول کا فاطمہ کیمپس، شاہراہِ جہانگیر، بلاک 5، ایف بی ایریا، کراچی: پتا، فون، نقشہ اور کیمپس کا دورہ۔" },
    ar: { title: "فرع فاطمة، إف بي إيريا بلوك 5، كراتشي | مدرسة دين واي", description: "فرع فاطمة لمدرسة دين واي في شارع جهانكير، بلوك 5، إف بي إيريا، كراتشي: العنوان والهاتف والخريطة وزيارات الفرع." },
  },
  "/campuses/ansari": {
    en: { title: `A.A. Ansari Campus, F.B. Area Block 11, Karachi | Deenway`, description: "The Deenway School's A.A. Ansari Campus on Ziauddin Road, Block 11, F.B. Area, Karachi: address, phone, map and campus visits." },
    ur: { title: "اے اے انصاری کیمپس، ایف بی ایریا بلاک 11، کراچی | دین وے", description: "دی دین وے اسکول کا اے اے انصاری کیمپس، ضیاء الدین روڈ، بلاک 11، ایف بی ایریا، کراچی: پتا، فون، نقشہ اور کیمپس کا دورہ۔" },
    ar: { title: "فرع أ. أ. أنصاري، إف بي إيريا بلوك 11، كراتشي | دين واي", description: "فرع أ. أ. أنصاري لمدرسة دين واي في شارع ضياء الدين، بلوك 11، إف بي إيريا، كراتشي: العنوان والهاتف والخريطة وزيارات الفرع." },
  },
  "/campuses/faisalabad": {
    en: { title: `Faisalabad Campus, Madina Town | Islamic School | Deenway`, description: "The Deenway School's Faisalabad Campus on Susan Road, Madina Town: an Islamic school in Faisalabad. Address, phone, map and campus visits." },
    ur: { title: "فیصل آباد کیمپس، مدینہ ٹاؤن | اسلامی اسکول | دین وے", description: "دی دین وے اسکول کا فیصل آباد کیمپس، سوساں روڈ، مدینہ ٹاؤن: فیصل آباد میں اسلامی اسکول۔ پتا، فون، نقشہ اور کیمپس کا دورہ۔" },
    ar: { title: "فرع فيصل آباد، مدينة تاون | مدرسة إسلامية | دين واي", description: "فرع فيصل آباد لمدرسة دين واي في شارع سوسان، مدينة تاون: مدرسة إسلامية في فيصل آباد. العنوان والهاتف والخريطة وزيارات الفرع." },
  },
  "/guides": {
    en: { title: `Parent Guides: Choosing a School, Hifz & More | Deenway`, description: "Practical guides for parents from The Deenway School: choosing an Islamic school, AKU-EB, Hifz with schooling, reading at home and more." },
    ur: { title: "والدین کے لیے رہنمائی: اسکول کا انتخاب، حفظ اور مزید | دین وے", description: "دی دین وے اسکول کی جانب سے والدین کے لیے عملی رہنمائی: اسلامی اسکول کا انتخاب، اے کے یو-ای بی، اسکول کے ساتھ حفظ، گھر پر مطالعہ اور مزید۔" },
    ar: { title: "أدلة أولياء الأمور: اختيار المدرسة والتحفيظ وغيرها | دين واي", description: "أدلة عملية لأولياء الأمور من مدرسة دين واي: اختيار مدرسة إسلامية، AKU-EB، الحفظ مع الدراسة، القراءة في البيت وغيرها." },
  },
};
