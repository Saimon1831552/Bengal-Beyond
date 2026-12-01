const { z } = require("zod");
const { idParams, paginationQuery } = require("../../validators/common");

const slug = z.string().trim().min(1).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens.");
const money = z.coerce.number().finite().min(0).max(9999999999.99);

const tourFields = {
  slug: slug.optional(),
  title: z.string().trim().min(2).max(200),
  summary: z.string().trim().max(500).nullable().optional(),
  description: z.string().trim().max(100000).nullable().optional(),
  destination: z.string().trim().min(1).max(160),
  duration_days: z.coerce.number().int().min(1).max(365),
  base_price: money,
  currency_code: z.string().trim().length(3).transform((v) => v.toUpperCase()).default("USD"),
  cover_image_url: z.string().trim().url().max(1024).nullable().optional(),
  cover_image_alt: z.string().trim().max(255).nullable().optional(),
  cancellation_policy: z.string().trim().max(20000).nullable().optional(),
  trip_notes: z.string().trim().max(50000).nullable().optional(),
  meta_title: z.string().trim().max(255).nullable().optional(),
  meta_description: z.string().trim().max(500).nullable().optional(),
  focus_keywords: z.string().trim().max(500).nullable().optional(),
};

const createTourBody = z.object(tourFields).strict();
const updateTourBody = z.object({
  slug: slug.optional(),
  title: tourFields.title.optional(),
  summary: tourFields.summary,
  description: tourFields.description,
  destination: tourFields.destination.optional(),
  duration_days: tourFields.duration_days.optional(),
  base_price: tourFields.base_price.optional(),
  currency_code: tourFields.currency_code.optional(),
  cover_image_url: tourFields.cover_image_url,
  cover_image_alt: tourFields.cover_image_alt,
  cancellation_policy: tourFields.cancellation_policy,
  trip_notes: tourFields.trip_notes,
  meta_title: tourFields.meta_title,
  meta_description: tourFields.meta_description,
  focus_keywords: tourFields.focus_keywords,
}).strict().refine((v) => Object.keys(v).length > 0, { message: "Provide at least one field to update." });
const statusBody = z.object({ status: z.enum(["draft", "published", "unpublished", "archived"]) }).strict();
const listQuery = paginationQuery.extend({
  q: z.string().trim().max(120).optional(),
  status: z.enum(["draft", "published", "unpublished", "archived"]).optional(),
}).strict();

module.exports = { idParams, createTourBody, updateTourBody, statusBody, listQuery };
