export const JOB_AREAS = ["teaching", "leadership", "admin", "support"] as const;
export type JobArea = (typeof JOB_AREAS)[number];
export const JOB_TYPES = ["full", "part", "contract"] as const;
export type JobType = (typeof JOB_TYPES)[number];
export const CAND_STATUSES = ["new", "shortlisted", "interview", "hired", "not_selected"] as const;
export type CandStatus = (typeof CAND_STATUSES)[number];
export const candLabel: Record<CandStatus, string> = { new: "New", shortlisted: "Shortlisted", interview: "Interview", hired: "Hired", not_selected: "Not selected" };
export const areaLabelEn: Record<JobArea, string> = { teaching: "Teaching", leadership: "Leadership", admin: "Administration", support: "Support staff" };
export const typeLabelEn: Record<JobType, string> = { full: "Full-time", part: "Part-time", contract: "Contract" };
export const MAX_CV_BYTES = 5 * 1024 * 1024;

export type PublicJob = { id: number; title: string; area: JobArea; type: JobType; campus: string | null; summary: string; deadline: string };

export const careersText = {
  en: {
    eyebrow: "Careers", title: "Teach, lead and serve at Deenway", lead: "No school rises above the people who teach in it. Join a team that brings tarbiyah and academic excellence together.",
    whyTitle: "Why work with us", why: [
      { title: "Work with purpose", text: "Help nurture lifelong learners of strong, balanced character, connected with their Creator." },
      { title: "Grow as an educator", text: "Training and development for teachers, in classroom practice and Tarbiyah-integrated teaching." },
      { title: "A values-led team", text: "A respectful, sincere community across our campuses in Karachi and Faisalabad." },
    ],
    openings: "Current openings", none: "There are no open positions right now. You are welcome to send a general application, and we will contact you when a suitable role opens, in shaa Allah.",
    general: "General application", generalText: "Don't see your role? Tell us about yourself.", view: "View and apply", deadline: "Apply by", allCampuses: "All campuses", back: "All openings",
    about: "About the role", requirements: "What we are looking for", applyTitle: "Apply for this position", applyGeneral: "Send a general application",
    name: "Full name", phone: "Mobile number", email: "Email", city: "City / area", experience: "Qualifications and experience", message: "Why would you like to join Deenway?", cv: "CV / résumé", cvHelp: "PDF or Word (.docx), up to 5 MB.", optional: "optional",
    submit: "Send application", sending: "Sending…", privacy: "Your details and CV are seen only by the school's hiring team.",
    okTitle: "Application received", okText: "JazakAllah khair. We review every application and will contact shortlisted candidates, in shaa Allah.",
    errRequired: "Please fill in the highlighted fields.", errPhone: "Please enter a valid mobile number.", errEmail: "Please enter a valid email address.", errFile: "Use a PDF or Word (.docx) file up to 5 MB.", errServer: "Something went wrong and your application was not sent. Please try again.", errMany: "Too many attempts from this connection. Please try again in an hour.", closed: "This position is no longer open.",
    areas: { teaching: "Teaching", leadership: "Leadership", admin: "Administration", support: "Support staff" }, types: { full: "Full-time", part: "Part-time", contract: "Contract" }, menu: "Careers", menuDesc: "Work with us",
  },
  ur: {
    eyebrow: "ملازمتیں", title: "دین وے میں پڑھائیں، رہنمائی کریں اور خدمت کریں", lead: "کوئی اسکول اپنے اساتذہ سے بلند نہیں ہو سکتا۔ ایسی ٹیم کا حصہ بنیں جو تربیت اور تعلیمی معیار کو یکجا کرتی ہے۔",
    whyTitle: "ہمارے ساتھ کام کیوں کریں", why: [
      { title: "بامقصد کام", text: "مضبوط اور متوازن کردار کے حامل، اپنے خالق سے جڑے تاحیات سیکھنے والوں کی پرورش میں حصہ لیں۔" },
      { title: "بطور معلم ترقی", text: "اساتذہ کے لیے تدریس اور تربیت سے مربوط تعلیم کی تربیت اور رہنمائی۔" },
      { title: "اقدار پر مبنی ٹیم", text: "کراچی اور فیصل آباد کے کیمپسز میں باادب اور مخلص برادری۔" },
    ],
    openings: "موجودہ آسامیاں", none: "اس وقت کوئی آسامی خالی نہیں۔ آپ عمومی درخواست بھیج سکتے ہیں، مناسب آسامی آنے پر ہم ان شاء اللہ آپ سے رابطہ کریں گے۔",
    general: "عمومی درخواست", generalText: "اپنی آسامی نظر نہیں آئی؟ ہمیں اپنے بارے میں بتائیں۔", view: "دیکھیں اور درخواست دیں", deadline: "آخری تاریخ", allCampuses: "تمام کیمپس", back: "تمام آسامیاں",
    about: "آسامی کے بارے میں", requirements: "ہمیں کس کی تلاش ہے", applyTitle: "اس آسامی کے لیے درخواست دیں", applyGeneral: "عمومی درخواست بھیجیں",
    name: "پورا نام", phone: "موبائل نمبر", email: "ای میل", city: "شہر / علاقہ", experience: "تعلیمی قابلیت اور تجربہ", message: "آپ دین وے میں کیوں شامل ہونا چاہتے ہیں؟", cv: "سی وی", cvHelp: "PDF یا ورڈ (.docx)، ۵ ایم بی تک۔", optional: "اختیاری",
    submit: "درخواست بھیجیں", sending: "بھیجی جا رہی ہے…", privacy: "آپ کی معلومات اور سی وی صرف اسکول کی بھرتی ٹیم دیکھتی ہے۔",
    okTitle: "درخواست موصول ہو گئی", okText: "جزاک اللہ خیر۔ ہم ہر درخواست کا جائزہ لیتے ہیں اور منتخب امیدواروں سے ان شاء اللہ رابطہ کریں گے۔",
    errRequired: "براہِ کرم نمایاں خانے پُر کریں۔", errPhone: "براہِ کرم درست موبائل نمبر لکھیں۔", errEmail: "براہِ کرم درست ای میل لکھیں۔", errFile: "PDF یا ورڈ (.docx) فائل استعمال کریں، ۵ ایم بی تک۔", errServer: "کوئی مسئلہ پیش آیا اور درخواست نہیں بھیجی جا سکی۔ دوبارہ کوشش کریں۔", errMany: "اس کنکشن سے بہت زیادہ کوششیں ہوئیں۔ ایک گھنٹے بعد دوبارہ کوشش کریں۔", closed: "یہ آسامی اب دستیاب نہیں۔",
    areas: { teaching: "تدریس", leadership: "قیادت", admin: "انتظامیہ", support: "معاون عملہ" }, types: { full: "کل وقتی", part: "جز وقتی", contract: "کنٹریکٹ" }, menu: "ملازمتیں", menuDesc: "ہمارے ساتھ کام کریں",
  },
  ar: {
    eyebrow: "الوظائف", title: "علِّم وقُد واخدم في دين واي", lead: "لا ترتفع مدرسة فوق مستوى معلميها. انضم إلى فريق يجمع بين التربية والتميّز الأكاديمي.",
    whyTitle: "لماذا تعمل معنا", why: [
      { title: "عمل ذو غاية", text: "شارك في تنشئة متعلمين مدى الحياة ذوي شخصية قوية ومتوازنة، متصلين بخالقهم." },
      { title: "نموّ مهني", text: "تدريب وتطوير للمعلمين في الممارسة الصفية والتعليم المتكامل مع التربية." },
      { title: "فريق تقوده القيم", text: "مجتمع محترم ومخلص في فروعنا بكراتشي وفيصل آباد." },
    ],
    openings: "الوظائف المتاحة", none: "لا توجد وظائف شاغرة حاليًا. يمكنك إرسال طلب عام وسنتواصل معك عند توفر وظيفة مناسبة إن شاء الله.",
    general: "طلب عام", generalText: "لم تجد وظيفتك؟ أخبرنا عن نفسك.", view: "اعرض وقدّم", deadline: "آخر موعد", allCampuses: "جميع الفروع", back: "كل الوظائف",
    about: "عن الوظيفة", requirements: "ما نبحث عنه", applyTitle: "قدّم على هذه الوظيفة", applyGeneral: "أرسل طلبًا عامًا",
    name: "الاسم الكامل", phone: "رقم الجوال", email: "البريد الإلكتروني", city: "المدينة / المنطقة", experience: "المؤهلات والخبرة", message: "لماذا ترغب في الانضمام إلى دين واي؟", cv: "السيرة الذاتية", cvHelp: "PDF أو Word (.docx) حتى ٥ ميغابايت.", optional: "اختياري",
    submit: "إرسال الطلب", sending: "جارٍ الإرسال…", privacy: "لا يطّلع على بياناتك وسيرتك الذاتية إلا فريق التوظيف في المدرسة.",
    okTitle: "تم استلام الطلب", okText: "جزاكم الله خيرًا. نراجع كل طلب وسنتواصل مع المرشحين المختارين إن شاء الله.",
    errRequired: "يُرجى تعبئة الحقول المميّزة.", errPhone: "يُرجى إدخال رقم جوال صحيح.", errEmail: "يُرجى إدخال بريد إلكتروني صحيح.", errFile: "استخدم ملف PDF أو Word (.docx) بحجم لا يتجاوز ٥ ميغابايت.", errServer: "حدث خطأ ولم يُرسل طلبك. حاول مرة أخرى.", errMany: "محاولات كثيرة من هذا الاتصال. حاول بعد ساعة.", closed: "هذه الوظيفة لم تعد متاحة.",
    areas: { teaching: "التدريس", leadership: "القيادة", admin: "الإدارة", support: "الموظفون المساندون" }, types: { full: "دوام كامل", part: "دوام جزئي", contract: "عقد" }, menu: "الوظائف", menuDesc: "اعمل معنا",
  },
};
export type CareersText = (typeof careersText)["en"];
