"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Clock,
  Users,
  Compass,
  MapPin,
  Globe,
  Sun,
  CheckCircle2,
  XCircle,
  Sparkles,
  Calendar,
  Tag,
  AlertTriangle,
  ShieldCheck,
  Award,
  Headphones,
  CalendarCheck,
  ChevronDown,
  Star,
  ArrowRight,
  MessageCircle,
  Utensils,
  BedDouble,
  Loader2,
} from "lucide-react";
import api from "@/lib/axios";
import { errMsg } from "@/lib/errors";

const ICON_MAP = {
  ShieldCheck,
  Award,
  Headphones,
  CalendarCheck,
  Sparkles,
  Compass,
};

const TOUR_TYPE_LABELS = {
  private: "Private Tour",
  group: "Small Group Tour",
  private_or_group: "Private or Group",
  custom: "Tailor-Made Tour",
};

function formatMoney(amount, currency = "USD") {
  const num = Number(amount || 0);
  if (currency === "BDT") {
    return `৳${num.toLocaleString("en-BD")}`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency || "USD",
    maximumFractionDigits: 0,
  }).format(num);
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function makeIdempotencyKey(tourId) {
  const rand =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID().replace(/[^A-Za-z0-9-]/g, "")
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `bb-tour-${tourId}-${rand}`.slice(0, 120);
}

export default function TourDetailClient({
  tour,
  overviewHtml = "",
  cancellationHtml = "",
  tripNotesHtml = "",
  highlights = [],
  inclusions = [],
  exclusions = [],
  whyBookWithUs = [],
  seasonalOffers = [],
  addons = [],
  faqs = [],
  departures = [],
  reviews = { items: [], summary: { total: 0, averageRating: 0 } },
  relatedTours = [],
  whatsappPhone = "",
}) {
  const hasDepartures = departures.length > 0;

  // Interactive Booking State
  const [selectedDepartureId, setSelectedDepartureId] = useState(
    departures?.[0]?.id ? String(departures[0].id) : ""
  );
  const [selectedPackageId, setSelectedPackageId] = useState(
    tour.packages?.[0]?.id ? String(tour.packages[0].id) : ""
  );
  const [quantity, setQuantity] = useState(
    Math.min(20, Math.max(1, Number(tour.minGroupSize || 1)))
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState([]);
  const [openFaqId, setOpenFaqId] = useState(faqs?.[0]?.id || null);
  const [expandedDay, setExpandedDay] = useState(
    tour.itineraries?.[0]?.day_number || 1
  );

  // Checkout Form State (matches booking.controller.js)
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerNationality, setCustomerNationality] = useState("");
  const [travelersList, setTravelersList] = useState([
    { traveler_name: "", traveler_type: "adult", nationality: "" },
  ]);
  const [preferredDateNote, setPreferredDateNote] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    makeIdempotencyKey(tour.id)
  );
  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);
  const [bookingError, setBookingError] = useState("");

  // Keep travelersList length strictly synchronized with `quantity`
  useEffect(() => {
    setTravelersList((prev) => {
      const next = [...prev];
      while (next.length < quantity) {
        next.push({
          traveler_name: "",
          traveler_type: "adult",
          nationality: customerNationality || "",
        });
      }
      return next.slice(0, quantity);
    });
  }, [quantity, customerNationality]);

  const activeDeparture = useMemo(
    () => departures.find((d) => String(d.id) === String(selectedDepartureId)),
    [departures, selectedDepartureId]
  );

  const activePackage = useMemo(
    () =>
      (tour.packages || []).find(
        (p) => String(p.id) === String(selectedPackageId)
      ),
    [tour.packages, selectedPackageId]
  );

  // Live Price Calculation (matches tour_addons.pricing_mode)
  const pricingBreakdown = useMemo(() => {
    const unitPrice = activePackage
      ? Number(activePackage.price_per_person)
      : activeDeparture?.effective_price
      ? Number(activeDeparture.effective_price)
      : Number(tour.basePrice || tour.price || 0);

    const baseSubtotal = unitPrice * quantity;

    const addonsTotal = addons
      .filter((a) => selectedAddonIds.includes(Number(a.id)))
      .reduce((sum, a) => {
        const price = Number(a.price || 0);
        return sum + (a.pricing_mode === "per_person" ? price * quantity : price);
      }, 0);

    return {
      unitPrice,
      baseSubtotal,
      addonsTotal,
      grandTotal: baseSubtotal + addonsTotal,
    };
  }, [activePackage, activeDeparture, tour.basePrice, tour.price, quantity, addons, selectedAddonIds]);

  const toggleAddon = (rawId) => {
    const id = Number(rawId);
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const updateTraveler = (index, field, value) => {
    setTravelersList((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingError("");
    setSubmitting(true);

    try {
      if (hasDepartures) {
        const departureId = Number(selectedDepartureId);
        if (!Number.isSafeInteger(departureId) || departureId < 1) {
          throw new Error("Please select a valid departure date.");
        }

        const normalizedTravelers = travelersList.map((t, idx) => ({
          traveler_name:
            (idx === 0 && !t.traveler_name.trim()
              ? customerName.trim()
              : t.traveler_name.trim()) || `Guest ${idx + 1}`,
          traveler_type: t.traveler_type || "adult",
          nationality:
            (t.nationality || customerNationality || "").trim() || null,
        }));

        const payload = {
          departure_id: departureId,
          quantity,
          addon_ids: [...selectedAddonIds].sort((a, b) => a - b),
          customer_name: customerName.trim(),
          customer_email: customerEmail.trim().toLowerCase(),
          customer_phone: customerPhone.trim(),
          customer_nationality: customerNationality.trim() || null,
          travelers: normalizedTravelers,
        };

        const res = await api.post("/bookings", payload, {
          headers: { "Idempotency-Key": idempotencyKey },
        });

        setBookingResult({
          mode: "booking",
          reference:
            res.data?.booking_reference ||
            res.data?.booking?.booking_reference ||
            res.data?.booking_id ||
            res.data?.id ||
            "Confirmed",
        });
      } else {
        // Fallback when no scheduled departures exist: submit custom date enquiry
        await api.post("/support/enquiries", {
          name: customerName.trim(),
          email: customerEmail.trim().toLowerCase(),
          phone: customerPhone.trim(),
          subject: `Private Departure Request: ${tour.title}`,
          message: `Tour: ${tour.title} (ID: ${tour.id})\nGuests: ${quantity}\nPreferred Date / Notes: ${
            preferredDateNote || "Flexible"
          }\nNationality: ${customerNationality || "N/A"}`,
        });

        setBookingResult({
          mode: "enquiry",
          reference: "Custom Date Request Received",
        });
      }
    } catch (err) {
      setBookingError(errMsg(err));
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = useMemo(() => {
    const cleanPhone = String(whatsappPhone || "").replace(/[^0-9]/g, "");
    if (!cleanPhone) return null;
    const msg = encodeURIComponent(
      `Hi Bengal Beyond! I'm interested in "${tour.title}" for ${quantity} traveler(s).`
    );
    return `https://wa.me/${cleanPhone}?text=${msg}`;
  }, [whatsappPhone, tour.title, quantity]);

  const maxSelectableGuests = Math.min(
    20,
    activeDeparture?.seats_available || tour.maxGroupSize || 20
  );

  return (
    <div className="pb-20">
      {/* Sticky Section Anchor Bar */}
      <nav
        aria-label="Tour sections"
        className="sticky top-16 z-30 mb-8 flex gap-2 overflow-x-auto rounded-2xl border border-stone-200/80 bg-white/85 px-4 py-2.5 backdrop-blur-md shadow-sm"
      >
        {[
          { id: "quick-view", label: "Quick View" },
          { id: "overview", label: "Overview & Itinerary" },
          { id: "highlights", label: "Highlights" },
          { id: "pricing", label: "Price & Offers" },
          { id: "inclusions", label: "Inclusions" },
          { id: "trip-note", label: "Trip Note" },
          { id: "why-us", label: "Why Book With Us" },
          { id: "faq", label: "FAQ" },
        ].map((nav) => (
          <a
            key={nav.id}
            href={`#${nav.id}`}
            className="whitespace-nowrap rounded-xl px-3 py-1.5 text-xs sm:text-sm font-medium text-stone-600 transition hover:bg-emerald-50 hover:text-emerald-700"
          >
            {nav.label}
          </a>
        ))}
      </nav>

      {/* Main 12-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT 8 COLUMNS: Sections 1 to 8 + Reviews */}
        <div className="lg:col-span-8 space-y-10">
          {/* SECTION 1: Quick View on Details */}
          <section
            id="quick-view"
            className="scroll-mt-32 rounded-3xl border border-stone-200/80 bg-white p-6 sm:p-8 shadow-sm"
          >
            <h2 className="text-lg font-bold text-stone-900 mb-5">
              Quick View on Details
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="flex items-start gap-3 rounded-2xl bg-stone-50 p-3.5">
                <Clock className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-stone-500">Duration</p>
                  <p className="text-sm font-semibold text-stone-900">
                    {tour.days} {tour.days === 1 ? "Day" : "Days"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-stone-50 p-3.5">
                <Users className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-stone-500">Group Size</p>
                  <p className="text-sm font-semibold text-stone-900">
                    {tour.minGroupSize}–{tour.maxGroupSize} Travelers
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-stone-50 p-3.5">
                <Compass className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-stone-500">Tour Style</p>
                  <p className="text-sm font-semibold text-stone-900">
                    {TOUR_TYPE_LABELS[tour.tourType] || "Guided Tour"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-stone-50 p-3.5">
                <Globe className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-stone-500">Languages</p>
                  <p className="text-sm font-semibold text-stone-900">
                    {tour.languages}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-stone-50 p-3.5">
                <Sun className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-stone-500">Best Season</p>
                  <p className="text-sm font-semibold text-stone-900">
                    {tour.bestSeason}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-stone-50 p-3.5">
                <MapPin className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-stone-500">Pickup / Start</p>
                  <p className="text-sm font-semibold text-stone-900 line-clamp-2">
                    {tour.meetingPoint || tour.destination || "Flexible Pickup"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2: Overview & Day-by-Day Itinerary */}
          <section
            id="overview"
            className="scroll-mt-32 rounded-3xl border border-stone-200/80 bg-white p-6 sm:p-8 shadow-sm"
          >
            <h2 className="text-xl font-bold text-stone-900 mb-4">Overview</h2>
            {overviewHtml ? (
              <div
                className="prose prose-stone max-w-none text-stone-700 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: overviewHtml }}
              />
            ) : (
              <p className="text-stone-700 leading-relaxed">{tour.summary}</p>
            )}

            {tour.itineraries?.length > 0 && (
              <div className="mt-8 border-t border-stone-100 pt-6">
                <h3 className="text-lg font-bold text-stone-900 mb-4">
                  Day-by-Day Itinerary
                </h3>
                <div className="space-y-3">
                  {tour.itineraries.map((day) => {
                    const isOpen = expandedDay === day.day_number;
                    return (
                      <div
                        key={day.id || day.day_number}
                        className="overflow-hidden rounded-2xl border border-stone-200/90 bg-stone-50/50"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedDay(isOpen ? null : day.day_number)
                          }
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-stone-100/70 transition"
                        >
                          <div className="flex items-center gap-3">
                            <span className="inline-flex h-8 w-16 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white">
                              Day {day.day_number}
                            </span>
                            <span className="font-semibold text-stone-900">
                              {day.title}
                            </span>
                          </div>
                          <ChevronDown
                            className={`h-5 w-5 text-stone-500 transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="border-t border-stone-200/70 bg-white px-5 py-4 text-sm text-stone-700 space-y-3">
                            {day.descriptionHtml ? (
                              <div
                                className="prose prose-sm prose-stone max-w-none"
                                dangerouslySetInnerHTML={{
                                  __html: day.descriptionHtml,
                                }}
                              />
                            ) : (
                              <p>{day.description}</p>
                            )}

                            {(day.meals || day.accommodation_note) && (
                              <div className="flex flex-wrap gap-4 pt-2 text-xs text-stone-600 border-t border-stone-100">
                                {day.meals && (
                                  <span className="inline-flex items-center gap-1.5">
                                    <Utensils className="h-3.5 w-3.5 text-emerald-600" />
                                    <strong>Meals:</strong> {day.meals}
                                  </span>
                                )}
                                {day.accommodation_note && (
                                  <span className="inline-flex items-center gap-1.5">
                                    <BedDouble className="h-3.5 w-3.5 text-emerald-600" />
                                    <strong>Stay:</strong>{" "}
                                    {day.accommodation_note}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* SECTION 3: Tour Highlights */}
          {highlights.length > 0 && (
            <section
              id="highlights"
              className="scroll-mt-32 rounded-3xl border border-stone-200/80 bg-white p-6 sm:p-8 shadow-sm"
            >
              <h2 className="text-xl font-bold text-stone-900 mb-5">
                Tour Highlights
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {highlights.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4"
                  >
                    <Sparkles className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="text-sm font-medium text-stone-800 leading-snug">
                      {item.highlight_text}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* SECTION 4: Tour Price & Offers */}
          <section
            id="pricing"
            className="scroll-mt-32 rounded-3xl border border-stone-200/80 bg-white p-6 sm:p-8 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <h2 className="text-xl font-bold text-stone-900">
                Tour Price & Offers
              </h2>
              <span className="text-sm text-stone-500">
                Starting from{" "}
                <strong className="text-lg text-emerald-700">
                  {formatMoney(tour.basePrice || tour.price, tour.currency)}
                </strong>{" "}
                / person
              </span>
            </div>

            {seasonalOffers.length > 0 && (
              <div className="mb-6 space-y-2.5">
                {seasonalOffers.map((offer) => (
                  <div
                    key={offer.id}
                    className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4"
                  >
                    <Tag className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-amber-900">
                        {offer.name} ({formatDate(offer.start_date)} –{" "}
                        {formatDate(offer.end_date)})
                      </p>
                      <p className="text-xs text-amber-800 mt-0.5">
                        Seasonal rate adjustment: {offer.adjustment_type} (
                        {offer.adjustment_value})
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tour.packages?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {tour.packages.map((pkg) => {
                  const isSelected = String(pkg.id) === String(selectedPackageId);
                  return (
                    <div
                      key={pkg.id}
                      onClick={() => setSelectedPackageId(String(pkg.id))}
                      className={`cursor-pointer rounded-2xl border-2 p-5 transition-all ${
                        isSelected
                          ? "border-emerald-600 bg-emerald-50/30 shadow-md"
                          : "border-stone-200 hover:border-emerald-300"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-stone-900">{pkg.name}</h3>
                        <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                          {formatMoney(pkg.price_per_person, tour.currency)}
                        </span>
                      </div>
                      {pkg.description && (
                        <p className="mt-2 text-xs text-stone-600">
                          {pkg.description}
                        </p>
                      )}
                      {Array.isArray(pkg.inclusions) && pkg.inclusions.length > 0 && (
                        <ul className="mt-3 space-y-1 border-t border-stone-100 pt-3">
                          {pkg.inclusions.map((inc, i) => (
                            <li
                              key={i}
                              className="flex items-center gap-1.5 text-xs text-stone-700"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                              {inc}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl bg-stone-50 p-5 text-sm text-stone-700">
                Standard all-inclusive per-person rate:{" "}
                <strong>
                  {formatMoney(tour.basePrice || tour.price, tour.currency)}
                </strong>
                . Select your preferred departure date on the right to reserve seats.
              </div>
            )}
          </section>

          {/* SECTION 5: Inclusions & Exclusions */}
          {(inclusions.length > 0 || exclusions.length > 0) && (
            <section
              id="inclusions"
              className="scroll-mt-32 rounded-3xl border border-stone-200/80 bg-white p-6 sm:p-8 shadow-sm"
            >
              <h2 className="text-xl font-bold text-stone-900 mb-5">
                Inclusions & Exclusions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-700 mb-3">
                    What&apos;s Included
                  </h3>
                  <ul className="space-y-2.5">
                    {inclusions.map((inc) => (
                      <li
                        key={inc.id}
                        className="flex items-start gap-2.5 text-sm text-stone-700"
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{inc.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-rose-700 mb-3">
                    What&apos;s Excluded
                  </h3>
                  <ul className="space-y-2.5">
                    {exclusions.map((exc) => (
                      <li
                        key={exc.id}
                        className="flex items-start gap-2.5 text-sm text-stone-600"
                      >
                        <XCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                        <span>{exc.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {/* SECTION 6: Trip Note & Cancellation Policy */}
          {(tripNotesHtml || cancellationHtml) && (
            <section
              id="trip-note"
              className="scroll-mt-32 rounded-3xl border border-stone-200/80 bg-white p-6 sm:p-8 shadow-sm space-y-6"
            >
              {tripNotesHtml && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="h-5 w-5 text-amber-600" />
                    <h2 className="text-xl font-bold text-stone-900">
                      Trip Note & Advisories
                    </h2>
                  </div>
                  <div
                    className="prose prose-sm prose-stone max-w-none rounded-2xl bg-amber-50/50 border border-amber-100 p-5 text-stone-700"
                    dangerouslySetInnerHTML={{ __html: tripNotesHtml }}
                  />
                </div>
              )}

              {cancellationHtml && (
                <div>
                  <h3 className="text-base font-bold text-stone-900 mb-2">
                    Cancellation & Rescheduling Policy
                  </h3>
                  <div
                    className="prose prose-sm prose-stone max-w-none text-stone-600"
                    dangerouslySetInnerHTML={{ __html: cancellationHtml }}
                  />
                </div>
              )}
            </section>
          )}

          {/* SECTION 7: Why Book This Tour With Us */}
          {whyBookWithUs.length > 0 && (
            <section
              id="why-us"
              className="scroll-mt-32 rounded-3xl border border-emerald-900/10 bg-gradient-to-br from-emerald-950 to-stone-900 p-6 sm:p-8 text-white shadow-lg"
            >
              <h2 className="text-xl font-bold mb-2">
                Why Book This Tour With Bengal Beyond
              </h2>
              <p className="text-sm text-emerald-200/80 mb-6">
                Local expertise, transparent pricing, and dedicated on-ground support across Bangladesh.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {whyBookWithUs.map((vp) => {
                  const IconComp = ICON_MAP[vp.icon_name] || ShieldCheck;
                  return (
                    <div
                      key={vp.id}
                      className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
                    >
                      <IconComp className="h-6 w-6 text-emerald-400 mb-2.5" />
                      <h3 className="font-semibold text-white">{vp.title}</h3>
                      <p className="mt-1 text-xs text-stone-300 leading-relaxed">
                        {vp.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* SECTION 8: FAQ Accordion */}
          {faqs.length > 0 && (
            <section
              id="faq"
              className="scroll-mt-32 rounded-3xl border border-stone-200/80 bg-white p-6 sm:p-8 shadow-sm"
            >
              <h2 className="text-xl font-bold text-stone-900 mb-5">
                Frequently Asked Questions
              </h2>
              <div className="divide-y divide-stone-200">
                {faqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id} className="py-4 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        className="flex w-full items-center justify-between gap-4 text-left"
                      >
                        <span className="font-semibold text-stone-900 text-sm sm:text-base">
                          {faq.q}
                        </span>
                        <ChevronDown
                          className={`h-5 w-5 text-stone-500 shrink-0 transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="mt-2.5 text-sm text-stone-600 leading-relaxed">
                          {faq.answerHtml ? (
                            <div
                              dangerouslySetInnerHTML={{
                                __html: faq.answerHtml,
                              }}
                            />
                          ) : (
                            <p>{faq.a}</p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Traveler Reviews */}
          {reviews?.items?.length > 0 && (
            <section className="rounded-3xl border border-stone-200/80 bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-stone-900">
                  Traveler Reviews ({reviews.summary.total})
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-sm font-bold text-amber-800">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {Number(reviews.summary.averageRating).toFixed(1)} / 5.0
                </span>
              </div>
              <div className="space-y-4">
                {reviews.items.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl bg-stone-50 p-4 border border-stone-100"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-sm text-stone-900">
                        {rev.reviewer_name}
                      </p>
                      <span className="text-xs text-amber-600 font-semibold">
                        {"★".repeat(rev.rating)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-stone-700">
                      {rev.review_text}
                    </p>
                    {rev.admin_reply && (
                      <div className="mt-3 rounded-xl bg-white p-3 text-xs text-stone-600 border-l-2 border-emerald-600">
                        <strong>Bengal Beyond Response:</strong>{" "}
                        {rev.admin_reply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* RIGHT 4 COLUMNS: SECTION 9 — Sticky Glassmorphic Booking Card */}
        <aside
          id="booking"
          className="lg:col-span-4 lg:sticky lg:top-28 rounded-3xl border border-stone-200 bg-white/95 p-6 shadow-xl backdrop-blur-md"
        >
          <div className="flex items-baseline justify-between border-b border-stone-100 pb-4">
            <div>
              <span className="text-xs uppercase tracking-wider text-stone-500">
                From
              </span>
              <p className="text-2xl font-extrabold text-stone-900">
                {formatMoney(pricingBreakdown.unitPrice, tour.currency)}
                <span className="text-xs font-normal text-stone-500">
                  {" "}
                  / person
                </span>
              </p>
            </div>
            {activeDeparture && (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                {activeDeparture.seats_available} seats left
              </span>
            )}
          </div>

          {bookingResult ? (
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center space-y-3">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
              <h3 className="font-bold text-emerald-950">
                {bookingResult.mode === "booking"
                  ? "Seats Reserved!"
                  : "Date Request Sent!"}
              </h3>
              <p className="text-xs text-emerald-800">
                Reference: <strong>{bookingResult.reference}</strong>. Check your
                email for confirmation details.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBookingResult(null);
                  setShowCheckoutForm(false);
                  setIdempotencyKey(makeIdempotencyKey(tour.id));
                }}
                className="w-full rounded-xl bg-emerald-700 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                Book Another Date
              </button>
            </div>
          ) : (
            <form onSubmit={handleBookingSubmit} className="mt-5 space-y-4">
              {/* Departure Date Selector */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  <Calendar className="inline h-3.5 w-3.5 mr-1 text-emerald-600" />
                  Select Departure Date
                </label>
                {hasDepartures ? (
                  <select
                    value={selectedDepartureId}
                    onChange={(e) => setSelectedDepartureId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none"
                  >
                    {departures.map((dep) => (
                      <option
                        key={dep.id}
                        value={dep.id}
                        disabled={dep.seats_available <= 0}
                      >
                        {formatDate(dep.starts_at)} —{" "}
                        {dep.seats_available > 0
                          ? `${dep.seats_available} seats (${formatMoney(
                              dep.effective_price,
                              tour.currency
                            )})`
                          : "Sold Out"}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-600">
                    Flexible private departure — request your preferred date below.
                  </div>
                )}
              </div>

              {/* Package Selector */}
              {tour.packages?.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Select Package Tier
                  </label>
                  <select
                    value={selectedPackageId}
                    onChange={(e) => setSelectedPackageId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none"
                  >
                    {tour.packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name} ({formatMoney(pkg.price_per_person, tour.currency)})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Quantity Counter (1–20) */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Travelers
                </label>
                <div className="flex items-center justify-between rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2">
                  <span className="text-sm text-stone-700">Guests (max {maxSelectableGuests})</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="h-7 w-7 rounded-lg bg-white border border-stone-300 font-bold text-stone-700 hover:bg-stone-100"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-sm font-bold text-stone-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(maxSelectableGuests, q + 1))
                      }
                      className="h-7 w-7 rounded-lg bg-white border border-stone-300 font-bold text-stone-700 hover:bg-stone-100"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Optional Add-ons */}
              {addons.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-stone-700 mb-1.5">
                    Optional Add-ons
                  </p>
                  <div className="space-y-2">
                    {addons.map((addon) => (
                      <label
                        key={addon.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 p-2.5 text-xs cursor-pointer hover:bg-stone-50"
                      >
                        <span className="flex items-center gap-2 text-stone-800">
                          <input
                            type="checkbox"
                            checked={selectedAddonIds.includes(Number(addon.id))}
                            onChange={() => toggleAddon(addon.id)}
                            className="rounded text-emerald-600 focus:ring-emerald-500"
                          />
                          {addon.name}
                        </span>
                        <span className="font-semibold text-stone-700">
                          +{formatMoney(addon.price, tour.currency)}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Price Summary */}
              <div className="rounded-2xl bg-stone-50 p-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>
                    {formatMoney(pricingBreakdown.unitPrice, tour.currency)} ×{" "}
                    {quantity}
                  </span>
                  <span>
                    {formatMoney(pricingBreakdown.baseSubtotal, tour.currency)}
                  </span>
                </div>
                {pricingBreakdown.addonsTotal > 0 && (
                  <div className="flex justify-between text-stone-600">
                    <span>Add-ons</span>
                    <span>
                      {formatMoney(pricingBreakdown.addonsTotal, tour.currency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-stone-200 pt-2 font-bold text-stone-900">
                  <span>Total Estimate</span>
                  <span className="text-emerald-700">
                    {formatMoney(pricingBreakdown.grandTotal, tour.currency)}
                  </span>
                </div>
              </div>

              {/* Expandable Lead Contact & Per-Traveler Details */}
              {showCheckoutForm && (
                <div className="space-y-3 border-t border-stone-200 pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Lead Contact Details
                  </p>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    placeholder="Lead Contact Full Name *"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
                  />
                  <input
                    type="email"
                    required
                    maxLength={254}
                    placeholder="Email Address *"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
                  />
                  <input
                    type="tel"
                    required
                    maxLength={30}
                    placeholder="Phone / WhatsApp (+880...) *"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
                  />
                  <input
                    type="text"
                    maxLength={100}
                    placeholder="Nationality (e.g., Bangladeshi, British)"
                    value={customerNationality}
                    onChange={(e) => setCustomerNationality(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
                  />

                  {hasDepartures ? (
                    <div className="space-y-2 pt-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                        Traveler Roster ({quantity})
                      </p>
                      {travelersList.map((trv, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 space-y-2"
                        >
                          <input
                            type="text"
                            required
                            maxLength={160}
                            placeholder={
                              idx === 0
                                ? "Traveler 1 Full Name *"
                                : `Traveler ${idx + 1} Full Name *`
                            }
                            value={trv.traveler_name}
                            onChange={(e) =>
                              updateTraveler(idx, "traveler_name", e.target.value)
                            }
                            className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={trv.traveler_type}
                              onChange={(e) =>
                                updateTraveler(idx, "traveler_type", e.target.value)
                              }
                              className="rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-xs"
                            >
                              <option value="adult">Adult</option>
                              <option value="child">Child</option>
                              <option value="infant">Infant</option>
                            </select>
                            <input
                              type="text"
                              maxLength={100}
                              placeholder="Nationality"
                              value={trv.nationality}
                              onChange={(e) =>
                                updateTraveler(idx, "nationality", e.target.value)
                              }
                              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <textarea
                      rows={2}
                      placeholder="Preferred travel dates & pickup hotel"
                      value={preferredDateNote}
                      onChange={(e) => setPreferredDateNote(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
                    />
                  )}
                </div>
              )}

              {bookingError && (
                <p role="alert" className="text-xs font-medium text-rose-600">
                  {bookingError}
                </p>
              )}

              {!showCheckoutForm ? (
                <button
                  type="button"
                  onClick={() => setShowCheckoutForm(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700"
                >
                  <span>
                    {hasDepartures ? "Reserve Your Spot" : "Request Custom Date"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <span>
                      {hasDepartures
                        ? "Confirm Reservation"
                        : "Send Date Inquiry"}
                    </span>
                  )}
                </button>
              )}

              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-stone-300 bg-white py-3 text-xs font-semibold text-stone-800 transition hover:bg-stone-50"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" />
                  <span>Ask a Local Expert on WhatsApp</span>
                </a>
              )}
            </form>
          )}
        </aside>
      </div>

      {/* SECTION 10: More Tours Small Cards */}
      {relatedTours.length > 0 && (
        <section className="mt-16 border-t border-stone-200 pt-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-stone-900">
                Explore More Bangladesh Tours
              </h2>
              <p className="text-sm text-stone-500 mt-1">
                Curated journeys across heritage sites, rivers, and tea hills.
              </p>
            </div>
            <Link
              href="/tours"
              className="text-sm font-semibold text-emerald-700 hover:underline"
            >
              View All Tours →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedTours.map((item) => (
              <Link
                key={item.id || item.slug}
                href={`/tours/${item.slug}`}
                className="group overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative h-44 w-full overflow-hidden bg-stone-200">
                  <img
                    src={
                      item.image ||
                      item.cover_image_url ||
                      "/images/placeholder-bangladesh.jpg"
                    }
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-stone-950/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                    {item.days || item.duration_days}{" "}
                    {(item.days || item.duration_days) === 1 ? "Day" : "Days"}
                  </span>
                </div>

                <div className="p-4">
                  <p className="text-xs font-medium text-emerald-700">
                    {item.destination || item.destination_name || "Bangladesh"}
                  </p>
                  <h3 className="mt-1 line-clamp-2 text-sm font-bold text-stone-900 group-hover:text-emerald-700">
                    {item.title}
                  </h3>
                  <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3">
                    <span className="text-xs text-stone-500">From</span>
                    <span className="text-sm font-extrabold text-stone-900">
                      {formatMoney(
                        item.basePrice || item.price || item.base_price,
                        item.currency || item.currency_code || "USD"
                      )}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}