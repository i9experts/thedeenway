// Shared by the server and the browser.
import type { CampusId, StageId } from "./site";
import type { VisitSetting } from "./visitsShared";
import type { GoogleSetting } from "./googleShared";
import type { WhatsAppSetting } from "./whatsappShared";
import type { MapsSetting } from "./mapsShared";
import type { AnalyticsSetting } from "./analyticsShared";
import type { PageKey, PageSetting } from "./landingShared";

export type Notice = { on: boolean; text: string; link: string; tone: "info" | "urgent"; until: string };
export type EventSetting = { mode: "builtin" | "custom" | "off"; eyebrow: string; title: string; text: string; cta: string; href: string; until: string };
export type FeeRow = { stage: StageId; admission: number; monthly: number };
export type FeeSetting = { note: string; rows: FeeRow[] };
export type CampusSetting = { address: string; phones: string[]; whatsapp: string; mapQuery: string };
export type ContactSetting = { email: string; hours: string[] };
export type AllSettings = { notice?: Notice; event?: EventSetting; fees?: FeeSetting; contact?: ContactSetting; visits?: VisitSetting; master_off?: { hash: string }; master_epoch?: { n: number }; google?: GoogleSetting; whatsapp?: WhatsAppSetting; maps?: MapsSetting; analytics?: AnalyticsSetting } & { [K in `campus_${CampusId}`]?: CampusSetting } & { [K in `page_${PageKey}`]?: PageSetting };

/** A hero slide ready to draw: `src` is the full image address. */
export type HeroSlide = { src: string; eyebrow: string; title: string; text: string; cta: string; href: string };

// The built-in Students Performance Day banner and hero slide stop showing after the event.
export const SPD_UNTIL = "2026-12-19";

/** A link staff may enter: a page on this site ("/admissions") or a full https address. */
export function validLink(href: string) {
  return /^\/[^\s]*$/.test(href) || /^https:\/\/[^\s]+$/.test(href);
}
/** Site pages get the visitor's language; files and outside links are left alone. */
export function linkFor(href: string, locale: string) {
  if (/^https?:\/\//.test(href)) return href;
  if (!href.startsWith("/")) return `/${locale}`;
  const last = href.split(/[?#]/)[0].split("/").pop() ?? "";
  if (last.includes(".") || /^\/(media|dl|spd-2026|docs|images)\//.test(href) || /^\/(en|ur|ar)(\/|$)/.test(href)) return href;
  return `/${locale}${href === "/" ? "" : href}`;
}
/** "0301 110 3555" → "+923011103555" */
export function telOf(display: string) {
  const d = display.replace(/\D/g, "");
  return d.startsWith("0") ? `+92${d.slice(1)}` : `+${d}`;
}
export const validDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(s + "T00:00:00Z").getTime());
