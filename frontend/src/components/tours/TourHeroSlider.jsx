"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "@/components/ui/RemoteImage";
import WishlistButton from "@/components/tours/WishlistButton";

export default function TourHeroSlider({
  tour,
  images = [],
  rating = { total: 0, averageRating: 0 },
}) {
  const slides = images.length
    ? images
    : tour.image
      ? [{ url: tour.image, alt: tour.imageAlt || tour.title }]
      : [];

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const count = slides.length;
  const next = useCallback(() => {
    if (count > 1) setIndex((prev) => (prev + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    if (count > 1) setIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (count <= 1 || paused || lightboxOpen) return;
    const timer = setInterval(next, 3500);
    return () => clearInterval(timer);
  }, [count, paused, lightboxOpen, next]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, next, prev]);

  const primaryDestSlug = tour.destinations?.[0];

  return (
    <section
      aria-label="Tour photo gallery"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden rounded-3xl bg-slate-950 shadow-2xl"
    >
      {/* Main 16:9 / Cinematic Frame (Fixed aspect prevents CLS) */}
      <div className="relative aspect-[16/10] w-full sm:aspect-[16/8] lg:aspect-[21/9] min-h-[420px]">
        {slides.length > 0 ? (
          slides.map((slide, i) => {
            const active = i === index;
            return (
              <div
                key={`${slide.url}-${i}`}
                aria-hidden={!active}
                className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                  active ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                }`}
              >
                <Image
                  src={slide.url}
                  alt={slide.alt || tour.imageAlt || tour.title}
                  fill
                  priority={i === 0}
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className={`object-cover ${active ? "animate-ken-burns" : ""}`}
                />
              </div>
            );
          })
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-950 via-slate-900 to-amber-950 text-white/60">
            <span>{tour.title}</span>
          </div>
        )}

        {/* Editorial Contrast Scrim */}
        <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-slate-950/95 via-slate-950/40 to-slate-950/20" />

        {/* Top-Right Gallery Controls */}
        {count > 0 && (
          <div className="absolute right-4 top-4 z-30 flex items-center gap-2">
            {count > 1 && (
              <span className="glass-dark rounded-full px-3 py-1.5 text-xs font-medium text-white/90">
                {index + 1} / {count}
              </span>
            )}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="glass-dark rounded-full px-3.5 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-white/20"
            >
              View Gallery ({count})
            </button>
          </div>
        )}

        {/* Prev / Next Arrows */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous photo"
              className="glass-dark absolute left-4 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-white transition hover:scale-105 hover:bg-white/20"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="glass-dark absolute right-4 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-white transition hover:scale-105 hover:bg-white/20"
            >
              ›
            </button>
          </>
        )}

        {/* Bottom Frosted-Glass Overlay Bar */}
        <div className="absolute inset-x-0 bottom-0 z-30 p-4 sm:p-6 lg:p-8">
          <div className="glass-dark rounded-2xl p-5 sm:p-6">
            {/* Breadcrumb Trail */}
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-white/75">
              <Link href="/" className="hover:text-amber-300">Home</Link>
              <span>/</span>
              <Link href="/tours" className="hover:text-amber-300">Tours</Link>
              {tour.destination && (
                <>
                  <span>/</span>
                  {primaryDestSlug ? (
                    <Link href={`/destinations/${primaryDestSlug}`} className="hover:text-amber-300">
                      {tour.destination}
                    </Link>
                  ) : (
                    <span>{tour.destination}</span>
                  )}
                </>
              )}
              <span>/</span>
              <span className="truncate text-amber-200/90">{tour.title}</span>
            </nav>

            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  {(tour.categories?.length ? tour.categories : [tour.category || "Guided Expedition"]).map((cat) => (
                    <span
                      key={cat}
                      className="rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-0.5 text-xs font-semibold tracking-wide text-amber-200"
                    >
                      {cat}
                    </span>
                  ))}
                  {tour.destination && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-0.5 text-xs text-white/90">
                      <span aria-hidden="true">📍</span> {tour.destination}, Bangladesh
                    </span>
                  )}
                  {rating.total > 0 && (
                    <a
                      href="#reviews"
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-0.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30"
                    >
                      <span aria-hidden="true">★</span> {rating.averageRating} ({rating.total} reviews)
                    </a>
                  )}
                </div>

                <h1 className="mt-3 font-display text-2xl font-semibold leading-tight text-white sm:text-4xl lg:text-5xl">
                  {tour.title}
                </h1>
              </div>

              <div className="flex items-center gap-3">
                <WishlistButton tourId={tour.id} slug={tour.slug} />
              </div>
            </div>

            {/* Thumbnail Strip */}
            {count > 1 && (
              <div className="mt-4 flex gap-2 overflow-x-auto pt-1">
                {slides.map((slide, i) => (
                  <button
                    key={`thumb-${i}`}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Show slide ${i + 1}`}
                    className={`relative h-12 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      i === index ? "border-amber-400 scale-105" : "border-white/20 opacity-65 hover:opacity-100"
                    }`}
                  >
                    <Image src={slide.url} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full-Screen Lightbox Modal */}
      {lightboxOpen && slides[index] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Expanded tour photo gallery"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 p-4 backdrop-blur-xl"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-5 top-5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
          >
            Close ✕
          </button>
          <div className="relative h-[72vh] w-full max-w-5xl overflow-hidden rounded-2xl">
            <Image
              src={slides[index].url}
              alt={slides[index].alt || tour.title}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
          <p className="mt-3 text-sm text-white/80">
            {slides[index].alt || tour.title} ({index + 1} of {count})
          </p>
        </div>
      )}
    </section>
  );
}