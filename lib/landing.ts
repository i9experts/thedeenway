import "server-only";
import { getSettings } from "./settings";
import { DEFAULT_PAGE, PAGE_KEYS, type PageKey, type PageSetting } from "./landingShared";

/** One page's saved choices, or the built-in page when staff have changed nothing. Never throws. */
export async function livePage(key: PageKey): Promise<PageSetting> {
  return { ...DEFAULT_PAGE, ...((await getSettings())[`page_${key}`] ?? {}) };
}
/** Every page with its saved choices, for the admin screen and the sitemap. */
export async function livePages(): Promise<Record<PageKey, PageSetting>> {
  const s = await getSettings();
  return Object.fromEntries(PAGE_KEYS.map((k) => [k, { ...DEFAULT_PAGE, ...(s[`page_${k}`] ?? {}) }])) as Record<PageKey, PageSetting>;
}
