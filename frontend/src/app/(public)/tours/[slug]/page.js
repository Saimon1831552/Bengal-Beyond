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

  // Sanitize RichContentEditor HTML on the server for safe SSR indexing
  const overviewHtml = t.description ? sanitizeRichHtml(t.description) : "";
  const cancellationHtml = t.cancellationPolicy ? sanitizeRichHtml(t.cancellationPolicy) : "";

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

  // Related tours matching destination or category first, excluding current slug
  const relatedTours = allTours
    .filter((item) => item.slug !== t.slug)
    .sort((a, b) => {
      const aMatch = a.destination === t.destination ? 1 : 0;
      const bMatch = b.destination === t.destination ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, 3);

  // Build hero gallery slides (cover image + any additional tour media)
  const heroSlides = [
    ...(t.image ? [{ url: t.image, alt: t.imageAlt || t.title }] : []),
    ...(Array.isArray(t.gallery)
      ? t.gallery.map((g) => ({
          url: typeof g === "string" ? g : g.url || g.image_url,
          alt: (typeof g === "object" && g.alt) || t.title,
        }))
      : []),
  ].filter((s) => Boolean(s.url));

  const faqSchemaItems = [
    {
      q: `What is included in the ${t.title} price?`,
      a: "Your booking includes a dedicated English-speaking local guide, private air-conditioned transport, all listed monument or forest entry permits, and bottled drinking water.",
    },
    {
      q: "Can I reschedule or cancel my departure date?",
      a:
        stripHtml(t.cancellationPolicy) ||
        "Yes—enjoy free date rescheduling up to 72 hours before departure, and full refunds on cancellations made at least 7 days prior.",
    },
    {
      q: `Is ${t.title} suitable for families and first-time visitors to Bangladesh?`,
      a: "Yes. Our itineraries are privately paced with vetted hygienic dining, door-to-door transfers, and 24/7 WhatsApp concierge support.",
    },
    {
      q: "Do I need to pay the full amount online today?",
      a: "You can reserve your departure date immediately without upfront payment and confirm with our travel desk before your trip.",
    },
  ];

  const schemas = [
    tourJsonLd({
      ...t,
      hasUpcomingDepartures: deps.length > 0,
      rating: total ? { value: averageRating, count: total } : null,
    }),
    faqJsonLd(faqSchemaItems),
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