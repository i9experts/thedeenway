"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { GalleryItem, GalleryText } from "@/lib/galleryShared";

/** Full-screen viewer: arrows, keyboard, swipe. */
function Lightbox({ photos, index, setIndex, t, rtl }: { photos: GalleryItem[]; index: number; setIndex: (i: number | null) => void; t: GalleryText; rtl: boolean }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const touch = useRef<number | null>(null);
  const go = useCallback((d: number) => setIndex((index + d + photos.length) % photos.length), [index, photos.length, setIndex]);

  useEffect(() => {
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") go(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") go(rtl ? 1 : -1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [go, rtl, setIndex]);

  const p = photos[index];
  const btn = "flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30";
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={p.caption || t.eyebrow}
      className="fixed inset-0 z-[100] flex flex-col bg-forest-950/95 backdrop-blur-sm"
      onClick={() => setIndex(null)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 50) go((rtl ? dx > 0 : dx < 0) ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between p-4 text-white" onClick={(e) => e.stopPropagation()}>
        <p className="text-sm text-white/80"><span className="ltr">{index + 1}</span> {t.of} <span className="ltr">{photos.length}</span></p>
        <button ref={closeRef} type="button" onClick={() => setIndex(null)} className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/30">✕ {t.close}</button>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center gap-2 px-2 sm:gap-4 sm:px-6">
        {photos.length > 1 && (
          <button type="button" aria-label={t.prev} className={`${btn} hidden shrink-0 sm:flex`} onClick={(e) => { e.stopPropagation(); go(-1); }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="rtl:-scale-x-100"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
        )}
        {/* key restarts the fade for each photo */}
        <img key={p.id} src={p.src} alt={p.caption} onClick={(e) => e.stopPropagation()} className="reveal max-h-full max-w-full rounded-xl object-contain shadow-2xl" />
        {photos.length > 1 && (
          <button type="button" aria-label={t.next} className={`${btn} hidden shrink-0 sm:flex`} onClick={(e) => { e.stopPropagation(); go(1); }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="rtl:-scale-x-100"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        )}
      </div>
      <div className="min-h-16 p-4 text-center text-white" onClick={(e) => e.stopPropagation()}>
        {p.caption && <p className="text-lg" dir="auto">{p.caption}</p>}
        {p.album && <p className="text-sm text-white/65" dir="auto">{p.album}</p>}
        {photos.length > 1 && (
          <div className="mt-2 flex justify-center gap-3 sm:hidden">
            <button type="button" aria-label={t.prev} className={btn} onClick={() => go(-1)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="rtl:-scale-x-100"><path d="M15 6l-6 6 6 6" /></svg></button>
            <button type="button" aria-label={t.next} className={btn} onClick={() => go(1)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="rtl:-scale-x-100"><path d="M9 6l6 6-6 6" /></svg></button>
          </div>
        )}
      </div>
    </div>
  );
}

function Tile({ p, t, onOpen, className = "", cover = false }: { p: GalleryItem; t: GalleryText; onOpen: () => void; className?: string; cover?: boolean }) {
  return (
    <button type="button" onClick={onOpen} aria-label={`${t.open}${p.caption ? `: ${p.caption}` : ""}`} className={`group relative block w-full overflow-hidden rounded-2xl bg-forest-900 ${className}`}>
      <img src={p.thumb} alt="" loading="lazy" width={p.w} height={p.h} className={`w-full transition duration-500 group-hover:scale-105 ${cover ? "h-full object-cover" : "h-auto"}`} />
      <span className="absolute inset-0 bg-forest-950/0 transition group-hover:bg-forest-950/25 group-focus-visible:bg-forest-950/25" />
      {p.caption && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/85 to-transparent p-3 pt-8 text-start text-sm font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100" dir="auto">{p.caption}</span>}
    </button>
  );
}

/** Gallery page: photos flow in columns at their natural shapes. */
export function GalleryGrid({ photos, t, rtl }: { photos: GalleryItem[]; t: GalleryText; rtl: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <ul className="columns-2 gap-4 md:columns-3 lg:columns-4 [&>li]:mb-4 [&>li]:break-inside-avoid">
        {photos.map((p, i) => <li key={p.id}><Tile p={p} t={t} onOpen={() => setOpen(i)} /></li>)}
      </ul>
      {open !== null && <Lightbox photos={photos} index={open} setIndex={setOpen} t={t} rtl={rtl} />}
    </>
  );
}

/** Home page: a mosaic of up to nine photos. */
export function GallerySection({ t, locale, rtl }: { t: GalleryText; locale: string; rtl: boolean }) {
  const [photos, setPhotos] = useState<GalleryItem[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    fetch("/api/gallery")
      .then((r) => (r.ok ? r.json() : { photos: [] }))
      .then((d) => alive && setPhotos(d.photos ?? []))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  if (photos.length < 3) return null;
  // First photo is the large one; the rest fill a tidy grid (5 or 9 tiles in total on wide screens).
  const shown = photos.slice(0, photos.length >= 9 ? 9 : photos.length >= 5 ? 5 : 3);

  return (
    <section className="py-16 sm:py-24" aria-labelledby="gallery-title">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{t.eyebrow}</p>
            <h2 id="gallery-title" className="mt-3 text-3xl font-semibold sm:text-4xl">{t.homeTitle}</h2>
          </div>
          <Link href={`/${locale}/gallery`} className="btn btn-primary">{t.viewAll}</Link>
        </div>
        <ul className="mt-10 grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[11rem] sm:gap-4 md:grid-cols-4">
          {shown.map((p, i) => (
            <li key={p.id} className={i === 0 ? "col-span-2 row-span-2" : ""}>
              <Tile p={p} t={t} onOpen={() => setOpen(i)} cover className="h-full" />
            </li>
          ))}
        </ul>
      </div>
      {open !== null && <Lightbox photos={shown} index={open} setIndex={setOpen} t={t} rtl={rtl} />}
    </section>
  );
}
