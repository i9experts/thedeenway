import type { PublicDoc } from "@/lib/downloadsShared";

/** A grid of download cards. No hooks, so it works on server-rendered pages and in the home-page section. */
export default function DocList({ docs, download }: { docs: PublicDoc[]; download: string }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {docs.map((d) => (
        <li key={d.key}>
          <a href={d.href} download className="card group flex h-full items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-lime-100 text-forest-700">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-forest-900" dir="auto">{d.title}</span>
              {d.description && <span className="block text-sm text-muted" dir="auto">{d.description}</span>}
              <span className="ltr text-sm text-muted"><span className="uppercase">{d.ext}</span> · {d.size}</span>
            </span>
            <span className="hidden text-sm font-semibold text-forest-700 sm:block">{download}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
