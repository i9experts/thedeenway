import "server-only";
import { dbConfigured } from "./db";
import { countNew } from "./admissions";
import { countNewMessages } from "./messages";
import { countNewVisits } from "./visits";
import { listCandidates } from "./careers";
import { listAlumni } from "./alumni";

export type Inbox = { admissions: number; visits: number; messages: number; careers: number; alumni: number };

/** How many new items are waiting in each enquiry section. Never throws. */
export async function inboxCounts(): Promise<Inbox> {
  const zero = { admissions: 0, visits: 0, messages: 0, careers: 0, alumni: 0 };
  if (!dbConfigured()) return zero;
  const safe = async (f: () => Promise<number>) => {
    try {
      return await f();
    } catch (e) {
      console.error("inbox: count failed", e);
      return 0;
    }
  };
  const [admissions, visits, messages, careers, alumni] = await Promise.all([
    safe(countNew),
    safe(countNewVisits),
    safe(countNewMessages),
    safe(async () => (await listCandidates()).filter((c) => c.status === "new").length),
    safe(async () => (await listAlumni("pending")).length),
  ]);
  return { admissions, visits, messages, careers, alumni };
}
