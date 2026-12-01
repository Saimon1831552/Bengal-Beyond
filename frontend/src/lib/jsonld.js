import { siteConfig } from "@/config/site";
import { absoluteUrl } from "@/lib/seo";

const clean = (obj) => JSON.parse(JSON.stringify(obj)); // drops undefined / empty

export const organizationJsonLd = (info = {}) => {
  const safeInfo = info || {};
  const { contact, social } = siteConfig;
  const email = safeInfo.email || safeInfo.contact_email || safeInfo.support_email || contact?.email || undefined;
  const phone = safeInfo.phone || safeInfo.contact_phone || safeInfo.support_phone || contact?.phone || undefined;
  const street = safeInfo.address || contact?.address?.street || undefined;
  const city = safeInfo.city || contact?.address?.city || undefined;
  const country = safeInfo.country || contact?.address?.country || undefined;
  return clean({
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": absoluteUrl("/#organization"),
    name: safeInfo.site_name || siteConfig.name,
    url: siteConfig.url,
    logo: absoluteUrl("/icons/logo.png"),
    description: safeInfo.tagline || siteConfig.description,
    email,
    telephone: phone,
    address: city || street
      ? {
          "@type": "PostalAddress",
          streetAddress: street,
          addressLocality: city,
          addressCountry: country,
        }
      : undefined,
    sameAs: [
      safeInfo.facebook_url || social.facebook,
      safeInfo.instagram_url || social.instagram,
      safeInfo.youtube_url || social.youtube,
      safeInfo.x_url || social.x,
    ].filter(Boolean),
  });
};

export const websiteJsonLd = () =>
  clean({
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    url: siteConfig.url,
    name: siteConfig.name,
    inLanguage: siteConfig.language,
    publisher: { "@id": absoluteUrl("/#organization") },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: absoluteUrl("/tours?q={search_term_string}"),
      },
      "query-input": "required name=search_term_string",
    },
  });

export const breadcrumbJsonLd = (items) =>
  clean({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  });

export const destinationJsonLd = (d) =>
  clean({
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: d.name,
    description: d.summary,
    url: absoluteUrl(`/destinations/${d.slug}`),
    image: d.image ? absoluteUrl(d.image) : undefined,
    geo:
      d.lat != null && d.lng != null
        ? { "@type": "GeoCoordinates", latitude: d.lat, longitude: d.lng }
        : undefined,
    touristType: d.interests?.length ? d.interests : undefined,
    containedInPlace: { "@type": "Country", name: "Bangladesh" },
  });

// Only emit `offers` when a real price exists, so we never publish placeholder data
const stripHtml = (v) => String(v || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

export const tourJsonLd = (t) =>
  clean({
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: t.metaTitle || t.title,
    description: stripHtml(t.metaDescription || t.summary),
    url: absoluteUrl(`/tours/${t.slug}`),
    image: t.image
      ? {
          "@type": "ImageObject",
          url: absoluteUrl(t.image),
          caption: t.imageAlt || t.title,
        }
      : undefined,
    touristType: t.categories?.length ? t.categories : t.category,
    duration: t.days ? `P${t.days}D` : undefined,
    itinerary: t.itineraries?.length
      ? {
          "@type": "ItemList",
          numberOfItems: t.itineraries.length,
          itemListElement: t.itineraries.map((day, idx) => ({
            "@type": "ListItem",
            position: day.day_number || idx + 1,
            name: day.title,
            description: stripHtml(day.description),
          })),
        }
      : t.destinations?.map((slug) => ({
          "@type": "Place",
          name: slug.replace(/-/g, " "),
          url: absoluteUrl(`/destinations/${slug}`),
        })),
    provider: { "@id": absoluteUrl("/#organization") },
    offers:
      t.price != null
        ? {
            "@type": "Offer",
            price: Number(t.price).toFixed(2),
            priceCurrency: t.currency || "BDT",
            availability:
              t.hasUpcomingDepartures === false
                ? "https://schema.org/OutOfStock"
                : "https://schema.org/InStock",
            url: absoluteUrl(`/tours/${t.slug}`),
            seller: { "@id": absoluteUrl("/#organization") },
          }
        : undefined,
    aggregateRating: t.rating?.count
      ? {
          "@type": "AggregateRating",
          ratingValue: t.rating.value,
          reviewCount: t.rating.count,
          bestRating: 5,
          worstRating: 1,
        }
      : undefined,
  });

export const articleJsonLd = (p) =>
  clean({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    description: p.excerpt,
    keywords: p.keywords?.length ? p.keywords : undefined,
    image: p.image ? absoluteUrl(p.image) : undefined,
    datePublished: p.publishedAt,
    dateModified: p.updatedAt || p.publishedAt,
    author: { "@type": "Person", name: p.author || siteConfig.name },
    publisher: { "@id": absoluteUrl("/#organization") },
    mainEntityOfPage: absoluteUrl(`/blog/${p.slug}`),
  });

export const faqJsonLd = (faqs) =>
  clean({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  });