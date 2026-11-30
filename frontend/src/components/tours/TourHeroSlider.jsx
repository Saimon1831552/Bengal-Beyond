"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
  Star,
  Share2,
  Heart,
  Expand,
  X,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";

export default function TourHeroSlider({ tour, images = [], rating = {} }) {
  const slides =
    images.length > 0
      ? images
      : [
          {
            url: "/images/placeholder-bangladesh.jpg",
            alt: tour?.title || "Bengal Beyond Tour",
          },
        ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const totalSlides = slides.length;

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  // 3.5-second auto-slide timer
  useEffect(() => {
    if (totalSlides <= 1 || isPaused || lightboxOpen) return;
    const timer = setInterval(goNext, 3500);
    return () => clearInterval(timer);
  }, [totalSlides, isPaused, lightboxOpen, goNext]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev]);

  // Subtle 3D mouse perspective tilt
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 4).toFixed(2)),
      rotateY: Number((x * 5).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setIsPaused(false);
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: tour.title,
          text: tour.summary,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      // User canceled share sheet
    }
  };

  return (
    <>
      <section
        aria-label="Tour Gallery"
        className="relative mb-8 select-none"
        style={{ perspective: "1400px" }}
        onMouseEnter={() => setIsPaused(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {/* Main 3D Stage */}
        <div
          className="relative h-[420px] sm:h-[500px] lg:h-[560px] w-full overflow-hidden rounded-3xl bg-stone-900 shadow-2xl transition-transform duration-300 ease-out"
          style={{
            transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          {slides.map((slide, idx) => {
            const isActive = idx === currentIndex;
            const isPrev =
              idx === (currentIndex - 1 + totalSlides) % totalSlides;

            return (
              <div
                key={`${slide.url}-${idx}`}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-all duration-700 ease-out ${
                  isActive
                    ? "z-10 opacity-100 scale-100 translate-x-0"
                    : isPrev
                    ? "z-0 opacity-0 scale-105 -translate-x-8"
                    : "z-0 opacity-0 scale-105 translate-x-8"
                }`}
              >
                <img
                  src={slide.url}
                  alt={slide.alt || tour.title}
                  className={`h-full w-full object-cover transition-transform duration-[4500ms] ease-linear ${
                    isActive && !isPaused ? "scale-105" : "scale-100"
                  }`}
                />
                {/* Multi-layered cinematic gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/30 to-stone-950/20" />
              </div>
            );
          })}

          {/* Top Bar: Destination Pill + Glass Action Buttons */}
          <div className="absolute top-5 left-5 right-5 z-20 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {tour.destination && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-md shadow-sm">
                  <MapPin className="h-3.5 w-3.5 text-emerald-300" />
                  {tour.destination}, Bangladesh
                </span>
              )}
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-950/55 px-3.5 py-1.5 text-xs font-medium text-emerald-200 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                Verified Local Experience
              </span>
            </div>

            <div className="flex items-center gap-2">
              {totalSlides > 1 && (
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? "Play slideshow" : "Pause slideshow"}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25"
                >
                  {isPaused ? (
                    <Play className="h-4 w-4" />
                  ) : (
                    <Pause className="h-4 w-4" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setSaved((s) => !s)}
                aria-label="Save tour"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25"
              >
                <Heart
                  className={`h-4 w-4 transition ${
                    saved ? "fill-rose-500 text-rose-500" : "text-white"
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={handleShare}
                aria-label="Share tour"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 h-10 text-xs font-medium text-white backdrop-blur-md transition hover:bg-white/25"
              >
                <Share2 className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {copied ? "Link Copied!" : "Share"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-stone-950/50 px-3.5 h-10 text-xs font-medium text-white backdrop-blur-md transition hover:bg-stone-950/75"
              >
                <Expand className="h-4 w-4" />
                <span>
                  {currentIndex + 1}/{totalSlides}
                </span>
              </button>
            </div>
          </div>

          {/* Left / Right 3D Glass Arrows */}
          {totalSlides > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="absolute left-4 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:scale-105 hover:bg-white/30"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="absolute right-4 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:scale-105 hover:bg-white/30"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Bottom Glassmorphic Title + Rating Overlay */}
          <div className="absolute bottom-5 left-5 right-5 z-20 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-3xl rounded-2xl border border-white/20 bg-stone-950/45 p-5 backdrop-blur-md shadow-xl">
              <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-stone-200">
                <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {rating?.total > 0
                    ? `${Number(rating.averageRating).toFixed(1)} (${rating.total} reviews)`
                    : "New Guided Experience"}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-emerald-300" />
                  {tour.days} {tour.days === 1 ? "Day" : "Days"}
                </span>
                {slides[currentIndex]?.caption && (
                  <>
                    <span>•</span>
                    <span className="text-stone-300 italic">
                      {slides[currentIndex].caption}
                    </span>
                  </>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
                {tour.title}
              </h1>

              {tour.summary && (
                <p className="mt-2 line-clamp-2 text-sm sm:text-base text-stone-200/90">
                  {tour.summary}
                </p>
              )}
            </div>

            {/* Progress Dots */}
            {totalSlides > 1 && (
              <div className="flex items-center gap-1.5 self-start lg:self-end rounded-full border border-white/15 bg-stone-950/50 px-3 py-2 backdrop-blur-md">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Go to image ${idx + 1}`}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === currentIndex
                        ? "w-7 bg-emerald-400"
                        : "w-2 bg-white/45 hover:bg-white/75"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Thumbnail Filmstrip */}
        {totalSlides > 1 && (
          <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
            {slides.map((slide, idx) => (
              <button
                key={`thumb-${idx}`}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`relative h-16 w-24 sm:h-20 sm:w-32 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                  idx === currentIndex
                    ? "border-emerald-600 ring-2 ring-emerald-500/30 scale-[1.02]"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={slide.url}
                  alt={slide.alt || `Slide ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/95 p-4 backdrop-blur-lg"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close gallery"
            className="absolute top-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>

          <div
            className="relative max-h-[85vh] max-w-5xl overflow-hidden rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={slides[currentIndex].url}
              alt={slides[currentIndex].alt || tour.title}
              className="max-h-[80vh] w-auto object-contain"
            />
            <div className="mt-3 flex items-center justify-between text-sm text-stone-300">
              <span>{slides[currentIndex].alt || tour.title}</span>
              <span>
                {currentIndex + 1} / {totalSlides}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}