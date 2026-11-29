// Shared by the server and the browser.
export const AREAS = ["enquiries", "content", "settings", "staff"] as const;
export type Area = (typeof AREAS)[number];

export const ROLES = ["owner", "manager", "office", "editor"] as const;
export type Role = (typeof ROLES)[number];
export const roleLabel: Record<Role, string> = { owner: "Owner", manager: "Manager", office: "Admissions office", editor: "Content editor" };
export const roleAreas: Record<Role, readonly Area[]> = { owner: AREAS, manager: ["enquiries", "content", "settings"], office: ["enquiries"], editor: ["content"] };
export const roleHelp: Record<Role, string> = {
  owner: "Everything, including staff accounts.",
  manager: "Everything except staff accounts.",
  office: "Admissions, visits, messages, careers and alumni. Cannot change website content.",
  editor: "Website content (news, gallery, downloads and so on). Cannot see enquiries or personal details.",
};

// Things that can raise an alert.
export const ALERT_KINDS = ["admission", "visit", "message", "candidate", "alumni"] as const;
export type AlertKind = (typeof ALERT_KINDS)[number];
export const alertLabel: Record<AlertKind, string> = { admission: "New admission applications", visit: "New campus visit requests", message: "New contact messages", candidate: "New job applications", alumni: "New alumni registrations" };

export const MIN_PASSWORD = 10;
