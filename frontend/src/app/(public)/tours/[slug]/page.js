import { notFound } from "next/navigation";
import Link from "next/link";
import Container from "@/components/ui/Container";
import Image from "@/components/ui/RemoteImage";
import Stars from "@/components/ui/Stars";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import WishlistButton from "@/components/tours/WishlistButton";
import { sanitizeRichHtml } from "@/lib/sanitizeRichHtml";
import { buildMetadata } from "@/lib/seo";
import { tourJsonLd } from "@/lib/jsonld";
import { formatDate, formatPrice } from "@/lib/format";
import { getTour, getTours, getTourReviews, getTourDepartures } from "@/services/content";

export const revalidate = 60;

const plainText = (html) =>
  String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export async function generateStaticParams() {
  try {
    return (await getTours()).map((t) => ({ slug: t.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const t = await getTour(slug);
  if (!t) return {};
  return buildMetadata({
    title: t.metaTitle || `${t.title} (${t.days} ${t.days === 1 ? "day" : "days"})`,
    description: plainText(t.metaDescription || t.summary).slice(0, 160),
    path: `/tours/${t.slug}`,
    image: t.image,
    keywords: [
      ...(t.focusKeywords || []),
      t.title,
      t.destination,
      ...(t.categories || []),
      ...(t.tags || []),
      "Bangladesh tour",
    ].filter(Boolean),
  });
}

export default async function TourPage({ params }) {
  const { slug } = await params;
  const t = await getTour(slug);
  if (!t) notFound();
  const [reviews, deps] = await Promise.all([getTourReviews(t.id), getTourDepartures(t.id)]);
  const { total, averageRating } = reviews.summary;
  const jsonLd = tourJsonLd({
    ...t,
    hasUpcomingDepartures: deps.length > 0,
    rating: total ? { value: averageRating, count: total } : null,
  });

  return (
    <main>
      <Container className="pt-6">
        <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Tours", path: "/tours" }, { name: t.title, path: `/tours/${t.slug}` }]} />
      </Container>

      <Container className="grid gap-10 py-6 lg:grid-cols-[1fr_340px]">
        <div>
          {t.image && (
            <div className="relative aspect-[16/9] overflow-hidden rounded-3xl">
              <Image src={t.image} alt={t.title} fill priority className="object-cover" />
            </div>
          )}

          <h1 className="mt-6 text-4xl text-primary md:text-5xl">{t.title}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            <span className="font-semibold text-primary">{t.days} {t.days === 1 ? "day" : "days"}</span>
            {t.destination && <span>{t.destination}</span>}
            {t.categories.map((category) => (
              <Link
                key={category}
                href={`/tours?q=${encodeURIComponent(category)}`}
                className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary hover:bg-primary/20"
              >
                {category}
              </Link>
            ))}
            {t.tags.map((tag) => (
              <Link
                key={tag}
                href={`/tours?q=${encodeURIComponent(tag)}`}
                className="hover:text-primary hover:underline"
              >
                #{tag}
              </Link>
            ))}
            {total > 0 && (
              <a href="#reviews" className="flex items-center gap-2 text-primary">
                <Stars value={averageRating} /> {averageRating} ({total})
              </a>
            )}
          </div>

          {t.summary && <p className="mt-5 text-lg leading-relaxed text-foreground/85">{t.summary}</p>}

          {t.description && (
            <section className="mt-6">
              <h2 className="text-2xl font-semibold text-primary">Overview</h2>
              <div
                className="blog-prose mt-3 text-foreground/85"
                dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(t.description) }}
              />
            </section>
          )}

          {/* Day-by-Day Itinerary */}
          {t.itineraries?.length > 0 && (
            <section className="mt-10">
              <h2 className="text-2xl font-semibold text-primary">Day-by-day itinerary</h2>
              <ol className="mt-4 space-y-4">
                {t.itineraries.map((day) => (
                  <li key={day.id} className="rounded-2xl border border-border bg-white p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-primary px-3 py-0.5 text-xs font-semibold text-white">
                        Day {day.day_number}
                      </span>
                      <h3 className="text-lg font-semibold text-primary">{day.title}</h3>
                    </div>
                    <div
                      className="blog-prose mt-2 text-sm leading-relaxed text-foreground/80"
                      dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(day.description) }}
                    />
                    {(day.meals || day.accommodation_note) && (
                      <div className="mt-3 flex flex-wrap gap-4 border-t border-border/70 pt-3 text-xs text-muted">
                        {day.meals && <span><strong className="text-primary">Meals:</strong> {day.meals}</span>}
                        {day.accommodation_note && <span><strong className="text-primary">Stay:</strong> {day.accommodation_note}</span>}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Tour Packages */}
          {t.packages?.length > 0 && (
            <section className="mt-10">
              <h2 className="text-2xl font-semibold text-primary">Tour packages</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {t.packages.map((pkg) => (
                  <div key={pkg.id} className="flex flex-col justify-between rounded-2xl border border-border bg-white p-5">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg font-semibold text-primary">{pkg.name}</h3>
                        <span className="text-base font-bold text-primary">
                          {formatPrice(Number(pkg.price_per_person), t.currency)}
                          <span className="block text-right text-[11px] font-normal text-muted">per person</span>
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted">
                        Travelers: {pkg.min_travelers}{pkg.max_travelers ? `–${pkg.max_travelers}` : "+"}
                      </p>
                      {pkg.description && (
                        <div
                          className="blog-prose mt-2 text-sm text-foreground/80"
                          dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(pkg.description) }}
                        />
                      )}
                      {pkg.inclusions?.length > 0 && (
                        <ul className="mt-3 space-y-1 border-t border-border/70 pt-3 text-xs text-foreground/85">
                          {pkg.inclusions.map((inc, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="font-bold text-accent">✓</span>
                              <span>{inc}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Optional Add-ons */}
          {t.addons?.length > 0 && (
            <section className="mt-10">
              <h2 className="text-2xl font-semibold text-primary">Optional add-ons &amp; extras</h2>
              <ul className="mt-4 divide-y divide-border rounded-2xl border border-border bg-white px-5">
                {t.addons.map((addon) => (
                  <li key={addon.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div>
                      <p className="font-semibold text-primary">{addon.name}</p>
                      {addon.description && <p className="text-xs text-muted">{addon.description}</p>}
                    </div>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                      +{formatPrice(Number(addon.price), t.currency)}{" "}
                      {addon.pricing_mode === "per_person" ? "/ person" : "/ booking"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Cancellation Policy */}
          {t.cancellationPolicy && (
            <section className="mt-10">
              <h2 className="text-2xl font-semibold text-primary">Cancellation policy</h2>
              <div
                className="blog-prose mt-3 text-foreground/80"
                dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(t.cancellationPolicy) }}
              />
            </section>
          )}

          {t.destinations.length > 0 && (
            <p className="mt-8 text-sm">
              Destinations:{" "}
              {t.destinations.map((s) => (
                <Link key={s} href={`/destinations/${s}`} className="mr-2 font-semibold text-accent underline">
                  {s.replace(/-/g, " ")}
                </Link>
              ))}
            </p>
          )}
        </div>

        <aside className="h-fit space-y-5 rounded-3xl border border-border bg-white p-6 lg:sticky lg:top-24">
          {t.price != null && (
            <p>
              <span className="text-sm text-muted">From</span><br />
              <span className="font-display text-3xl font-semibold text-primary">{formatPrice(t.price, t.currency)}</span>{" "}
              <span className="text-sm text-muted">per person</span>
            </p>
          )}

          {t.seasonalPricing?.length > 0 && (
            <div className="rounded-2xl bg-gold/15 p-3 text-xs text-primary">
              <p className="font-semibold">Seasonal rates apply</p>
              <ul className="mt-1 space-y-1 text-foreground/80">
                {t.seasonalPricing.map((sp) => (
                  <li key={sp.id}>
                    {sp.name}: {formatDate(sp.start_date)} – {formatDate(sp.end_date)} (
                    {sp.adjustment_type === "percentage"
                      ? `${Number(sp.adjustment_value) > 0 ? "+" : ""}${sp.adjustment_value}%`
                      : `${Number(sp.adjustment_value) > 0 ? "+" : ""}${formatPrice(Number(sp.adjustment_value), t.currency)}`}
                    )
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted">Upcoming departures</h2>
            {deps.length ? (
              <ul className="mt-2 space-y-1.5 text-sm">
                {deps.map((d) => (
                  <li key={d.id} className="flex items-center justify-between">
                    <span>{formatDate(d.starts_at)}</span>
                    <span className="text-muted">
                      {d.price_override != null ? `${formatPrice(Number(d.price_override), t.currency)} · ` : ""}
                      {d.seats_available} seats
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">
                No departures scheduled yet. <Link href="/contact" className="font-semibold text-primary underline">Ask us</Link>.
              </p>
            )}
          </div>

          {deps.length > 0
            ? <Link href={`/booking?tour=${t.slug}`} rel="nofollow" className="btn-gold block rounded-full px-6 py-3 text-center font-semibold">Book this tour</Link>
            : <Link href="/contact" className="btn-gold block rounded-full px-6 py-3 text-center font-semibold">Enquire about dates</Link>}

          <WishlistButton tourId={t.id} slug={t.slug} />
        </aside>
      </Container>

      <Container as="section" id="reviews" className="max-w-3xl py-10">
        {total === 0 ? (
          <p className="mt-3 text-muted">No reviews yet. Reviews come from travellers who completed this tour.</p>
        ) : (
          <>
            <p className="mt-3 flex items-center gap-3">
              <Stars value={averageRating} className="text-xl" />
              <span className="font-semibold text-primary">{averageRating} / 5</span>
              <span className="text-sm text-muted">from {total} review{total === 1 ? "" : "s"}</span>
            </p>
            <ul className="mt-6 space-y-5">
              {reviews.items.map((r) => (
                <li key={r.id} className="rounded-2xl border border-border bg-white p-5">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-primary">{r.reviewerName.split(" ")[0]}</p>
                    <Stars value={r.rating} />
                  </div>
                  {r.reviewText && <p className="mt-2 whitespace-pre-line text-sm text-foreground/80">{r.reviewText}</p>}
                  {r.adminReply && (
                    <p className="mt-3 rounded-xl bg-accent/10 p-3 text-sm">
                      <strong>Reply from Bengal Beyond:</strong> {r.adminReply}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-muted">{formatDate(r.createdAt)}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </Container>
      <JsonLd data={jsonLd} />
    </main>
  );
}