// backend/src/routes/admin-tour-details.routes.js
const express = require("express");
const { pool } = require("../config/db");

const router = express.Router();

/**
 * 1. UPDATE TOUR METADATA, QUICK VIEW & TRIP NOTES
 * PATCH /api/admin/tours/:tourId/details
 */
router.patch("/:tourId/details", async (req, res, next) => {
  try {
    const { tourId } = req.params;
    const {
      summary,
      description,
      tour_type,
      difficulty_level,
      min_group_size,
      max_group_size,
      meeting_point,
      drop_off_point,
      languages,
      best_season,
      cancellation_policy,
      trip_notes,
      is_featured,
      sort_order,
    } = req.body;

    await pool.query(
      `UPDATE tours SET
        summary = COALESCE(?, summary),
        description = COALESCE(?, description),
        tour_type = COALESCE(?, tour_type),
        difficulty_level = COALESCE(?, difficulty_level),
        min_group_size = COALESCE(?, min_group_size),
        max_group_size = COALESCE(?, max_group_size),
        meeting_point = ?,
        drop_off_point = ?,
        languages = COALESCE(?, languages),
        best_season = COALESCE(?, best_season),
        cancellation_policy = ?,
        trip_notes = ?,
        is_featured = COALESCE(?, is_featured),
        sort_order = COALESCE(?, sort_order)
      WHERE id = ?`,
      [
        summary ?? null,
        description ?? null,
        tour_type,
        difficulty_level,
        min_group_size,
        max_group_size,
        meeting_point ?? null,
        drop_off_point ?? null,
        languages,
        best_season,
        cancellation_policy ?? null,
        trip_notes ?? null,
        is_featured,
        sort_order,
        tourId,
      ]
    );

    res.json({ success: true, message: "Tour details updated." });
  } catch (err) {
    next(err);
  }
});

/**
 * 2. TOUR HIGHLIGHTS CRUD
 */
router.get("/:tourId/highlights", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM tour_highlights WHERE tour_id = ? ORDER BY sort_order ASC, id ASC",
      [req.params.tourId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

router.post("/:tourId/highlights", async (req, res, next) => {
  try {
    const { highlight_text, icon_name = "Sparkles", sort_order = 0 } = req.body;
    const [result] = await pool.query(
      "INSERT INTO tour_highlights (tour_id, highlight_text, icon_name, sort_order) VALUES (?, ?, ?, ?)",
      [req.params.tourId, highlight_text, icon_name, sort_order]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) {
    next(err);
  }
});

router.delete("/:tourId/highlights/:id", async (req, res, next) => {
  try {
    await pool.query(
      "DELETE FROM tour_highlights WHERE id = ? AND tour_id = ?",
      [req.params.id, req.params.tourId]
    );
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

/**
 * 3. INCLUSIONS & EXCLUSIONS CRUD
 */
router.get("/:tourId/inclusions-exclusions", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM tour_inclusions_exclusions WHERE tour_id = ? ORDER BY item_type ASC, sort_order ASC",
      [req.params.tourId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

router.post("/:tourId/inclusions-exclusions", async (req, res, next) => {
  try {
    const { item_type = "included", label, details = null, sort_order = 0 } = req.body;
    const [result] = await pool.query(
      "INSERT INTO tour_inclusions_exclusions (tour_id, item_type, label, details, sort_order) VALUES (?, ?, ?, ?, ?)",
      [req.params.tourId, item_type, label, details, sort_order]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) {
    next(err);
  }
});

router.delete("/:tourId/inclusions-exclusions/:id", async (req, res, next) => {
  try {
    await pool.query(
      "DELETE FROM tour_inclusions_exclusions WHERE id = ? AND tour_id = ?",
      [req.params.id, req.params.tourId]
    );
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

/**
 * 4. TOUR GALLERY SLIDES CRUD
 */
router.get("/:tourId/gallery", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM gallery_items WHERE tour_id = ? ORDER BY sort_order ASC, id ASC",
      [req.params.tourId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

router.post("/:tourId/gallery", async (req, res, next) => {
  try {
    const {
      title = "",
      media_url,
      alt_text = "",
      sort_order = 0,
    } = req.body;
    const [result] = await pool.query(
      `INSERT INTO gallery_items (tour_id, title, media_url, alt_text, sort_order, status)
       VALUES (?, ?, ?, ?, ?, 'published')`,
      [req.params.tourId, title, media_url, alt_text, sort_order]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) {
    next(err);
  }
});

router.delete("/:tourId/gallery/:id", async (req, res, next) => {
  try {
    await pool.query(
      "DELETE FROM gallery_items WHERE id = ? AND tour_id = ?",
      [req.params.id, req.params.tourId]
    );
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

/**
 * 5. TOUR-SPECIFIC FAQS CRUD
 */
router.get("/:tourId/faqs", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM faqs WHERE tour_id = ? ORDER BY sort_order ASC, id ASC",
      [req.params.tourId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

router.post("/:tourId/faqs", async (req, res, next) => {
  try {
    const { category = "General", question, answer, sort_order = 0 } = req.body;
    const [result] = await pool.query(
      `INSERT INTO faqs (tour_id, category, question, answer, sort_order, status)
       VALUES (?, ?, ?, ?, ?, 'published')`,
      [req.params.tourId, category, question, answer, sort_order]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) {
    next(err);
  }
});

router.delete("/:tourId/faqs/:id", async (req, res, next) => {
  try {
    await pool.query("DELETE FROM faqs WHERE id = ? AND tour_id = ?", [
      req.params.id,
      req.params.tourId,
    ]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;