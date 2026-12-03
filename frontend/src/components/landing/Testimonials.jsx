"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Star, X } from "lucide-react";
import Image from "next/image";
import Container from "@/components/ui/Container";

const CARD_THEMES = [
  "border-[#DFE8DF] bg-[#EEF3EE]/90",
  "border-[#F5E4C8] bg-[#FDF3E3]/95",
  "border-[#DFE4F0] bg-[#EDF0F7]/90",
];

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function ReviewStars({ rating, size = "h-3.5 w-3.5" }) {
  return (
    <div className="flex items-center justify-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={`${size} ${
            index < rating
              ? "fill-[#F5B014] text-[#F5B014]"
              : "fill-stone-200 text-stone-200"
          }`}
        />
      ))}
    </div>
  );
}

export default function Testimonials({
  reviews = [],
  stats,
  leftPhotoUrl = "/Left_Side.png",
  rightPhotoUrl = "/Right_side.png",
}) {
  const [startIndex, setStartIndex] = useState(0);
  const [activeReview, setActiveReview] = useState(null);
  const items = (Array.isArray(reviews) ? reviews : [])
    .filter((review) => review && (review.text || review.review_text || review.comment))
    .map((review, index) => {
      const parsedRating = Number(review.rating);
      return {
        id: review.id ?? `review-${index}`,
        title: review.title || review.tourTitle || review.tour_title || "Traveller story",
        text: review.text || review.review_text || review.comment,
        name: review.name || review.reviewer_name || review.user_name || "Verified traveller",
        country: review.country || "",
        avatarUrl: review.avatar_url || "",
        rating: Number.isFinite(parsedRating)
          ? Math.max(0, Math.min(5, Math.round(parsedRating)))
          : 5,
      };
    });

  if (!items.length) return null;

  const averageRating = Number(stats?.averageRating);
  const displayedRating = Number.isFinite(averageRating) && averageRating > 0
    ? averageRating.toFixed(1)
    : (
        items.reduce((total, review) => total + review.rating, 0) / items.length
      ).toFixed(1);
  const reviewCount = Number(stats?.reviews) || items.length;
  const visibleReviews = Array.from(
    { length: Math.min(3, items.length) },
    (_, offset) => items[(startIndex + offset) % items.length],
  );
  const move = (direction) => {
    setStartIndex((current) => (current + direction + items.length) % items.length);
  };

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="relative overflow-hidden bg-[#FAF7F2] py-20 sm:py-28"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 700"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-50"
      >
        <circle cx="140" cy="110" r="190" stroke="#EAE2D6" strokeWidth="1.5" />
        <circle cx="140" cy="110" r="270" stroke="#EAE2D6" strokeWidth="1.5" />
        <circle cx="1310" cy="140" r="200" stroke="#EAE2D6" strokeWidth="1.5" />
        <circle cx="1310" cy="140" r="290" stroke="#EAE2D6" strokeWidth="1.5" />
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 top-14 hidden w-56 -rotate-6 border-[10px] border-white bg-white shadow-[0_20px_50px_rgba(0,0,0,0.12)] xl:block 2xl:left-4 2xl:w-64"
      >
        <Image
          src={leftPhotoUrl}
          alt=""
          width={512}
          height={640}
          className="h-64 w-full object-cover"
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 top-14 hidden w-56 rotate-6 border-[10px] border-white bg-white shadow-[0_20px_50px_rgba(0,0,0,0.12)] xl:block 2xl:right-4 2xl:w-64"
      >
        <Image
          src={rightPhotoUrl}
          alt=""
          width={512}
          height={640}
          className="h-64 w-full object-cover"
        />
      </div>

      <Container className="relative z-10">
        <header className="mx-auto max-w-3xl text-center">
          <p className="font-serif text-lg italic tracking-wide text-[#D48C1C] sm:text-xl">
            Loved by Travellers Worldwide
          </p>
          <h2
            id="testimonials-heading"
            className="mt-2 font-serif text-3xl font-extrabold leading-tight tracking-tight text-[#143D29] sm:text-5xl"
          >
            Real Journeys, Real Stories.
            <span className="mt-1 block text-[#D97724]">Real Traveller Experiences.</span>
          </h2>
          <p className="mt-3 text-sm text-stone-500 sm:text-base">
            Stories shared by travellers exploring Bangladesh with Bengal Beyond.
          </p>

          <div
            className="mx-auto mt-8 inline-flex items-center gap-3 rounded-2xl border border-stone-200/80 bg-white px-5 py-3 shadow-[0_6px_20px_rgba(0,0,0,0.04)]"
            aria-label={`Average rating ${displayedRating} out of 5 based on ${reviewCount} reviews`}
          >
            <span className="text-2xl font-bold text-stone-800">{displayedRating}</span>
            <span>
              <span className="flex items-center gap-0.5">
                {Array.from({ length: 5 }, (_, index) => (
                  <Star key={index} className="h-4 w-4 fill-[#F5B014] text-[#F5B014]" />
                ))}
              </span>
              <span className="mt-1 block text-left text-xs text-stone-500">
                Average rating · {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
              </span>
            </span>
          </div>
        </header>

        <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
          {visibleReviews.map((review, index) => {
            const isLong = review.text.length > 180;
            const preview = isLong ? `${review.text.slice(0, 180).trim()}…` : review.text;

            return (
              <article
                key={`${review.id}-${index}`}
                className={`group flex flex-col justify-between rounded-3xl border px-6 py-8 text-center shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl ${CARD_THEMES[index % CARD_THEMES.length]}`}
              >
                <div>
                  <div aria-hidden="true" className="mx-auto flex justify-center text-[#F5B014]">
                    <svg viewBox="0 0 32 24" fill="currentColor" className="h-6 w-7">
                      <path d="M13.2 0v11.4c0 6.8-4.2 11.1-10.7 12.6l-1.5-3.4c3.9-1.1 6-3.7 6.3-7.6H1.2V0h12zm17.6 0v11.4c0 6.8-4.2 11.1-10.7 12.6l-1.5-3.4c3.9-1.1 6-3.7 6.3-7.6h-6.1V0h12z" />
                    </svg>
                  </div>
                  <h3 className="mt-4 text-sm font-bold leading-snug text-stone-800 sm:text-[15px]">
                    {review.title}
                  </h3>
                  <p className="mt-3 text-xs leading-relaxed text-stone-600 sm:text-[13px]">
                    {preview}
                  </p>
                  {isLong && (
                    <button
                      type="button"
                      onClick={() => setActiveReview(review)}
                      className="mt-2 text-xs font-bold text-[#E66C2C] transition hover:text-[#c75418] hover:underline"
                    >
                      Read full review
                    </button>
                  )}
                </div>

                <div className="mt-6 pt-2">
                  <ReviewStars rating={review.rating} />
                  <div className="mt-3 flex flex-col items-center">
                    {review.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={review.avatarUrl}
                        alt=""
                        className="h-11 w-11 rounded-full border-2 border-white object-cover shadow-sm"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-[#143D29] text-xs font-bold text-white shadow-sm"
                      >
                        {getInitials(review.name)}
                      </div>
                    )}
                    <p className="mt-2 text-xs font-bold text-stone-900 sm:text-sm">{review.name}</p>
                    {review.country && <p className="text-[11px] text-stone-500">{review.country}</p>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {items.length > 3 && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="Previous testimonials"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 shadow-sm transition hover:-translate-x-0.5 hover:border-emerald-700 hover:text-emerald-800"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-1.5">
              {items.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStartIndex(index)}
                  aria-label={`Show testimonials starting with review ${index + 1}`}
                  aria-current={index === startIndex ? "true" : undefined}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    index === startIndex ? "w-6 bg-[#143D29]" : "w-2 bg-stone-300 hover:bg-stone-400"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label="Next testimonials"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 shadow-sm transition hover:translate-x-0.5 hover:border-emerald-700 hover:text-emerald-800"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </Container>

      {activeReview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          onClick={() => setActiveReview(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setActiveReview(null)}
              aria-label="Close full review"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-stone-600 transition hover:bg-stone-200"
            >
              <X className="h-4 w-4" />
            </button>
            <ReviewStars rating={activeReview.rating} size="h-4 w-4" />
            <h3 id="review-modal-title" className="mt-4 text-lg font-bold text-stone-900">
              {activeReview.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">{activeReview.text}</p>
            <div className="mt-6 border-t border-stone-100 pt-4">
              <p className="text-sm font-bold text-stone-900">{activeReview.name}</p>
              {activeReview.country && <p className="text-xs text-stone-500">{activeReview.country}</p>}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
