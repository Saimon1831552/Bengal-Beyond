// backend/src/services/tour-detail.service.js
import db from '../config/db.js'; // adjust to your pool export

export async function getPublicTourBySlug(slug) {
  // 1. Core tour + destination + review summary
  const [tourRows] = await db.query(
    `SELECT 
      t.*,
      d.name AS destination_name,
      d.slug AS destination_slug,
      d.region AS destination_region,
      COALESCE(r.avg_rating, 0) AS avg_rating,
      COALESCE(r.review_count, 0) AS review_count
    FROM tours t
    LEFT JOIN destinations d ON t.destination_id = d.id
    LEFT JOIN (
      SELECT tour_id, ROUND(AVG(rating), 1) AS avg_rating, COUNT(*) AS review_count
      FROM tour_reviews
      WHERE status = 'published'
      GROUP BY tour_id
    ) r ON r.tour_id = t.id
    WHERE t.slug = ? AND t.status = 'published'
    LIMIT 1`,
    [slug]
  );

  const tour = tourRows[0];
  if (!tour) return null;

  const tourId = tour.id;

  // 2. Fetch all 10 page sections in parallel
  const [
    [gallery],
    [highlights],
    [packages],
    [seasonalPricing],
    [addons],
    [incExc],
    [itinerary],
    [whyBookWithUs],
    [faqs],
    [departures],
    [reviews],
    [relatedTours],
  ] = await Promise.all([
    // Hero & gallery images
    db.query(
      `SELECT id, title, media_url, alt_text, is_hero, sort_order
       FROM gallery_items
       WHERE tour_id = ? AND status = 'published'
       ORDER BY is_hero DESC, sort_order ASC`,
      [tourId]
    ),

    // Tour highlights
    db.query(
      `SELECT id, highlight_text, icon_name, sort_order
       FROM tour_highlights
       WHERE tour_id = ?
       ORDER BY sort_order ASC`,
      [tourId]
    ),

    // Tiered packages
    db.query(
      `SELECT id, name, slug, description, price_per_person, min_travelers, max_travelers, inclusions_json
       FROM tour_packages
       WHERE tour_id = ? AND status = 'active'
       ORDER BY price_per_person ASC`,
      [tourId]
    ),

    // Active seasonal offers / discounts
    db.query(
      `SELECT id, season_name, start_date, end_date, price_multiplier, fixed_override, description
       FROM tour_seasonal_pricing
       WHERE (tour_id = ? OR tour_id IS NULL)
         AND status = 'active'
         AND end_date >= CURDATE()
       ORDER BY start_date ASC`,
      [tourId]
    ),

    // Optional add-ons
    db.query(
      `SELECT id, name, description, price, pricing_type
       FROM tour_addons
       WHERE tour_id = ? AND is_active = 1`,
      [tourId]
    ),

    // Inclusions & exclusions
    db.query(
      `SELECT id, item_type, label, details, sort_order
       FROM tour_inclusions_exclusions
       WHERE tour_id = ?
       ORDER BY sort_order ASC`,
      [tourId]
    ),

    // Day-by-day itinerary
    db.query(
      `SELECT id, day_number, title, description, meals, accommodation_note
       FROM tour_itineraries
       WHERE tour_id = ?
       ORDER BY day_number ASC`,
      [tourId]
    ),

    // Why Book With Us (tour-specific first, then global)
    db.query(
      `SELECT id, tour_id, title, description, icon_name, sort_order
       FROM value_propositions
       WHERE (tour_id = ? OR tour_id IS NULL) AND status = 'published'
       ORDER BY (tour_id IS NULL) ASC, sort_order ASC`,
      [tourId]
    ),

    // FAQs (tour-specific first, then global)
    db.query(
      `SELECT id, tour_id, category, question, answer, sort_order
       FROM faqs
       WHERE (tour_id = ? OR tour_id IS NULL) AND status = 'published'
       ORDER BY (tour_id IS NULL) ASC, sort_order ASC`,
      [tourId]
    ),

    // Scheduled departures with real-time available seats (subtracting active seat holds)
    db.query(
      `SELECT 
        td.id,
        td.starts_at,
        td.ends_at,
        td.seat_capacity,
        td.seats_reserved,
        COALESCE(sh.held_seats, 0) AS seats_held,
        GREATEST(0, td.seat_capacity - td.seats_reserved - COALESCE(sh.held_seats, 0)) AS seats_available,
        COALESCE(td.price_override, ?) AS effective_price,
        td.status
      FROM tour_departures td
      LEFT JOIN (
        SELECT departure_id, SUM(seats_count) AS held_seats
        FROM seat_holds
        WHERE hold_status = 'active' AND expires_at > NOW()
        GROUP BY departure_id
      ) sh ON sh.departure_id = td.id
      WHERE td.tour_id = ?
        AND td.status = 'scheduled'
        AND td.starts_at >= NOW()
      ORDER BY td.starts_at ASC`,
      [tour.base_price, tourId]
    ),

    // Published traveler reviews
    db.query(
      `SELECT id, reviewer_name, rating, review_text, admin_reply, created_at
       FROM tour_reviews
       WHERE tour_id = ? AND status = 'published'
       ORDER BY created_at DESC
       LIMIT 20`,
      [tourId]
    ),

    // Related / More tours for bottom cards
    db.query(
      `SELECT 
        t.id, t.title, t.slug, t.summary, t.duration_days, t.tour_type,
        t.base_price, t.currency, t.cover_image_url,
        d.name AS destination_name,
        COALESCE(r.avg_rating, 0) AS avg_rating,
        COALESCE(r.review_count, 0) AS review_count
      FROM tours t
      LEFT JOIN destinations d ON t.destination_id = d.id
      LEFT JOIN (
        SELECT tour_id, ROUND(AVG(rating), 1) AS avg_rating, COUNT(*) AS review_count
        FROM tour_reviews
        WHERE status = 'published'
        GROUP BY tour_id
      ) r ON r.tour_id = t.id
      WHERE t.id != ? AND t.status = 'published'
      ORDER BY (t.destination_id = ?) DESC, t.is_featured DESC, t.sort_order ASC
      LIMIT 4`,
      [tourId, tour.destination_id]
    ),
  ]);

  // Fallback hero image if gallery_items has no rows yet
  const normalizedGallery =
    gallery.length > 0
      ? gallery
      : tour.cover_image_url
      ? [{ id: 0, title: tour.title, media_url: tour.cover_image_url, alt_text: tour.title, is_hero: 1 }]
      : [];

  // Safely parse inclusions_json on packages if stored as string
  const normalizedPackages = packages.map((pkg) => ({
    ...pkg,
    inclusions:
      typeof pkg.inclusions_json === 'string'
        ? JSON.parse(pkg.inclusions_json || '[]')
        : pkg.inclusions_json || [],
  }));

  return {
    tour,
    gallery: normalizedGallery,
    highlights,
    pricing: {
      base_price: Number(tour.base_price),
      currency: tour.currency,
      packages: normalizedPackages,
      seasonal_offers: seasonalPricing,
      addons,
    },
    inclusions: incExc.filter((item) => item.item_type === 'included'),
    exclusions: incExc.filter((item) => item.item_type === 'excluded'),
    itinerary,
    why_book_with_us: whyBookWithUs,
    faqs,
    departures,
    reviews,
    related_tours: relatedTours,
  };
}