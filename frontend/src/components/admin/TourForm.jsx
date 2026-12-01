"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Field from "@/components/ui/Field";
import RichContentEditor from "./RichContentEditor";
import useFetch from "@/hooks/useFetch";
import api from "@/lib/axios";
import { errMsg } from "@/lib/errors";

const EMPTY = {
  title: "",
  slug: "",
  destination: "",
  summary: "",
  description: "",
  duration_days: 1,
  base_price: "",
  currency_code: "BDT",
  cover_image_url: "",
  cover_image_alt: "",
  cancellation_policy: "",
  trip_notes: "",
  meta_title: "",
  meta_description: "",
  focus_keywords: "",
};

export default function TourForm({ tour, onSaved }) {
  const router = useRouter();
  const { data: dests } = useFetch("/destinations?limit=100");
  const [f, setF] = useState(
    tour
      ? Object.fromEntries(Object.keys(EMPTY).map((k) => [k, tour[k] ?? ""]))
      : EMPTY
  );
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg({ type: "", text: "" });
    const payload = {
      title: f.title.trim(),
      destination: f.destination.trim(),
      duration_days: Number(f.duration_days),
      base_price: Number(f.base_price),
      currency_code: f.currency_code.trim().toUpperCase(),
      summary: f.summary.trim() || null,
      description: f.description.trim() || null,
      cover_image_url: f.cover_image_url.trim() || null,
      cover_image_alt: f.cover_image_alt.trim() || null,
      cancellation_policy: f.cancellation_policy.trim() || null,
      trip_notes: f.trip_notes.trim() || null,
      meta_title: f.meta_title.trim() || null,
      meta_description: f.meta_description.trim() || null,
      focus_keywords: f.focus_keywords.trim() || null,
    };
    if (f.slug.trim()) payload.slug = f.slug.trim();
    try {
      if (tour) {
        await api.patch(`/admin/tours/${tour.id}`, payload);
        setMsg({ type: "ok", text: "Saved." });
        await onSaved?.();
      } else {
        const res = await api.post("/admin/tours", payload);
        router.push(`/admin/tours/${res.data.data.id}`);
      }
    } catch (err) {
      setMsg({ type: "error", text: errMsg(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4 rounded-3xl border border-border bg-white p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" required minLength={2} maxLength={200} value={f.title} onChange={set("title")} />
        <Field
          label="Slug"
          maxLength={180}
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          hint={tour ? "The public URL. Changing it breaks existing links." : "Optional. Generated from the title if empty."}
          value={f.slug}
          onChange={set("slug")}
        />
        <Field
          label="Destination"
          required
          list="dest-list"
          maxLength={160}
          hint="Pick an existing destination so the tour shows on its page."
          value={f.destination}
          onChange={set("destination")}
        />
        <datalist id="dest-list">
          {(dests?.items || []).map((d) => (
            <option key={d.slug} value={d.name} />
          ))}
        </datalist>
        <Field label="Duration (days)" type="number" required min={1} max={365} value={f.duration_days} onChange={set("duration_days")} />
        <Field label="Base price per person" type="number" required min={0} step="0.01" value={f.base_price} onChange={set("base_price")} />
        <Field label="Currency" required maxLength={3} minLength={3} hint="Online payment only works with BDT." value={f.currency_code} onChange={set("currency_code")} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Cover image URL" type="url" maxLength={1024} value={f.cover_image_url} onChange={set("cover_image_url")} />
        <Field label="Cover image alt text" maxLength={255} placeholder="Describe the cover photo for SEO & accessibility" value={f.cover_image_alt} onChange={set("cover_image_alt")} />
      </div>

      {f.cover_image_url && /^https?:\/\//.test(f.cover_image_url) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={f.cover_image_url} alt={f.cover_image_alt || "Cover preview"} className="h-40 rounded-xl object-cover" />
      )}

      <Field label="Summary" as="textarea" rows={2} maxLength={500} value={f.summary} onChange={set("summary")} />

      <div>
        <span className="block text-sm font-medium">Description</span>
        <div className="mt-1">
          <RichContentEditor
            id="tour-description"
            name="description"
            rows={10}
            value={f.description}
            onChange={(val) => setF({ ...f, description: val })}
            placeholder="Describe the tour experience… Select text to format with paragraphs, bold, highlights, lists, or headings."
          />
        </div>
      </div>

      <div>
        <span className="block text-sm font-medium">Trip notes &amp; advisories</span>
        <div className="mt-1">
          <RichContentEditor
            id="tour-trip-notes"
            name="trip_notes"
            rows={5}
            value={f.trip_notes}
            onChange={(val) => setF({ ...f, trip_notes: val })}
            placeholder="Add packing tips, permit requirements, seasonal advisories, or important traveler notes…"
          />
        </div>
      </div>

      <div>
        <span className="block text-sm font-medium">Cancellation policy</span>
        <div className="mt-1">
          <RichContentEditor
            id="tour-cancellation-policy"
            name="cancellation_policy"
            rows={5}
            value={f.cancellation_policy}
            onChange={(val) => setF({ ...f, cancellation_policy: val })}
            placeholder="Outline refund windows and cancellation terms…"
          />
        </div>
      </div>

      {/* SEO & Search Engine Metadata Section */}
      <div className="space-y-4 rounded-2xl border border-border bg-stone-50/70 p-4">
        <div>
          <h3 className="text-sm font-semibold text-primary">SEO &amp; Search Metadata</h3>
          <p className="text-xs text-muted">
            Controls Google search title, meta description, and page focus keywords.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Meta Title"
            maxLength={255}
            hint={`${f.meta_title.length}/60 recommended characters`}
            placeholder="e.g., Old Dhaka Heritage Walking Tour | Bengal Beyond"
            value={f.meta_title}
            onChange={set("meta_title")}
          />
          <Field
            label="Focus Keywords"
            maxLength={500}
            hint="Comma-separated keywords (e.g., Dhaka city tour, Old Dhaka heritage)"
            placeholder="dhaka tour, old dhaka walking tour, bangladesh heritage"
            value={f.focus_keywords}
            onChange={set("focus_keywords")}
          />
        </div>

        <Field
          label="Meta Description"
          as="textarea"
          rows={2}
          maxLength={500}
          hint={`${f.meta_description.length}/160 recommended characters`}
          placeholder="Compelling summary shown in Google search results..."
          value={f.meta_description}
          onChange={set("meta_description")}
        />
      </div>

      {msg.text && (
        <p role={msg.type === "error" ? "alert" : "status"} className={`text-sm ${msg.type === "error" ? "text-terracotta" : "text-primary"}`}>
          {msg.text}
        </p>
      )}
      <button disabled={busy} className="btn-gold rounded-full px-8 py-3 font-semibold disabled:opacity-60">
        {busy ? "Saving…" : tour ? "Save changes" : "Create tour (as draft)"}
      </button>
    </form>
  );
}
