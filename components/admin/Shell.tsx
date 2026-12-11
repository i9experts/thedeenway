import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { currentStaff } from "@/lib/auth";
import { inboxCounts, type Inbox } from "@/lib/inbox";
import type { Area } from "@/lib/staffShared";

export type AdminTab = "home" | "reels" | "admissions" | "people" | "testimonials" | "news" | "gallery" | "downloads" | "calendar" | "careers" | "messages" | "faqs" | "alumni" | "achievements" | "life" | "facilities" | "pages" | "guides" | "settings" | "visits" | "staff" | "account";

const TABS: { tab: AdminTab; href: string; label: string; area?: Area; count?: keyof Inbox }[] = [
  { tab: "home", href: "/admin/home", label: "Home" },
  { tab: "admissions", href: "/admin/admissions", label: "Admissions", area: "enquiries", count: "admissions" },
  { tab: "visits", href: "/admin/visits", label: "Visits", area: "enquiries", count: "visits" },
  { tab: "messages", href: "/admin/messages", label: "Messages", area: "enquiries", count: "messages" },
  { tab: "careers", href: "/admin/careers", label: "Careers", area: "enquiries", count: "careers" },
  { tab: "alumni", href: "/admin/alumni", label: "Alumni", area: "enquiries", count: "alumni" },
  { tab: "news", href: "/admin/news", label: "News & events", area: "content" },
  { tab: "gallery", href: "/admin/gallery", label: "Gallery", area: "content" },
  { tab: "downloads", href: "/admin/downloads", label: "Downloads", area: "content" },
  { tab: "calendar", href: "/admin/calendar", label: "Calendar", area: "content" },
  { tab: "faqs", href: "/admin/faqs", label: "FAQs", area: "content" },
  { tab: "life", href: "/admin/student-life", label: "Student life", area: "content" },
  { tab: "facilities", href: "/admin/facilities", label: "Facilities", area: "content" },
  { tab: "achievements", href: "/admin/achievements", label: "Achievements", area: "content" },
  { tab: "people", href: "/admin/people", label: "People", area: "content" },
  { tab: "testimonials", href: "/admin/testimonials", label: "Testimonials", area: "content" },
  { tab: "reels", href: "/admin", label: "Reels", area: "content" },
  { tab: "guides", href: "/admin/guides", label: "Guides", area: "content" },
  { tab: "pages", href: "/admin/pages", label: "Pages", area: "content" },
  { tab: "settings", href: "/admin/settings", label: "Settings", area: "settings" },
  { tab: "staff", href: "/admin/staff", label: "Staff", area: "staff" },
];

/** Admin page frame. Shows only the sections this person may use, with a count on sections that have something new. */
export default async function AdminShell({ children, signedIn = false, tab }: { children: React.ReactNode; signedIn?: boolean; tab?: AdminTab; newApplications?: number }) {
  const me = signedIn ? await currentStaff() : null;
  // Someone still choosing their first password sees no menu.
  const tabs = me && !me.mustChange ? TABS.filter((t) => !t.area || me.areas.includes(t.area)) : [];
  const inbox = me && !me.mustChange && me.areas.includes("enquiries") ? await inboxCounts() : null;
  const link = (active: boolean) => `rounded-full px-4 py-1.5 text-sm font-semibold ${active ? "bg-forest-800 text-white" : "text-forest-900 hover:bg-cream"}`;
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-white">
        <div className="wrap flex min-h-16 flex-wrap items-center justify-between gap-3 py-2">
          <div className="flex items-center gap-3">
            <img src="/brand/logo.png" alt="The Deenway School" className="h-9 w-auto" />
            <span className="rounded-full bg-forest-800 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white">Admin</span>
          </div>
          {tabs.length > 0 && (
            <nav aria-label="Admin" className="flex flex-wrap items-center gap-1">
              {tabs.map((t) => {
                const n = t.count && inbox ? inbox[t.count] : 0;
                return (
                  <Link key={t.tab} href={t.href} className={link(tab === t.tab)} aria-current={tab === t.tab ? "page" : undefined}>
                    {t.label}
                    {n > 0 && <span className="ms-2 rounded-full bg-gold-500 px-2 py-0.5 text-xs font-bold text-forest-950" aria-label={`${n} new`}>{n}</span>}
                  </Link>
                );
              })}
            </nav>
          )}
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <a href="/en" target="_blank" className="font-semibold text-forest-700 hover:underline">View website ↗</a>
            {me && (
              <>
                {me.master ? <span className="text-muted">Master password</span> : <Link href="/admin/account" className={`font-semibold hover:underline ${tab === "account" ? "text-forest-950 underline" : "text-forest-700"}`}>{me.name}</Link>}
                <form action={logout}>
                  <button className="rounded-full border border-line px-3 py-1.5 font-semibold hover:bg-cream">Sign out</button>
                </form>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="wrap py-10">{children}</main>
    </div>
  );
}
