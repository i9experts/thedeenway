// Shared by the server and the browser.
export type WhatsAppSetting = { on: boolean; campuses: string[]; greeting: string; message: string };
export const DEFAULT_WHATSAPP: WhatsAppSetting = { on: true, campuses: ["fatima", "ansari", "faisalabad"], greeting: "", message: "" };

export const whatsappText = {
  en: { label: "Chat on WhatsApp", title: "Chat with us on WhatsApp", greeting: "Assalamu Alaikum! How can we help you? Choose a campus to start a chat.", message: "Assalamu Alaikum. I have a question about The Deenway School.", close: "Close", opens: "Opens WhatsApp" },
  ur: { label: "واٹس ایپ پر بات کریں", title: "واٹس ایپ پر ہم سے بات کریں", greeting: "السلام علیکم! ہم آپ کی کیا مدد کر سکتے ہیں؟ بات شروع کرنے کے لیے کیمپس منتخب کریں۔", message: "السلام علیکم۔ مجھے دی دین وے اسکول کے بارے میں ایک سوال پوچھنا ہے۔", close: "بند کریں", opens: "واٹس ایپ کھلے گا" },
  ar: { label: "تحدث عبر واتساب", title: "تحدث معنا عبر واتساب", greeting: "السلام عليكم! كيف يمكننا مساعدتك؟ اختر الفرع لبدء المحادثة.", message: "السلام عليكم. لدي سؤال عن مدرسة دين واي.", close: "إغلاق", opens: "يفتح واتساب" },
};
export type WhatsAppText = (typeof whatsappText)["en"];
