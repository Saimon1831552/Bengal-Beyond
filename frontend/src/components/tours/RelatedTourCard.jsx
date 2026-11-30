"use client";
import Link from "next/link";
import Image from "@/components/ui/RemoteImage";
import TiltGlassCard from "@/components/tours/TiltGlassCard";
import { formatPrice } from "@/lib/format";

export default function RelatedTourCard({ tour, currency = "BDT", rate = 1 }) {
  const displayPrice =
    tour.price != null
      ? currency === "USD" && tour.currency === "BDT"
        ? formatPrice(Number(tour.price) / rate, "USD")
        : currency === "BDT" && tour.currency === "USD"
          ? formatPrice(Number(tour.price) * rate, "BDT")
          : formatPrice(Number(tour.price), tour.currency || currency)
      : null;

  return (
    <TiltGlassCard as="article" className="group overflow-hidden rounded-3xl border border-border/80 bg-white/85 shadow-sm backdrop-blur-md">
      <Link href={`/tours/${tour.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
          {tour.image ? (
            <Image
              src={tour.image}
              alt={tour.imageAlt || tour.title}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-white/60">
              {tour.destination}
            </div>
          )}
          <div className="absolute left-3 top-3 flex gap-1.5">
            <span className="glass-dark rounded-full px-3 py-1 text-xs font-semibold text-white">
              {tour.days} {tour.days === 1 ? "Day" : "Days"}
            </span>
          </div>
        </div>

        <div className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            {tour.destination || "Bangladesh"}
          </p>
          <h3 className="mt-1 line-clamp-2 font-display text-lg font-semibold text-primary transition-colors group-hover:text-accent">
            {tour.title}
          </h3>
          {tour.summary && (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">{tour.summary}</p>
          )}
          <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
            {displayPrice ? (
              <div>
                <span className="text-[11px] text-muted">Starting from</span>
                <p className="font-display text-base font-bold text-primary">{displayPrice}</p>
              </div>
            ) : (
              <span className="text-xs text-muted">Custom quote</span>
            )}
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary transition group-hover:bg-primary group-hover:text-white">
              Explore →
            </span>
          </div>
        </div>
      </Link>
    </TiltGlassCard>
  );
}