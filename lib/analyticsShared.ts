// Shared by the server and the browser.
export type AnalyticsSetting = { on: boolean; id: string; consent: boolean };
export const DEFAULT_ANALYTICS: AnalyticsSetting = { on: false, id: "", consent: false };
/** A Google Analytics 4 Measurement ID, e.g. G-AB12CD34EF. */
export const validMeasurementId = (s: string) => /^G-[A-Z0-9]{6,16}$/.test(s);

/** Records something a visitor did (a form sent, a WhatsApp chat started). Does nothing when analytics is off or not yet accepted. */
export function track(event: string, params: Record<string, string> = {}) {
  if (typeof window === "undefined") return;
  const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
  if (typeof g === "function") g("event", event, params);
}

export const analyticsText = {
  en: { notice: "We use Google Analytics cookies to understand how visitors use this website, so we can improve it. No names or contact details are collected.", accept: "Accept", decline: "No thanks", label: "Cookie notice" },
  ur: { notice: "ہم یہ سمجھنے کے لیے گوگل اینالیٹکس کی کوکیز استعمال کرتے ہیں کہ زائرین اس ویب سائٹ کو کیسے استعمال کرتے ہیں، تاکہ ہم اسے بہتر بنا سکیں۔ کوئی نام یا رابطے کی تفصیل جمع نہیں کی جاتی۔", accept: "قبول ہے", decline: "نہیں، شکریہ", label: "کوکیز کا نوٹس" },
  ar: { notice: "نستخدم ملفات تعريف الارتباط من Google Analytics لنفهم كيف يستخدم الزوار هذا الموقع، حتى نتمكن من تحسينه. لا تُجمع أي أسماء أو بيانات اتصال.", accept: "موافق", decline: "لا، شكرًا", label: "إشعار ملفات تعريف الارتباط" },
};
export type AnalyticsText = (typeof analyticsText)["en"];
