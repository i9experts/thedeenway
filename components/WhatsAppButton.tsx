"use client";

import { useEffect, useRef, useState } from "react";
import type { WhatsAppText } from "@/lib/whatsappShared";
import { track } from "@/lib/analyticsShared";

function Icon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.300A10 10 0 1 0 12 2zm0 1.800a8.200 8.200 0 1 1-4.200 15.250l-.300-.180-2.950.770.790-2.870-.200-.300A8.200 8.200 0 0 1 12 3.800zm-3.050 3.900c-.170 0-.450.060-.680.320-.240.260-.900.880-.900 2.140s.920 2.480 1.050 2.650c.130.170 1.800 2.850 4.430 3.900 2.190.860 2.640.690 3.110.650.480-.040 1.540-.630 1.760-1.240.220-.610.220-1.130.150-1.240-.060-.110-.240-.170-.500-.300s-1.540-.760-1.780-.850c-.240-.090-.410-.130-.590.130-.170.260-.670.850-.830 1.020-.150.170-.300.200-.560.070-.260-.130-1.100-.410-2.090-1.290-.770-.690-1.290-1.540-1.440-1.800-.150-.260-.020-.400.110-.530.120-.120.260-.300.390-.460.130-.150.170-.260.260-.430.090-.170.040-.330-.020-.460-.070-.130-.580-1.430-.810-1.950-.200-.470-.410-.410-.560-.420z" />
    </svg>
  );
}

/** Floating WhatsApp button on every public page. With one campus it opens the chat directly; with more it asks which campus. */
export default function WhatsAppButton({ t, greeting, message, items }: { t: WhatsAppText; greeting: string; message: string; items: { id: string; name: string; number: string }[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const link = (n: string) => `https://wa.me/${n}?text=${encodeURIComponent(message)}`;

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const away = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", away);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", away);
    };
  }, [open]);

  if (items.length === 0) return null;
  const round = "flex h-14 w-14 items-center justify-center rounded-full bg-[#1f8a4c] text-white shadow-lift transition hover:bg-[#17703d] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-lime-100";

  return (
    <div ref={box} className="fixed bottom-4 end-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:end-6 print:hidden">
      {open && items.length > 1 && (
        <div id="wa-panel" role="dialog" aria-label={t.title} className="w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-white shadow-lift">
          <div className="flex items-start justify-between gap-3 bg-[#1f8a4c] p-4 text-white">
            <p className="font-semibold" dir="auto">{greeting}</p>
            <button type="button" onClick={() => { setOpen(false); toggle.current?.focus(); }} aria-label={t.close} className="-me-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-white/15">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <ul className="divide-y divide-line">
            {items.map((c) => (
              <li key={c.id}>
                <a href={link(c.number)} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { campus: c.id })} className="flex items-center gap-3 px-4 py-3 hover:bg-cream">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lime-100 text-[#1f8a4c]"><Icon size={20} /></span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-forest-900">{c.name}</span>
                    <span className="ltr block text-sm text-muted">+{c.number}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {items.length === 1 ? (
        <a href={link(items[0].number)} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { campus: items[0].id })} aria-label={`${t.label} (${t.opens})`} title={t.label} className={round}><Icon /></a>
      ) : (
        <button ref={toggle} type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="wa-panel" aria-label={t.label} title={t.label} className={round}><Icon /></button>
      )}
    </div>
  );
}
