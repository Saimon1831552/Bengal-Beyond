// frontend/src/app/tours/[slug]/page.js
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import JsonLd from "@/components/seo/JsonLd";
import TourHeroSlider from "@/components/tours/TourHeroSlider";
import TourDetailClient from "@/components/tours/TourDetailClient";
import { sanitizeRichHtml } from "@/lib/sanitizeRichHtml";
import { buildMetadata } from "@/lib/seo";
import { tourJsonLd, faqJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import {
  getTour,
  getTours,
  getTourReviews,
  getTourDepartures,
  getSiteInfo,
} from "@/services/content";

export const revalidate = 60;

const stripHtml = (v) =>
  String(v || "")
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
    description: stripHtml(t.metaDescription || t.summary).slice(0, 160),
    path: `/tours/${t.slug}`,
    image: t.image,
    imageAlt: t.imageAlt || t.title,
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

export default async function TourDetailPage({ params }) {
  const { slug } = await params;
  const t = await getTour(slug);
  if (!t) notFound();

  const [reviews, deps, allTours, siteInfo] = await Promise.all([
    getTourReviews(t.id),
    getTourDepartures(t.id),
    getTours().catch(() => []),
    getSiteInfo().catch(() => ({})),
  ]);

  const { total, averageRating } = reviews.summary;

  const toSafeHtml = (val) => {
    if (!val || !String(val).trim()) return "";
    const cleaned = sanitizeRichHtml(val);
    if (cleaned && cleaned.trim()) return cleaned;
    // Fallback if stored as plain text without HTML tags
    return `<p>${String(val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n+/g, "<br />")}</p>`;
  };

  // 1. Sanitize all RichContentEditor HTML fields on the server for safe SSR
  const overviewHtml = toSafeHtml(t.description);
  const cancellationHtml = toSafeHtml(
    t.cancellationPolicy || t.cancellation_policy
  );
  const tripNotesHtml = toSafeHtml(t.tripNotes || t.trip_notes);

  const sanitizedTour = {
    ...t,
    itineraries: (t.itineraries || []).map((day) => ({
      ...day,
      descriptionHtml: sanitizeRichHtml(day.description || ""),
    })),
    packages: (t.packages || []).map((pkg) => ({
      ...pkg,
      descriptionHtml: pkg.description ? sanitizeRichHtml(pkg.description) : "",
    })),
  };

  // 2. Related tours (matching destination first, then featured, excluding current)
  const relatedTours = allTours
    .filter((item) => item.slug !== t.slug)
    .sort((a, b) => {
      const aMatch = a.destination === t.destination ? 1 : 0;
      const bMatch = b.destination === t.destination ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, 4);

  // 3. Deduplicated Hero Gallery Slides (cover image + gallery_items)
  const seenUrls = new Set();
  const heroSlides = [
    ...(t.image ? [{ url: t.image, alt: t.imageAlt || t.title }] : []),
    ...(Array.isArray(t.gallery)
      ? t.gallery.map((g) => ({
          url: typeof g === "string" ? g : g.media_url || g.url || g.image_url,
          alt: (typeof g === "object" && (g.alt_text || g.alt)) || t.title,
          caption: typeof g === "object" ? g.title : undefined,
        }))
      : []),
  ].filter((slide) => {
    if (!slide.url || seenUrls.has(slide.url)) return false;
    seenUrls.add(slide.url);
    return true;
  });

  // 4. Dynamic FAQs from DB (`faqs` table) with clean fallback
  const dbFaqs = Array.isArray(t.faqs) ? t.faqs : [];
  const resolvedFaqs =
    dbFaqs.length > 0
      ? dbFaqs.map((f) => ({
          id: f.id,
          category: f.category || "General",
          q: f.question,
          a: stripHtml(f.answer),
          answerHtml: sanitizeRichHtml(f.answer || ""),
        }))
      : [
          {
            id: "default-1",
            category: "Booking",
            q: "Can I reschedule or cancel my departure date?",
            a:
              stripHtml(t.cancellationPolicy) ||
              "Free date rescheduling up to 72 hours before departure, and full refunds on cancellations made at least 7 days prior.",
          },
        ];

  // 5. Structured JSON-LD for Google Rich Results
  const schemas = [
    tourJsonLd({
      ...t,
      hasUpcomingDepartures: deps.length > 0,
      rating: total ? { value: averageRating, count: total } : null,
    }),
    ...(resolvedFaqs.length > 0 ? [faqJsonLd(resolvedFaqs)] : []),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Tours", path: "/tours" },
      ...(t.destination && t.destinations?.[0]
        ? [{ name: t.destination, path: `/destinations/${t.destinations[0]}` }]
        : []),
      { name: t.title, path: `/tours/${t.slug}` },
    ]),
  ];

  return (
    <main className="bg-stone-50/70 pt-6">
      <Container>
        <TourHeroSlider
          tour={sanitizedTour}
          images={heroSlides}
          rating={{ total, averageRating }}
        />

        <TourDetailClient
          tour={sanitizedTour}
          overviewHtml={overviewHtml}
          cancellationHtml={cancellationHtml}
          tripNotesHtml={tripNotesHtml}
          highlights={t.highlights || []}
          inclusions={t.inclusions || []}
          exclusions={t.exclusions || []}
          whyBookWithUs={t.whyBookWithUs || []}
          seasonalOffers={t.seasonalOffers || []}
          addons={t.addons || []}
          faqs={resolvedFaqs}
          departures={deps}
          reviews={reviews}
          relatedTours={relatedTours}
          whatsappPhone={siteInfo?.phone || siteInfo?.contact_phone || ""}
        />
      </Container>

      <JsonLd data={schemas} />
    </main>
  );
}