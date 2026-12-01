"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Trash2,
  Save,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
  Star,
  MessageSquareReply,
} from "lucide-react";
import api from "@/lib/axios";
import { errMsg } from "@/lib/errors";
import RichContentEditor from "@/components/admin/RichContentEditor";

export default function AdminTourRichSections({
  tourId,
  initialTour = {},
  onSaved,
}) {
  const [activeTab, setActiveTab] = useState("overview");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  // Core Tour Fields (Overview, Quick View, Trip Notes)
  const [details, setDetails] = useState({
    summary: initialTour.summary || "",
    description: initialTour.description || "",
    tour_type: initialTour.tour_type || "private_or_group",
    difficulty_level: initialTour.difficulty_level || "easy",
    min_group_size: initialTour.min_group_size || 1,
    max_group_size: initialTour.max_group_size || 15,
    meeting_point: initialTour.meeting_point || "",
    drop_off_point: initialTour.drop_off_point || "",
    languages: initialTour.languages || "English, Bengali",
    best_season: initialTour.best_season || "October – March",
    cancellation_policy: initialTour.cancellation_policy || "",
    trip_notes: initialTour.trip_notes || "",
    is_featured: initialTour.is_featured ? 1 : 0,
  });

  // Highlights
  const [highlights, setHighlights] = useState([]);
  const [newHighlight, setNewHighlight] = useState("");

  // Itinerary
  const [itineraries, setItineraries] = useState([]);
  const [dayForm, setDayForm] = useState({
    day_number: 1,
    title: "",
    description: "",
    meals: "",
    accommodation_note: "",
  });

  // Pricing (Packages & Seasonal Offers)
  const [packages, setPackages] = useState([]);
  const [seasonal, setSeasonal] = useState([]);
  const [pkgForm, setPkgForm] = useState({
    name: "",
    description: "",
    price_per_person: "",
    min_travelers: 1,
    max_travelers: 15,
    inclusionsText: "",
  });
  const [seasonForm, setSeasonForm] = useState({
    name: "",
    start_date: "",
    end_date: "",
    adjustment_type: "percentage",
    adjustment_value: "",
  });

  // Inclusions & Exclusions
  const [incExc, setIncExc] = useState([]);
  const [newIncLabel, setNewIncLabel] = useState("");
  const [newIncType, setNewIncType] = useState("included");

  // Reviews
  const [reviews, setReviews] = useState([]);
  const [replyDrafts, setReplyDrafts] = useState({});

  // Gallery Slides
  const [gallery, setGallery] = useState([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageAlt, setNewImageAlt] = useState("");

  // FAQs
  const [faqs, setFaqs] = useState([]);
  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");

  const notify = (type, text) => {
    setMsg({ type, text });
    if (type === "ok") {
      setTimeout(() => setMsg({ type: "", text: "" }), 3000);
    }
  };

  const fetchCollections = useCallback(async () => {
    if (!tourId) return null;
    const [hRes, itRes, pkgRes, seasonRes, ieRes, rvRes, gRes, fRes] =
      await Promise.all([
        api.get(`/admin/tours/${tourId}/highlights`),
        api.get(`/admin/itineraries?tour_id=${tourId}`),
        api.get(`/admin/packages?tour_id=${tourId}`),
        api.get(`/admin/seasonal-pricing?tour_id=${tourId}`),
        api.get(`/admin/tours/${tourId}/inclusions-exclusions`),
        api.get(`/admin/reviews?tour_id=${tourId}&limit=50`),
        api.get(`/admin/tours/${tourId}/gallery`),
        api.get(`/admin/tours/${tourId}/faqs`),
      ]);
    return {
      highlights: hRes.data?.data || [],
      itineraries: itRes.data?.data || [],
      packages: pkgRes.data?.data || [],
      seasonal: seasonRes.data?.data || [],
      inclusionsExclusions: ieRes.data?.data || [],
      reviews: rvRes.data?.data || [],
      gallery: gRes.data?.data || [],
      faqs: fRes.data?.data || [],
    };
  }, [tourId]);

  const applyCollections = useCallback((collections) => {
    if (!collections) return;
    setHighlights(collections.highlights);
    setItineraries(collections.itineraries);
    setDayForm((prev) => ({
      ...prev,
      day_number: collections.itineraries.length + 1,
    }));
    setPackages(collections.packages);
    setSeasonal(collections.seasonal);
    setIncExc(collections.inclusionsExclusions);
    setReviews(collections.reviews);
    setReplyDrafts(
      Object.fromEntries(
        collections.reviews.map((review) => [review.id, review.adminReply || ""])
      )
    );
    setGallery(collections.gallery);
    setFaqs(collections.faqs);
  }, []);

  const refreshCollections = useCallback(async () => {
    applyCollections(await fetchCollections());
  }, [applyCollections, fetchCollections]);

  useEffect(() => {
    let active = true;
    fetchCollections()
      .then((collections) => {
        if (active) applyCollections(collections);
      })
      .catch((err) => {
        if (active) setMsg({ type: "error", text: errMsg(err) });
      });
    return () => {
      active = false;
    };
  }, [applyCollections, fetchCollections]);

  const saveTourDetails = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: "", text: "" });
    try {
      await api.patch(`/admin/tours/${tourId}/details`, details);
      notify("ok", "Changes saved.");
      if (onSaved) onSaved();
    } catch (err) {
      notify("error", errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  // Highlights handlers
  const addHighlight = async () => {
    if (!newHighlight.trim()) return;
    try {
      await api.post(`/admin/tours/${tourId}/highlights`, {
        highlight_text: newHighlight.trim(),
        sort_order: highlights.length + 1,
      });
      setNewHighlight("");
      await refreshCollections();
      notify("ok", "Highlight added.");
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const deleteHighlight = async (id) => {
    try {
      await api.delete(`/admin/tours/${tourId}/highlights/${id}`);
      await refreshCollections();
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  // Itinerary handlers
  const addItineraryDay = async (e) => {
    e.preventDefault();
    if (!dayForm.title.trim()) return;
    try {
      await api.post("/admin/itineraries", { ...dayForm, tour_id: tourId });
      setDayForm({
        day_number: itineraries.length + 2,
        title: "",
        description: "",
        meals: "",
        accommodation_note: "",
      });
      await refreshCollections();
      notify("ok", "Itinerary day added.");
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const deleteItineraryDay = async (id) => {
    try {
      await api.delete(`/admin/itineraries/${id}`);
      await refreshCollections();
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  // Pricing handlers
  const addPackage = async (e) => {
    e.preventDefault();
    if (!pkgForm.name.trim() || !pkgForm.price_per_person) return;
    try {
      await api.post("/admin/packages", {
        tour_id: tourId,
        ...pkgForm,
        inclusions: pkgForm.inclusionsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setPkgForm({
        name: "",
        description: "",
        price_per_person: "",
        min_travelers: 1,
        max_travelers: 15,
        inclusionsText: "",
      });
      await refreshCollections();
      notify("ok", "Pricing package added.");
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const deletePackage = async (id) => {
    try {
      await api.delete(`/admin/packages/${id}`);
      await refreshCollections();
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const addSeasonalOffer = async (e) => {
    e.preventDefault();
    if (!seasonForm.name.trim() || !seasonForm.start_date || !seasonForm.end_date) return;
    try {
      await api.post("/admin/seasonal-pricing", {
        ...seasonForm,
        tour_id: tourId,
      });
      setSeasonForm({
        name: "",
        start_date: "",
        end_date: "",
        adjustment_type: "percentage",
        adjustment_value: "",
      });
      await refreshCollections();
      notify("ok", "Seasonal offer added.");
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const deleteSeasonalOffer = async (id) => {
    try {
      await api.delete(`/admin/seasonal-pricing/${id}`);
      await refreshCollections();
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  // Inclusions handlers
  const addIncExc = async () => {
    if (!newIncLabel.trim()) return;
    try {
      await api.post(`/admin/tours/${tourId}/inclusions-exclusions`, {
        item_type: newIncType,
        label: newIncLabel.trim(),
        sort_order: incExc.length + 1,
      });
      setNewIncLabel("");
      await refreshCollections();
      notify("ok", "Item added.");
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const deleteIncExc = async (id) => {
    try {
      await api.delete(`/admin/tours/${tourId}/inclusions-exclusions/${id}`);
      await refreshCollections();
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  // Reviews moderation handlers
  const updateReview = async (reviewId, status) => {
    try {
      await api.patch(`/admin/reviews/${reviewId}`, {
        status,
        adminReply: replyDrafts[reviewId] ?? "",
      });
      await refreshCollections();
      notify("ok", "Review updated.");
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const deleteReview = async (reviewId) => {
    if (!window.confirm("Delete this review permanently?")) return;
    try {
      await api.delete(`/admin/reviews/${reviewId}`);
      await refreshCollections();
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  // Gallery handlers
  const addGallerySlide = async () => {
    if (!newImageUrl.trim()) return;
    try {
      await api.post(`/admin/tours/${tourId}/gallery`, {
        media_url: newImageUrl.trim(),
        alt_text: newImageAlt.trim(),
        sort_order: gallery.length + 1,
      });
      setNewImageUrl("");
      setNewImageAlt("");
      await refreshCollections();
      notify("ok", "Gallery slide added.");
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const deleteGallerySlide = async (id) => {
    try {
      await api.delete(`/admin/tours/${tourId}/gallery/${id}`);
      await refreshCollections();
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  // FAQ handlers
  const addFaq = async () => {
    if (!newFaqQ.trim() || !newFaqA.trim()) return;
    try {
      await api.post(`/admin/tours/${tourId}/faqs`, {
        question: newFaqQ.trim(),
        answer: newFaqA.trim(),
        sort_order: faqs.length + 1,
      });
      setNewFaqQ("");
      setNewFaqA("");
      await refreshCollections();
      notify("ok", "FAQ added.");
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const deleteFaq = async (id) => {
    try {
      await api.delete(`/admin/tours/${tourId}/faqs/${id}`);
      await refreshCollections();
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const TABS = [
    { id: "overview", label: "Overview" },
    { id: "highlights", label: `Highlights (${highlights.length})` },
    { id: "itinerary", label: `Itinerary (${itineraries.length})` },
    { id: "pricing", label: `Pricing (${packages.length})` },
    { id: "inclusions", label: `Inclusions (${incExc.length})` },
    { id: "trip-notes", label: "Trip Notes" },
    { id: "reviews", label: `Reviews (${reviews.length})` },
    { id: "faq", label: `FAQ (${faqs.length})` },
    { id: "gallery", label: `Gallery (${gallery.length})` },
  ];

  return (
    <section className="mt-8 rounded-2xl border border-border bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
        <div>
          <h2 className="text-xl text-primary">Superadmin Tour Sections Manager</h2>
          <p className="mt-1 text-xs text-muted">
            Configure Overview, Highlights, Itinerary, Pricing, Inclusions, Trip Notes, Reviews, and FAQs.
          </p>
        </div>
        {msg.text && (
          <span
            role={msg.type === "error" ? "alert" : undefined}
            className={`text-xs font-semibold ${
              msg.type === "error" ? "text-terracotta" : "text-primary"
            }`}
          >
            {msg.text}
          </span>
        )}
      </div>

      {/* Superadmin Navigation Tabs */}
      <div className="mt-4 flex flex-wrap gap-2 border-b border-border pb-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              activeTab === tab.id
                ? "btn-gold"
                : "border border-border bg-stone-50 text-primary hover:bg-stone-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. OVERVIEW & QUICK VIEW */}
      {activeTab === "overview" && (
        <form onSubmit={saveTourDetails} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="text-xs font-semibold">
              Tour Style
              <select
                value={details.tour_type}
                onChange={(e) => setDetails({ ...details, tour_type: e.target.value })}
                className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
              >
                <option value="private_or_group">Private or Group</option>
                <option value="private">Private Only</option>
                <option value="group">Small Group</option>
                <option value="custom">Custom</option>
              </select>
            </label>

            <label className="text-xs font-semibold">
              Difficulty Level
              <select
                value={details.difficulty_level}
                onChange={(e) => setDetails({ ...details, difficulty_level: e.target.value })}
                className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
              >
                <option value="easy">Easy</option>
                <option value="moderate">Moderate</option>
                <option value="challenging">Challenging</option>
              </select>
            </label>

            <label className="text-xs font-semibold">
              Best Season
              <input
                type="text"
                value={details.best_season}
                onChange={(e) => setDetails({ ...details, best_season: e.target.value })}
                className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
              />
            </label>

            <label className="text-xs font-semibold">
              Min Group Size
              <input
                type="number"
                min={1}
                value={details.min_group_size}
                onChange={(e) => setDetails({ ...details, min_group_size: e.target.value })}
                className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
              />
            </label>

            <label className="text-xs font-semibold">
              Max Group Size
              <input
                type="number"
                min={1}
                value={details.max_group_size}
                onChange={(e) => setDetails({ ...details, max_group_size: e.target.value })}
                className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
              />
            </label>

            <label className="text-xs font-semibold">
              Languages
              <input
                type="text"
                value={details.languages}
                onChange={(e) => setDetails({ ...details, languages: e.target.value })}
                className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold">
              Meeting / Pickup Point
              <input
                type="text"
                value={details.meeting_point}
                onChange={(e) => setDetails({ ...details, meeting_point: e.target.value })}
                className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold">
              Drop-off Point
              <input
                type="text"
                value={details.drop_off_point}
                onChange={(e) => setDetails({ ...details, drop_off_point: e.target.value })}
                className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
              />
            </label>
          </div>

          <label className="block text-xs font-semibold">
            Short Summary
            <textarea
              rows={2}
              value={details.summary}
              onChange={(e) => setDetails({ ...details, summary: e.target.value })}
              className="mt-1 w-full rounded-xl border border-border bg-white p-3 text-sm"
            />
          </label>

          <div>
            <span className="block text-xs font-semibold mb-1">
              Full Overview Description
            </span>
            <RichContentEditor
              value={details.description}
              onChange={(val) => setDetails({ ...details, description: val })}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? "Saving…" : "Save Overview & Quick View"}</span>
          </button>
        </form>
      )}

      {/* 2. HIGHLIGHTS */}
      {activeTab === "highlights" && (
        <div className="mt-5 space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g., Dawn wooden boat creek safari in Kotka Sanctuary"
              value={newHighlight}
              onChange={(e) => setNewHighlight(e.target.value)}
              className="flex-1 rounded-xl border border-border px-3.5 py-2 text-sm"
            />
            <button
              type="button"
              onClick={addHighlight}
              className="btn-gold inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" /> Add Highlight
            </button>
          </div>
          <ul className="divide-y divide-border text-sm">
            {highlights.map((h) => (
              <li key={h.id} className="flex items-center justify-between py-2.5">
                <span>{h.highlight_text}</span>
                <button
                  type="button"
                  onClick={() => deleteHighlight(h.id)}
                  className="text-terracotta hover:opacity-80"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 3. ITINERARY */}
      {activeTab === "itinerary" && (
        <div className="mt-5 space-y-6">
          <form onSubmit={addItineraryDay} className="space-y-3 rounded-xl border border-border bg-stone-50/60 p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <label className="text-xs font-semibold">
                Day #
                <input
                  type="number"
                  min={1}
                  required
                  value={dayForm.day_number}
                  onChange={(e) => setDayForm({ ...dayForm, day_number: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold sm:col-span-3">
                Day Title *
                <input
                  type="text"
                  required
                  placeholder="e.g., Khulna Embarkation & Cruise to Harbaria"
                  value={dayForm.title}
                  onChange={(e) => setDayForm({ ...dayForm, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold">
                Meals Included
                <input
                  type="text"
                  placeholder="Breakfast, Lunch, Dinner"
                  value={dayForm.meals}
                  onChange={(e) => setDayForm({ ...dayForm, meals: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold">
                Accommodation Note
                <input
                  type="text"
                  placeholder="Overnight onboard cruiser / Eco-resort"
                  value={dayForm.accommodation_note}
                  onChange={(e) => setDayForm({ ...dayForm, accommodation_note: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
                />
              </label>
            </div>

            <div>
              <span className="block text-xs font-semibold mb-1">Day Activities</span>
              <RichContentEditor
                value={dayForm.description}
                onChange={(val) => setDayForm({ ...dayForm, description: val })}
              />
            </div>

            <button
              type="submit"
              className="btn-gold inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" /> Add Day
            </button>
          </form>

          <div className="divide-y divide-border">
            {itineraries.map((day) => (
              <div key={day.id} className="flex items-start justify-between gap-4 py-3 text-sm">
                <div>
                  <p className="font-semibold text-primary">
                    Day {day.day_number}: {day.title}
                  </p>
                  <p className="text-xs text-muted mt-0.5">
                    {day.meals && `Meals: ${day.meals}`}{" "}
                    {day.accommodation_note && `• Stay: ${day.accommodation_note}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteItineraryDay(day.id)}
                  className="text-terracotta hover:opacity-80 shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. PRICING (PACKAGES & SEASONAL OFFERS) */}
      {activeTab === "pricing" && (
        <div className="mt-5 space-y-8">
          {/* Packages */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-primary">Tiered Tour Packages</h3>
            <form onSubmit={addPackage} className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-stone-50/60 p-4 sm:grid-cols-3">
              <input
                type="text"
                required
                placeholder="Package Name (e.g., VIP AC Cabin) *"
                value={pkgForm.name}
                onChange={(e) => setPkgForm({ ...pkgForm, name: e.target.value })}
                className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                min={0}
                step="0.01"
                placeholder="Price Per Person *"
                value={pkgForm.price_per_person}
                onChange={(e) => setPkgForm({ ...pkgForm, price_per_person: e.target.value })}
                className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Inclusions (comma-separated)"
                value={pkgForm.inclusionsText}
                onChange={(e) => setPkgForm({ ...pkgForm, inclusionsText: e.target.value })}
                className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Short description"
                value={pkgForm.description}
                onChange={(e) => setPkgForm({ ...pkgForm, description: e.target.value })}
                className="sm:col-span-2 rounded-xl border border-border bg-white px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="btn-gold inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" /> Add Package
              </button>
            </form>

            <ul className="divide-y divide-border text-sm">
              {packages.map((pkg) => (
                <li key={pkg.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <span className="font-semibold text-primary">{pkg.name}</span> —{" "}
                    <span className="font-bold">{pkg.price_per_person}</span>
                    {pkg.description && <span className="block text-xs text-muted">{pkg.description}</span>}
                  </div>
                  <button
                    type="button"
                    onClick={() => deletePackage(pkg.id)}
                    className="text-terracotta hover:opacity-80"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Seasonal Offers */}
          <div className="space-y-4 border-t border-border pt-6">
            <h3 className="text-sm font-bold text-primary">Seasonal Pricing & Offers</h3>
            <form onSubmit={addSeasonalOffer} className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-stone-50/60 p-4 sm:grid-cols-5">
              <input
                type="text"
                required
                placeholder="Offer Name *"
                value={seasonForm.name}
                onChange={(e) => setSeasonForm({ ...seasonForm, name: e.target.value })}
                className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
              />
              <input
                type="date"
                required
                value={seasonForm.start_date}
                onChange={(e) => setSeasonForm({ ...seasonForm, start_date: e.target.value })}
                className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
              />
              <input
                type="date"
                required
                value={seasonForm.end_date}
                onChange={(e) => setSeasonForm({ ...seasonForm, end_date: e.target.value })}
                className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.01"
                required
                placeholder="Value (e.g. -15)"
                value={seasonForm.adjustment_value}
                onChange={(e) => setSeasonForm({ ...seasonForm, adjustment_value: e.target.value })}
                className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="btn-gold inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" /> Add Offer
              </button>
            </form>

            <ul className="divide-y divide-border text-sm">
              {seasonal.map((s) => (
                <li key={s.id} className="flex items-center justify-between py-2.5">
                  <span>
                    <strong>{s.name}</strong> ({String(s.start_date).slice(0, 10)} to{" "}
                    {String(s.end_date).slice(0, 10)}) — {s.adjustment_type}: {s.adjustment_value}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteSeasonalOffer(s.id)}
                    className="text-terracotta hover:opacity-80"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 5. INCLUSIONS & EXCLUSIONS */}
      {activeTab === "inclusions" && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            <select
              value={newIncType}
              onChange={(e) => setNewIncType(e.target.value)}
              className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
            >
              <option value="included">Included</option>
              <option value="excluded">Excluded</option>
            </select>
            <input
              type="text"
              placeholder="e.g., Private AC vehicle & English-speaking guide"
              value={newIncLabel}
              onChange={(e) => setNewIncLabel(e.target.value)}
              className="flex-1 rounded-xl border border-border px-3.5 py-2 text-sm"
            />
            <button
              type="button"
              onClick={addIncExc}
              className="btn-gold inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
          <ul className="divide-y divide-border text-sm">
            {incExc.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-2.5">
                <span className="flex items-center gap-2">
                  {item.item_type === "included" ? (
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                  ) : (
                    <XCircle className="h-4 w-4 text-terracotta" />
                  )}
                  {item.label}
                </span>
                <button
                  type="button"
                  onClick={() => deleteIncExc(item.id)}
                  className="text-terracotta hover:opacity-80"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 6. TRIP NOTES & CANCELLATION POLICY */}
      {activeTab === "trip-notes" && (
        <form onSubmit={saveTourDetails} className="mt-5 space-y-4">
          <div>
            <span className="block text-xs font-semibold mb-1">
              Trip Notes &amp; Traveler Advisories
            </span>
            <RichContentEditor
              value={details.trip_notes}
              onChange={(val) => setDetails({ ...details, trip_notes: val })}
            />
          </div>

          <label className="block text-xs font-semibold">
            Cancellation &amp; Rescheduling Policy
            <textarea
              rows={4}
              value={details.cancellation_policy}
              onChange={(e) => setDetails({ ...details, cancellation_policy: e.target.value })}
              className="mt-1 w-full rounded-xl border border-border bg-white p-3 text-sm"
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? "Saving…" : "Save Trip Notes & Policy"}</span>
          </button>
        </form>
      )}

      {/* 7. REVIEWS MODERATION & ADMIN REPLY */}
      {activeTab === "reviews" && (
        <div className="mt-5 space-y-4">
          {reviews.length === 0 ? (
            <p className="text-xs text-muted">No reviews submitted for this tour yet.</p>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="rounded-xl border border-border bg-stone-50/70 p-4 space-y-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-primary">{rev.reviewerName}</span>
                    <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {rev.rating}/5
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold border border-border">
                      {rev.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {rev.status !== "published" && (
                      <button
                        type="button"
                        onClick={() => updateReview(rev.id, "published")}
                        className="text-primary underline"
                      >
                        Approve
                      </button>
                    )}
                    {rev.status === "published" && (
                      <button
                        type="button"
                        onClick={() => updateReview(rev.id, "rejected")}
                        className="text-amber-700 underline"
                      >
                        Hide
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteReview(rev.id)}
                      className="text-terracotta underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <p className="text-stone-700">{rev.reviewText}</p>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Write official Bengal Beyond reply..."
                    value={replyDrafts[rev.id] || ""}
                    onChange={(e) =>
                      setReplyDrafts({ ...replyDrafts, [rev.id]: e.target.value })
                    }
                    className="flex-1 rounded-xl border border-border bg-white px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => updateReview(rev.id, rev.status)}
                    className="btn-gold inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold"
                  >
                    <MessageSquareReply className="h-3.5 w-3.5" /> Save Reply
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 8. TOUR FAQS */}
      {activeTab === "faq" && (
        <div className="mt-5 space-y-4">
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Question (e.g., Are forest permits included?)"
              value={newFaqQ}
              onChange={(e) => setNewFaqQ(e.target.value)}
              className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
            />
            <div className="flex gap-2">
              <textarea
                rows={2}
                placeholder="Answer..."
                value={newFaqA}
                onChange={(e) => setNewFaqA(e.target.value)}
                className="flex-1 rounded-xl border border-border px-3.5 py-2 text-sm"
              />
              <button
                type="button"
                onClick={addFaq}
                className="btn-gold self-end inline-flex items-center gap-1 rounded-full px-4 py-2.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" /> Add FAQ
              </button>
            </div>
          </div>

          <div className="divide-y divide-border">
            {faqs.map((f) => (
              <div key={f.id} className="flex items-start justify-between gap-4 py-3 text-sm">
                <div>
                  <p className="font-semibold text-primary">{f.question}</p>
                  <p className="mt-1 text-xs text-muted">{f.answer}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteFaq(f.id)}
                  className="text-terracotta hover:opacity-80 shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 9. HERO GALLERY SLIDES */}
      {activeTab === "gallery" && (
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="url"
              placeholder="Image URL (https://...)"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              className="sm:col-span-2 rounded-xl border border-border px-3.5 py-2 text-sm"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Alt text / caption"
                value={newImageAlt}
                onChange={(e) => setNewImageAlt(e.target.value)}
                className="flex-1 rounded-xl border border-border px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={addGallerySlide}
                className="btn-gold inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-semibold"
              >
                <ImageIcon className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {gallery.map((g) => (
              <div
                key={g.id}
                className="relative overflow-hidden rounded-xl border border-border"
              >
                <img
                  src={g.media_url}
                  alt={g.alt_text || "Slide"}
                  className="h-28 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => deleteGallerySlide(g.id)}
                  className="absolute top-2 right-2 rounded-lg bg-terracotta p-1.5 text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}