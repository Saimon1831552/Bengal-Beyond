"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Trash2,
  Save,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import api from "@/lib/axios";
import { errMsg } from "@/lib/errors";
import RichContentEditor from "@/components/admin/RichContentEditor";

export default function AdminTourRichSections({
  tourId,
  initialTour = {},
  onSaved,
}) {
  const [activeTab, setActiveTab] = useState("quick-view");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  // Tab 1: Quick View & Trip Notes
  const [details, setDetails] = useState({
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

  // Collections
  const [highlights, setHighlights] = useState([]);
  const [newHighlight, setNewHighlight] = useState("");

  const [incExc, setIncExc] = useState([]);
  const [newIncLabel, setNewIncLabel] = useState("");
  const [newIncType, setNewIncType] = useState("included");

  const [gallery, setGallery] = useState([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageAlt, setNewImageAlt] = useState("");

  const [faqs, setFaqs] = useState([]);
  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");

  const notify = (type, text) => {
    setMsg({ type, text });
    if (type === "ok") {
      setTimeout(() => setMsg({ type: "", text: "" }), 3000);
    }
  };

  const loadCollections = useCallback(async () => {
    if (!tourId) return;
    try {
      const [hRes, ieRes, gRes, fRes] = await Promise.all([
        api.get(`/admin/tours/${tourId}/highlights`),
        api.get(`/admin/tours/${tourId}/inclusions-exclusions`),
        api.get(`/admin/tours/${tourId}/gallery`),
        api.get(`/admin/tours/${tourId}/faqs`),
      ]);
      setHighlights(hRes.data?.data || []);
      setIncExc(ieRes.data?.data || []);
      setGallery(gRes.data?.data || []);
      setFaqs(fRes.data?.data || []);
    } catch (err) {
      notify("error", errMsg(err));
    }
  }, [tourId]);

  useEffect(() => {
    loadCollections();
  }, [loadCollections]);

  const saveQuickViewAndNotes = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: "", text: "" });
    try {
      await api.patch(`/admin/tours/${tourId}/details`, details);
      notify("ok", "Quick View & Trip Notes saved.");
      if (onSaved) onSaved();
    } catch (err) {
      notify("error", errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const addHighlight = async () => {
    if (!newHighlight.trim()) return;
    try {
      await api.post(`/admin/tours/${tourId}/highlights`, {
        highlight_text: newHighlight.trim(),
        sort_order: highlights.length + 1,
      });
      setNewHighlight("");
      await loadCollections();
      notify("ok", "Highlight added.");
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const deleteHighlight = async (id) => {
    try {
      await api.delete(`/admin/tours/${tourId}/highlights/${id}`);
      await loadCollections();
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const addIncExc = async () => {
    if (!newIncLabel.trim()) return;
    try {
      await api.post(`/admin/tours/${tourId}/inclusions-exclusions`, {
        item_type: newIncType,
        label: newIncLabel.trim(),
        sort_order: incExc.length + 1,
      });
      setNewIncLabel("");
      await loadCollections();
      notify("ok", "Item added.");
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const deleteIncExc = async (id) => {
    try {
      await api.delete(`/admin/tours/${tourId}/inclusions-exclusions/${id}`);
      await loadCollections();
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const addGallerySlide = async () => {
    if (!newImageUrl.trim()) return;
    try {
      await api.post(`/admin/tours/${tourId}/gallery`, {
        media_url: newImageUrl.trim(),
        alt_text: newImageAlt.trim(),
        is_hero: 1,
        sort_order: gallery.length + 1,
      });
      setNewImageUrl("");
      setNewImageAlt("");
      await loadCollections();
      notify("ok", "Hero slide added.");
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const deleteGallerySlide = async (id) => {
    try {
      await api.delete(`/admin/tours/${tourId}/gallery/${id}`);
      await loadCollections();
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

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
      await loadCollections();
      notify("ok", "FAQ added.");
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  const deleteFaq = async (id) => {
    try {
      await api.delete(`/admin/tours/${tourId}/faqs/${id}`);
      await loadCollections();
    } catch (err) {
      notify("error", errMsg(err));
    }
  };

  return (
    <section className="mt-8 rounded-2xl border border-border bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
        <div>
          <h2 className="text-xl text-primary">Tour Page Sections &amp; Gallery</h2>
          <p className="mt-1 text-xs text-muted">
            Manage Quick View metadata, highlights, inclusions/exclusions, hero slider images, and FAQs.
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

      {/* Tabs */}
      <div className="mt-4 flex flex-wrap gap-2 border-b border-border pb-3">
        {[
          { id: "quick-view", label: "1. Quick View & Trip Notes" },
          { id: "highlights", label: `2. Highlights (${highlights.length})` },
          { id: "inc-exc", label: `3. Inclusions / Exclusions (${incExc.length})` },
          { id: "gallery", label: `4. Hero Slides (${gallery.length})` },
          { id: "faqs", label: `5. Tour FAQs (${faqs.length})` },
        ].map((tab) => (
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

      {/* TAB 1: Quick View & Trip Notes */}
      {activeTab === "quick-view" && (
        <form onSubmit={saveQuickViewAndNotes} className="mt-5 space-y-4">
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

          <div>
            <span className="block text-xs font-semibold mb-1">
              Trip Notes &amp; Advisories
            </span>
            <RichContentEditor
              value={details.trip_notes}
              onChange={(val) => setDetails({ ...details, trip_notes: val })}
            />
          </div>

          <label className="block text-xs font-semibold">
            Cancellation Policy
            <textarea
              rows={3}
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
            <span>{saving ? "Saving…" : "Save Quick View & Trip Notes"}</span>
          </button>
        </form>
      )}

      {/* TAB 2: Highlights */}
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
              <Plus className="h-3.5 w-3.5" /> Add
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

      {/* TAB 3: Inclusions & Exclusions */}
      {activeTab === "inc-exc" && (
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

      {/* TAB 4: Hero Gallery Slides */}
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

      {/* TAB 5: Tour FAQs */}
      {activeTab === "faqs" && (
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
    </section>
  );
}