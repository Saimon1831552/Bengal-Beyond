const { pool } = require("../../config/db");

const SORTS = {
  newest: "t.created_at DESC, t.id DESC",
  price_asc: "t.base_price ASC, t.id ASC",
  price_desc: "t.base_price DESC, t.id DESC",
  duration_asc: "t.duration_days ASC, t.id ASC",
  duration_desc: "t.duration_days DESC, t.id DESC",
  title: "t.title ASC, t.id ASC",
};

function buildWhere(filters) {
  const clauses = ["t.status = 'published'", "t.deleted_at IS NULL"];
  const values = [];
  if (filters.q) {
    clauses.push("(t.title LIKE ? OR t.summary LIKE ? OR t.destination LIKE ?)");
    const term = `%${filters.q}%`;
    values.push(term, term, term);
  }
  if (filters.destination) { clauses.push("t.destination LIKE ?"); values.push(`%${filters.destination}%`); }
  if (filters.minDays !== undefined) { clauses.push("t.duration_days >= ?"); values.push(filters.minDays); }
  if (filters.maxDays !== undefined) { clauses.push("t.duration_days <= ?"); values.push(filters.maxDays); }
  if (filters.minPrice !== undefined) { clauses.push("t.base_price >= ?"); values.push(filters.minPrice); }
  if (filters.maxPrice !== undefined) { clauses.push("t.base_price <= ?"); values.push(filters.maxPrice); }
  return { sql: clauses.join(" AND "), values };
}

async function list(filters, { limit, offset }) {
  const where = buildWhere(filters);
  const orderBy = SORTS[filters.sort] || SORTS.newest;
  const [rows] = await pool.execute(
    `SELECT t.id, t.slug, t.title, t.summary, t.destination, t.duration_days,
            t.base_price, t.currency_code, t.cover_image_url, t.created_at, t.updated_at
       FROM tours t WHERE ${where.sql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
    [...where.values, limit, offset],
  );
  const [[count]] = await pool.execute(`SELECT COUNT(*) AS total FROM tours t WHERE ${where.sql}`, where.values);
  return { rows, total: Number(count.total) };
}

function parseJsonList(raw) {
  if (Array.isArray(raw)) return raw;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function findPublishedBySlug(slug) {
  const [rows] = await pool.execute(
    `SELECT t.id, t.slug, t.title, t.summary, t.description, t.destination,
            d.slug AS destination_slug,
            t.duration_days, t.base_price, t.currency_code,
            t.cover_image_url, t.cover_image_alt,
            t.tour_type, t.difficulty_level, t.min_group_size, t.max_group_size,
            t.meeting_point, t.drop_off_point, t.languages, t.best_season,
            t.cancellation_policy, t.trip_notes,
            t.meta_title, t.meta_description, t.focus_keywords,
            t.created_at, t.updated_at,
            (SELECT GROUP_CONCAT(DISTINCT c.name ORDER BY c.name SEPARATOR ', ')
                FROM tour_category_assignments ca
                JOIN tour_categories c ON c.id = ca.category_id AND c.status = 'active'
               WHERE ca.tour_id = t.id) AS categories,
            (SELECT GROUP_CONCAT(DISTINCT tg.name ORDER BY tg.name SEPARATOR ', ')
                FROM tour_tag_assignments ta
                JOIN tour_tags tg ON tg.id = ta.tag_id AND tg.status = 'active'
               WHERE ta.tour_id = t.id) AS tags
       FROM tours t
       LEFT JOIN destinations d ON d.id = t.destination_id AND d.status = 'published'
       WHERE t.slug = ? AND t.status = 'published' AND t.deleted_at IS NULL LIMIT 1`,
    [slug],
  );
  const tour = rows[0] || null;
  if (!tour) return null;

  const [
    [itineraries],
    [packages],
    [addons],
    [seasonalPricing],
    [gallery],
    [highlights],
    [incExc],
    [faqs],
  ] = await Promise.all([
    pool.execute(
      `SELECT id, day_number, title, description, meals, accommodation_note
         FROM tour_itineraries WHERE tour_id = ? ORDER BY day_number ASC, id ASC`,
      [tour.id]
    ),
    pool.execute(
      `SELECT id, name, slug, description, price_per_person, min_travelers, max_travelers, inclusions_json
         FROM tour_packages WHERE tour_id = ? AND status = 'active' ORDER BY price_per_person ASC, id ASC`,
      [tour.id]
    ),
    pool.execute(
      `SELECT id, name, description, price, pricing_mode
         FROM tour_addons WHERE tour_id = ? AND is_active = 1 ORDER BY id ASC`,
      [tour.id]
    ),
    pool.execute(
      `SELECT id, name, start_date, end_date, adjustment_type, adjustment_value
         FROM tour_seasonal_pricing
        WHERE (tour_id = ? OR tour_id IS NULL) AND status = 'active' AND end_date >= CURDATE()
        ORDER BY start_date ASC`,
      [tour.id]
    ),
    pool.execute(
      `SELECT id, title, media_url, alt_text, sort_order
         FROM gallery_items
        WHERE tour_id = ? AND status = 'published'
        ORDER BY sort_order ASC, id ASC`,
      [tour.id]
    ),
    pool.execute(
      `SELECT id, highlight_text, icon_name, sort_order
         FROM tour_highlights
        WHERE tour_id = ?
        ORDER BY sort_order ASC, id ASC`,
      [tour.id]
    ),
    pool.execute(
      `SELECT id, item_type, label, details, sort_order
         FROM tour_inclusions_exclusions
        WHERE tour_id = ?
        ORDER BY sort_order ASC, id ASC`,
      [tour.id]
    ),
    pool.execute(
      `SELECT id, category, question, answer, sort_order
         FROM faqs
        WHERE tour_id = ? AND status = 'published'
        ORDER BY sort_order ASC, id ASC`,
      [tour.id]
    ),
  ]);

  return {
    ...tour,
    itineraries,
    packages: packages.map((p) => ({ ...p, inclusions: parseJsonList(p.inclusions_json) })),
    addons,
    seasonal_pricing: seasonalPricing,
    gallery,
    highlights,
    inclusions: incExc.filter((item) => item.item_type === "included"),
    exclusions: incExc.filter((item) => item.item_type === "excluded"),
    faqs,
  };
}

module.exports = { list, findPublishedBySlug };