// Shared by the server and the browser.
export const VISIT_STATUSES = ["new", "confirmed", "completed", "cancelled", "noshow"] as const;
export type VisitStatus = (typeof VISIT_STATUSES)[number];
export const visitStatusLabel: Record<VisitStatus, string> = { new: "New request", confirmed: "Confirmed", completed: "Visited", cancelled: "Cancelled", noshow: "Did not come" };

/** How visits are offered. Edited in the admin panel; these are the starting values. */
export type VisitSetting = { open: boolean; days: number[]; slots: string[]; campuses: string[]; closed: string[]; note: string };
export const DEFAULT_VISITS: VisitSetting = { open: true, days: [1, 2, 3, 4, 5], slots: ["9:00 AM – 11:00 AM", "11:00 AM – 1:00 PM", "1:00 PM – 3:00 PM"], campuses: ["fatima", "ansari", "faisalabad"], closed: [], note: "" };
export const VISIT_MAX_AHEAD = 60;

export function addDays(iso: string, n: number) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
/** "" when the day can be booked; otherwise why not. `today` is today's date in Karachi. */
export function visitDayProblem(iso: string, cfg: Pick<VisitSetting, "days" | "closed">, today: string): "" | "range" | "day" | "closed" {
  const d = new Date(iso + "T00:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso) return "range";
  if (iso <= today || iso > addDays(today, VISIT_MAX_AHEAD)) return "range";
  if (!cfg.days.includes(d.getUTCDay())) return "day";
  return cfg.closed.includes(iso) ? "closed" : "";
}
const dateLocale = { en: "en-GB", ur: "ur-PK", ar: "ar-EG" } as const;
export function longDay(iso: string, locale: keyof typeof dateLocale) {
  const d = new Date(iso + "T00:00:00Z");
  return Number.isNaN(d.getTime()) ? iso : new Intl.DateTimeFormat(dateLocale[locale], { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d);
}
/** Weekday names in the visitor's language, e.g. "Monday, Tuesday". 4 Jan 1970 was a Sunday. */
export function dayNames(days: number[], locale: keyof typeof dateLocale) {
  const f = new Intl.DateTimeFormat(dateLocale[locale], { timeZone: "UTC", weekday: "long" });
  return [...days].sort().map((n) => f.format(new Date(Date.UTC(1970, 0, 4 + n))));
}

export const visitText = {
  en: {
    eyebrow: "Visit us", title: "Book a campus visit", lead: "Walk through the classrooms, meet the team and ask your questions. Choose a campus and a time that suits you.",
    hosted: "Visits are hosted on", stepsTitle: "How it works", steps: ["Choose a campus, a day and a time.", "The campus office calls or messages you to confirm.", "Visit with your child. A tour takes about 45 minutes."],
    closedTitle: "Online booking is paused", closedText: "We are not taking visit bookings online at the moment. Please call or message your campus to arrange a visit.", contact: "Contact a campus",
    name: "Your name", phone: "Mobile number", email: "Email", optional: "optional", campus: "Campus", chooseCampus: "Select a campus", date: "Preferred day", time: "Preferred time", grade: "Class you are interested in", anyGrade: "Not sure yet", note: "Anything we should know?", noteHint: "e.g. questions you have, or who is coming with you",
    submit: "Request this visit", sending: "Sending…", okTitle: "Visit requested", okText: "Thank you. Your request is with the campus office. They will call or message you to confirm the time. Your visit is not confirmed until you hear from them.", again: "Book another visit",
    errRequired: "Please fill this in.", errPhone: "Please enter a valid mobile number.", errEmail: "Please enter a valid email address.", errRange: "Please choose a day from tomorrow up to two months ahead.", errDay: "We do not host visits on that day of the week. Please choose another day.", errClosed: "The school is closed on that day. Please choose another day.", errMany: "Too many attempts. Please try again later.", errServer: "Something went wrong. Please try again, or contact your campus.",
    privacy: "We use your details only to arrange this visit.", menu: "Book a campus visit", menuDesc: "See the school for yourself", cta: "Book a visit",
  },
  ur: {
    eyebrow: "ہم سے ملیں", title: "کیمپس وزٹ بک کریں", lead: "کلاس روم دیکھیں، ٹیم سے ملیں اور اپنے سوالات پوچھیں۔ اپنی سہولت کے مطابق کیمپس اور وقت منتخب کریں۔",
    hosted: "وزٹ ان دنوں میں ہوتے ہیں", stepsTitle: "طریقہ کار", steps: ["کیمپس، دن اور وقت منتخب کریں۔", "کیمپس آفس تصدیق کے لیے آپ کو کال یا پیغام کرے گا۔", "اپنے بچے کے ساتھ تشریف لائیں۔ دورہ تقریباً ۴۵ منٹ کا ہوتا ہے۔"],
    closedTitle: "آن لائن بکنگ عارضی طور پر بند ہے", closedText: "اس وقت ہم آن لائن وزٹ بکنگ نہیں لے رہے۔ وزٹ کے لیے براہِ کرم اپنے کیمپس کو کال یا پیغام کریں۔", contact: "کیمپس سے رابطہ کریں",
    name: "آپ کا نام", phone: "موبائل نمبر", email: "ای میل", optional: "اختیاری", campus: "کیمپس", chooseCampus: "کیمپس منتخب کریں", date: "پسندیدہ دن", time: "پسندیدہ وقت", grade: "آپ کس جماعت میں دلچسپی رکھتے ہیں", anyGrade: "ابھی طے نہیں", note: "کوئی بات جو ہمیں معلوم ہونی چاہیے؟", noteHint: "مثلاً آپ کے سوالات، یا آپ کے ساتھ کون آ رہا ہے",
    submit: "وزٹ کی درخواست بھیجیں", sending: "بھیجا جا رہا ہے…", okTitle: "وزٹ کی درخواست موصول ہو گئی", okText: "شکریہ۔ آپ کی درخواست کیمپس آفس کو مل گئی ہے۔ وہ وقت کی تصدیق کے لیے آپ کو کال یا پیغام کریں گے۔ ان کے رابطے تک آپ کا وزٹ طے شدہ نہیں ہے۔", again: "ایک اور وزٹ بک کریں",
    errRequired: "براہِ کرم یہ خانہ پُر کریں۔", errPhone: "براہِ کرم درست موبائل نمبر درج کریں۔", errEmail: "براہِ کرم درست ای میل درج کریں۔", errRange: "براہِ کرم کل سے لے کر دو ماہ تک کا کوئی دن منتخب کریں۔", errDay: "ہفتے کے اس دن وزٹ نہیں ہوتے۔ براہِ کرم کوئی اور دن منتخب کریں۔", errClosed: "اس دن اسکول بند ہے۔ براہِ کرم کوئی اور دن منتخب کریں۔", errMany: "بہت زیادہ کوششیں۔ براہِ کرم بعد میں دوبارہ کوشش کریں۔", errServer: "کچھ غلط ہو گیا۔ براہِ کرم دوبارہ کوشش کریں یا اپنے کیمپس سے رابطہ کریں۔",
    privacy: "ہم آپ کی معلومات صرف اس وزٹ کے انتظام کے لیے استعمال کرتے ہیں۔", menu: "کیمپس وزٹ بک کریں", menuDesc: "اسکول خود آ کر دیکھیں", cta: "وزٹ بک کریں",
  },
  ar: {
    eyebrow: "زورونا", title: "احجز زيارة للفرع", lead: "تجوّل في الصفوف، وتعرّف على الفريق، واطرح أسئلتك. اختر الفرع والوقت المناسبين لك.",
    hosted: "تُستقبل الزيارات أيام", stepsTitle: "كيف تتم الزيارة", steps: ["اختر الفرع واليوم والوقت.", "يتصل بك مكتب الفرع أو يراسلك لتأكيد الموعد.", "تفضّل بالزيارة مع طفلك. تستغرق الجولة نحو ٤٥ دقيقة."],
    closedTitle: "الحجز الإلكتروني متوقف مؤقتًا", closedText: "لا نستقبل حجوزات الزيارة عبر الموقع حاليًا. يرجى الاتصال بفرعك أو مراسلته لترتيب زيارة.", contact: "تواصل مع الفرع",
    name: "اسمك", phone: "رقم الجوال", email: "البريد الإلكتروني", optional: "اختياري", campus: "الفرع", chooseCampus: "اختر الفرع", date: "اليوم المفضّل", time: "الوقت المفضّل", grade: "الصف الذي تهتم به", anyGrade: "لم أحدد بعد", note: "هل هناك ما ينبغي أن نعرفه؟", noteHint: "مثل أسئلتك، أو من سيرافقك",
    submit: "اطلب هذه الزيارة", sending: "جارٍ الإرسال…", okTitle: "تم استلام طلب الزيارة", okText: "شكرًا لك. طلبك لدى مكتب الفرع، وسيتصل بك أو يراسلك لتأكيد الموعد. لا تُعد زيارتك مؤكدة حتى يتواصلوا معك.", again: "احجز زيارة أخرى",
    errRequired: "يرجى تعبئة هذا الحقل.", errPhone: "يرجى إدخال رقم جوال صحيح.", errEmail: "يرجى إدخال بريد إلكتروني صحيح.", errRange: "يرجى اختيار يوم من الغد وحتى شهرين قادمين.", errDay: "لا نستقبل الزيارات في هذا اليوم من الأسبوع. يرجى اختيار يوم آخر.", errClosed: "المدرسة مغلقة في ذلك اليوم. يرجى اختيار يوم آخر.", errMany: "محاولات كثيرة. يرجى المحاولة لاحقًا.", errServer: "حدث خطأ. يرجى المحاولة مرة أخرى أو التواصل مع فرعك.",
    privacy: "نستخدم بياناتك فقط لترتيب هذه الزيارة.", menu: "احجز زيارة للفرع", menuDesc: "شاهد المدرسة بنفسك", cta: "احجز زيارة",
  },
};
export type VisitText = (typeof visitText)["en"];
