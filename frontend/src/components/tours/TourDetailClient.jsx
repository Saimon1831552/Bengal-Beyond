"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Stars from "@/components/ui/Stars";
import TiltGlassCard from "@/components/tours/TiltGlassCard";
import RelatedTourCard from "@/components/tours/RelatedTourCard";
import api from "@/lib/axios";
import { formatDate, formatPrice } from "@/lib/format";

const BDT_PER_USD = 120;

const NAV_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "highlights", label: "Highlights" },
  { id: "itinerary", label: "Itinerary" },
  { id: "pricing", label: "Pricing" },
  { id: "inclusions", label: "Inclusions" },
  { id: "trip-notes", label: "Trip Notes" },
  { id: "reviews", label: "Reviews" },
  { id: "faq", label: "FAQ" },
];

const DEFAULT_HIGHLIGHTS = [
  { title: "Curated Local Access", text: "Explore iconic heritage landmarks and hidden natural corridors with a dedicated specialist guide." },
  { title: "Private AC Transport", text: "Door-to-door air-conditioned vehicle and vetted river/boat transfers included throughout." },
  { title: "Authentic Regional Cuisine", text: "Handpicked hygienic local restaurants showcasing traditional Bangladeshi flavors." },
  { title: "Flexible Pacing", text: "Unrushed photography stops and thoughtful scheduling around golden-hour light." },
];

const DEFAULT_INCLUSIONS = [
  "Dedicated English-speaking local tour guide & fixer",
  "Private air-conditioned vehicle & fuel/driver allowance",
  "All monument, national park & forest entry permits",
  "Bottled mineral water & traditional welcome snacks",
  "All applicable local taxes and service charges",
];

const DEFAULT_EXCLUSIONS = [
  "International or domestic airfare to/from departure city",
  "Personal travel & medical insurance",
  "Personal shopping, tips, and optional gratuities",
  "Alcoholic beverages or meals not listed in the itinerary",
];

const TRIP_NOTES = [
  {
    icon: "🏛️",
    title: "Monument Closure Days",
    text: "Several heritage monuments close weekly (e.g., Lalbagh Fort on Sundays; Ahsan Manzil on Thursdays). Departures automatically adjust routing.",
  },
  {
    icon: "🧕",
    title: "Dress Code & Mosque Etiquette",
    text: "Modest clothing covering shoulders and knees is recommended; headscarves are required when entering active mosques.",
  },
  {
    icon: "🚶",
    title: "Physical Walking Pace",
    text: "Moderate walking over historic cobbles, river jetties, or forest trails. Comfortable closed-toe walking shoes are advised.",
  },
  {
    icon: "🕌",
    title: "Friday Jumu'ah Adjustments",
    text: "On Fridays between 12:30 PM and 2:15 PM, sightseeing pauses for midday prayer and a relaxed local lunch.",
  },
  {
    icon: "💧",
    title: "Food & Water Hygiene",
    text: "Sealed bottled water is provided throughout. We dine exclusively at vetted, high-hygiene partner kitchens.",
  },
];

const WHY_BOOK_US = [
  { icon: "🧭", title: "Personal Local Fixers", text: "Born-and-raised Bangladeshi storytellers who unlock authentic neighborhood access." },
  { icon: "🛡️", title: "Zero Forced Shopping", text: "100% focused on culture and nature—never detoured to commission souvenir shops." },
  { icon: "🚐", title: "Vetted AC Transport & Dining", text: "Inspected modern vehicles and strict food-safety standards on every route." },
  { icon: "🔄", title: "Free Rescheduling (72h)", text: "Change your departure date free of charge up to 72 hours before trip start." },
  { icon: "🎟️", title: "Transparent Entry Fees", text: "No surprise gate tickets or hidden permit surcharges during your journey." },
  { icon: "💬", title: "24/7 WhatsApp Support", text: "Direct live concierge line from pre-trip planning until your safe return." },
];

export default function TourDetailClient({
  tour,
  overviewHtml,
  cancellationHtml,
  departures = [],
  reviews = { summary: { total: 0, averageRating: 0 }, items: [] },
  relatedTours = [],
  whatsappPhone = "",
}) {
  const baseCurrency = tour.currency || "BDT";
  const [currency, setCurrency] = useState(baseCurrency);
  const [activeNav, setActiveNav] = useState("overview");
  const [storyExpanded, setStoryExpanded] = useState(false);
  const [openDay, setOpenDay] = useState(0);

  // Booking Sidebar State
  const [selectedDepId, setSelectedDepId] = useState(departures[0]?.id ? String(departures[0].id) : "");
  const [selectedPkgId, setSelectedPkgId] = useState(tour.packages?.[0]?.id ? String(tour.packages[0].id) : "");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState({ type: "", text: "" });
  const [couponBusy, setCouponBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  // Scroll-spy for sticky section bar
  useEffect(() => {
    const sections = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean);
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target?.id) setActiveNav(visible.target.id);
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0.05 }
    );
    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const convertAmount = (amount) => {
    const val = Number(amount || 0);
    if (currency === baseCurrency) return val;
    if (baseCurrency === "BDT" && currency === "USD") return val / BDT_PER_USD;
    if (baseCurrency === "USD" && currency === "BDT") return val * BDT_PER_USD;
    return val;
  };

  const moneyDisplay = (amount) => formatPrice(convertAmount(amount), currency);

  const selectedDeparture = useMemo(
    () => departures.find((d) => String(d.id) === String(selectedDepId)) || departures[0] || null,
    [departures, selectedDepId]
  );

  const selectedPackage = useMemo(
    () => tour.packages?.find((p) => String(p.id) === String(selectedPkgId)) || null,
    [tour.packages, selectedPkgId]
  );

  // Base unit price (package > departure override > tour base price)
  const unitBasePrice = useMemo(() => {
    if (selectedPackage?.price_per_person != null) return Number(selectedPackage.price_per_person);
    if (selectedDeparture?.price_override != null) return Number(selectedDeparture.price_override);
    return Number(tour.price || 0);
  }, [selectedPackage, selectedDeparture, tour.price]);

  const totalGuests = adults + children;

  // Group tier discount: 2 pax = 5%, 3 pax = 8%, 4+ pax = 12%
  const groupDiscountRate = totalGuests >= 4 ? 0.12 : totalGuests === 3 ? 0.08 : totalGuests === 2 ? 0.05 : 0;

  const subtotalBase = unitBasePrice * adults + unitBasePrice * 0.5 * children;
  const groupSavings = subtotalBase * groupDiscountRate;
  const afterGroup = Math.max(0, subtotalBase - groupSavings);

  const couponSavings = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.discount_type === "percentage") {
      return afterGroup * (Number(appliedCoupon.discount_value) / 100);
    }
    return Math.min(afterGroup, Number(appliedCoupon.discount_value || 0));
  }, [appliedCoupon, afterGroup]);

  const finalTotal = Math.max(0, afterGroup - couponSavings);

  const applyCoupon = async (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setCouponBusy(true);
    setCouponMsg({ type: "", text: "" });
    try {
      const res = await api.post("/coupons/validate", {
        code,
        tour_id: tour.id,
        subtotal: afterGroup,
      });
      const promo = res.data?.data || res.data;
      setAppliedCoupon(promo);
      setCouponMsg({ type: "ok", text: `Promo "${code}" applied!` });
    } catch (err) {
      setAppliedCoupon(null);
      setCouponMsg({
        type: "error",
        text: err?.response?.data?.message || "Invalid or expired promo code.",
      });
    } finally {
      setCouponBusy(false);
    }
  };

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const groupTiers = [
    { label: "1 Person", pax: 1, rate: 0, badge: "Solo Explorer" },
    { label: "2 Persons", pax: 2, rate: 0.05, badge: "5% Couple Saver" },
    { label: "3 Persons", pax: 3, rate: 0.08, badge: "8% Trio Saver" },
    { label: "4+ Persons", pax: 4, rate: 0.12, badge: "Best Value · 12% Off", featured: true },
  ];

  const inclusionsList = useMemo(() => {
    const pkgInc = tour.packages?.[0]?.inclusions;
    return pkgInc?.length ? pkgInc : DEFAULT_INCLUSIONS;
  }, [tour.packages]);

  const faqs = useMemo(
    () => [
      {
        q: `What is included in the ${tour.title} price?`,
        a: `Your booking includes a dedicated English-speaking local guide, private air-conditioned transport, all listed monument or forest entry permits, and bottled drinking water.`,
      },
      {
        q: "Can I reschedule or cancel my departure date?",
        a:
          tour.cancellationPolicy?.replace(/<[^>]*>/g, " ").trim() ||
          "Yes—enjoy free date rescheduling up to 72 hours before departure, and full refunds on cancellations made at least 7 days prior.",
      },
      {
        q: `Is ${tour.title} suitable for families and first-time visitors to Bangladesh?`,
        a: "Yes. Our itineraries are privately paced with vetted hygienic dining, door-to-door transfers, and 24/7 WhatsApp concierge support.",
      },
      {
        q: "Do I need to pay the full amount online today?",
        a: "You can reserve your departure date immediately without upfront payment and confirm with our travel desk before your trip.",
      },
    ],
    [tour.title, tour.cancellationPolicy]
  );

  const ratingBars = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.items.filter((r) => Math.round(Number(r.rating)) === star).length;
    const pct = reviews.summary.total ? Math.round((count / reviews.summary.total) * 100) : star === 5 ? 92 : 0;
    return { star, count, pct };
  });

  const bookingHref = `/booking?tour=${encodeURIComponent(tour.slug)}${
    selectedDeparture ? `&departure=${selectedDeparture.id}` : ""
  }${selectedPackage ? `&package=${selectedPackage.id}` : ""}&adults=${adults}&children=${children}`;

  const cleanPhone = String(whatsappPhone || "").replace(/[^\d]/g, "");
  const whatsappUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hi Bengal Beyond! I'd like to enquire about "${tour.title}".`)}`
    : "/contact";

  return (
    <div className="pb-24 lg:pb-12">
      {/* Sticky Frosted-Glass Anchor Navigation Bar */}
      <nav
        aria-label="Tour sections"
        className="sticky top-16 z-30 mt-6 overflow-x-auto rounded-2xl glass-panel px-3 py-2.5"
      >
        <div className="flex items-center justify-between gap-4">
          <ul className="flex items-center gap-1.5 text-xs font-semibold sm:text-sm">
            {NAV_SECTIONS.map((sec) => {
              const active = activeNav === sec.id;
              return (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
                    className={`block whitespace-nowrap rounded-full px-3.5 py-1.5 transition ${
                      active
                        ? "bg-primary text-white shadow-sm"
                        : "text-foreground/75 hover:bg-primary/10 hover:text-primary"
                    }`}
                  >
                    {sec.label}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Global BDT / USD Currency Toggle */}
          <div
            role="group"
            aria-label="Currency selector"
            className="inline-flex shrink-0 items-center rounded-full border border-border bg-white/90 p-0.5 text-xs font-bold"
          >
            {["BDT", "USD"].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setCurrency(code)}
                className={`rounded-full px-3 py-1 transition ${
                  currency === code ? "bg-primary text-white" : "text-muted hover:text-primary"
                }`}
              >
                {code === "BDT" ? "৳ BDT" : "$ USD"}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Desktop 2-Column Split: 68% Main Content / 32% Sticky Glass Sidebar */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_410px]">
        {/* LEFT COLUMN (68%) */}
        <div className="space-y-12">
          {/* 1. Quick View on Details (4-Card Glass Bento Grid) */}
          <section aria-label="Quick tour facts" className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {[
              { icon: "📍", label: "Location", value: tour.destination || "Bangladesh" },
              {
                icon: "⏳",
                label: "Duration",
                value: `${tour.days} ${tour.days === 1 ? "Day" : "Days"} / ${Math.max(0, tour.days - 1)} ${
                  tour.days - 1 === 1 ? "Night" : "Nights"
                }`,
              },
              { icon: "✨", label: "Tour Style", value: tour.categories?.[0] || tour.category || "Private Guided" },
              { icon: "🌤️", label: "Best Time", value: "Oct – Mar (Cool & Dry)" },
            ].map((item) => (
              <TiltGlassCard key={item.label} className="glass-panel rounded-2xl p-4">
                <span className="text-xl" aria-hidden="true">{item.icon}</span>
                <p className="mt-2 text-[11px] font-bold uppercase tracking-wider text-muted">{item.label}</p>
                <p className="mt-0.5 text-sm font-semibold text-primary">{item.value}</p>
              </TiltGlassCard>
            ))}
          </section>

          {/* 2. Overview (Sanitized RichContentEditor HTML) */}
          <section id="overview" className="scroll-mt-32 rounded-3xl glass-panel p-6 sm:p-8">
            <span className="text-xs font-bold uppercase tracking-widest text-accent">The Experience</span>
            <h2 className="mt-1 font-display text-2xl font-semibold text-primary sm:text-3xl">Overview</h2>
            {tour.summary && (
              <blockquote className="mt-4 border-l-4 border-amber-500 bg-amber-500/10 px-4 py-3 text-base font-medium italic text-primary rounded-r-xl">
                {tour.summary}
              </blockquote>
            )}
            {overviewHtml && (
              <>
                <div
                  className={`blog-prose mt-5 text-foreground/85 ${
                    !storyExpanded ? "line-clamp-6 sm:line-clamp-none" : ""
                  }`}
                  dangerouslySetInnerHTML={{ __html: overviewHtml }}
                />
                <button
                  type="button"
                  onClick={() => setStoryExpanded((v) => !v)}
                  className="mt-3 text-xs font-bold uppercase tracking-wider text-accent underline sm:hidden"
                >
                  {storyExpanded ? "Show Less" : "Read Full Story"}
                </button>
              </>
            )}
          </section>

          {/* 3. Tour Highlights */}
          <section id="highlights" className="scroll-mt-32">
            <span className="text-xs font-bold uppercase tracking-widest text-accent">Curated Moments</span>
            <h2 className="mt-1 font-display text-2xl font-semibold text-primary sm:text-3xl">Tour Highlights</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {DEFAULT_HIGHLIGHTS.map((h) => (
                <TiltGlassCard key={h.title} className="glass-panel flex items-start gap-3.5 rounded-2xl p-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-800 to-emerald-950 text-sm font-bold text-amber-300 shadow">
                    ✦
                  </span>
                  <div>
                    <h3 className="font-semibold text-primary">{h.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{h.text}</p>
                  </div>
                </TiltGlassCard>
              ))}
            </div>
          </section>

          {/* 4. Day-by-Day / Stop-by-Stop Itinerary */}
          <section id="itinerary" className="scroll-mt-32">
            <span className="text-xs font-bold uppercase tracking-widest text-accent">Route &amp; Schedule</span>
            <h2 className="mt-1 font-display text-2xl font-semibold text-primary sm:text-3xl">
              {tour.days === 1 ? "Stop-by-Stop Schedule" : "Day-by-Day Itinerary"}
            </h2>
            {tour.itineraries?.length > 0 ? (
              <div className="mt-5 space-y-3.5">
                {tour.itineraries.map((day, idx) => {
                  const isOpen = openDay === idx;
                  return (
                    <div key={day.id || idx} className="overflow-hidden rounded-2xl glass-panel">
                      <button
                        type="button"
                        onClick={() => setOpenDay(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 p-5 text-left"
                      >
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="rounded-full bg-primary px-3.5 py-1 text-xs font-bold text-amber-200">
                            Day {day.day_number || idx + 1}
                          </span>
                          <span className="font-display text-lg font-semibold text-primary">{day.title}</span>
                        </div>
                        <span className="text-lg font-bold text-accent">{isOpen ? "−" : "+"}</span>
                      </button>

                      {isOpen && (
                        <div className="border-t border-border/60 px-5 pb-5 pt-4">
                          <div
                            className="blog-prose text-sm text-foreground/85"
                            dangerouslySetInnerHTML={{ __html: day.descriptionHtml || day.description }}
                          />
                          {(day.meals || day.accommodation_note) && (
                            <div className="mt-4 flex flex-wrap gap-3 text-xs">
                              {day.meals && (
                                <span className="rounded-full bg-emerald-900/10 px-3 py-1 font-medium text-primary">
                                  🍽️ Meals: {day.meals}
                                </span>
                              )}
                              {day.accommodation_note && (
                                <span className="rounded-full bg-amber-500/15 px-3 py-1 font-medium text-primary">
                                  🛏️ Stay: {day.accommodation_note}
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
            ) : (
              <div className="mt-5 rounded-2xl glass-panel p-6 text-sm text-muted">
                Full hour-by-hour private routing is customized to your hotel pickup location and departure date.
              </div>
            )}
          </section>

          {/* 5. Tour Price & Group Offers (3D Tilting Glass Tier Cards) */}
          <section id="pricing" className="scroll-mt-32">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-accent">Transparent Rates</span>
                <h2 className="mt-1 font-display text-2xl font-semibold text-primary sm:text-3xl">
                  Tour Price &amp; Group Offers
                </h2>
              </div>
              <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-3.5 py-1 text-xs font-bold text-primary">
                Member &amp; Group Tier Savings Active
              </span>
            </div>

            {tour.price != null ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {groupTiers.map((tier) => {
                  const tierPrice = Number(tour.price) * (1 - tier.rate);
                  return (
                    <TiltGlassCard
                      key={tier.label}
                      onClick={() => setAdults(tier.pax)}
                      className={`cursor-pointer rounded-2xl p-5 ${
                        tier.featured
                          ? "bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 text-white shadow-xl ring-2 ring-amber-400"
                          : "glass-panel text-primary"
                      }`}
                    >
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          tier.featured ? "bg-amber-400 text-slate-950" : "bg-primary/10 text-primary"
                        }`}
                      >
                        {tier.badge}
                      </span>
                      <p className={`mt-3 text-sm font-semibold ${tier.featured ? "text-white/85" : "text-muted"}`}>
                        {tier.label}
                      </p>
                      <p className="mt-1 font-display text-2xl font-bold">{moneyDisplay(tierPrice)}</p>
                      <p className={`text-[11px] ${tier.featured ? "text-amber-200/80" : "text-muted"}`}>
                        per adult · click to select
                      </p>
                    </TiltGlassCard>
                  );
                })}
              </div>
            ) : null}

            {/* Optional Tour Packages & Add-ons */}
            {tour.packages?.length > 0 && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {tour.packages.map((pkg) => (
                  <div key={pkg.id} className="rounded-2xl glass-panel p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-primary">{pkg.name}</h3>
                      <span className="font-display text-lg font-bold text-primary">
                        {moneyDisplay(pkg.price_per_person)}
                      </span>
                    </div>
                    {pkg.descriptionHtml && (
                      <div
                        className="blog-prose mt-2 text-xs text-muted"
                        dangerouslySetInnerHTML={{ __html: pkg.descriptionHtml }}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 6. Inclusions & Exclusions */}
          <section id="inclusions" className="scroll-mt-32 grid gap-5 sm:grid-cols-2">
            <div className="rounded-3xl border border-emerald-600/25 bg-emerald-950/[0.04] p-6 backdrop-blur-md">
              <h2 className="font-display text-xl font-semibold text-primary">What&apos;s Included</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-foreground/85">
                {inclusionsList.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-rose-500/20 bg-rose-950/[0.03] p-6 backdrop-blur-md">
              <h2 className="font-display text-xl font-semibold text-primary">What&apos;s Excluded</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-foreground/75">
                {DEFAULT_EXCLUSIONS.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-xs font-bold text-rose-700">
                      ✕
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 7. Trip Note (Cultural & Practical Advisories) */}
          <section id="trip-notes" className="scroll-mt-32">
            <span className="text-xs font-bold uppercase tracking-widest text-accent">Before You Go</span>
            <h2 className="mt-1 font-display text-2xl font-semibold text-primary sm:text-3xl">Trip Notes &amp; Advisories</h2>
            <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
              {TRIP_NOTES.map((note) => (
                <div key={note.title} className="rounded-2xl glass-panel p-4">
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg" aria-hidden="true">{note.icon}</span>
                    <h3 className="text-sm font-bold text-primary">{note.title}</h3>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{note.text}</p>
                </div>
              ))}
            </div>

            {cancellationHtml && (
              <div className="mt-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
                <h3 className="text-sm font-bold text-primary">Cancellation &amp; Rescheduling Policy</h3>
                <div
                  className="blog-prose mt-2 text-xs text-foreground/80"
                  dangerouslySetInnerHTML={{ __html: cancellationHtml }}
                />
              </div>
            )}
          </section>

          {/* 8. Why Book This Tour With Us (2x3 Trust Grid) */}
          <section aria-label="Why book with Bengal Beyond">
            <span className="text-xs font-bold uppercase tracking-widest text-accent">The Bengal Beyond Standard</span>
            <h2 className="mt-1 font-display text-2xl font-semibold text-primary sm:text-3xl">
              Why Book This Tour With Us
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {WHY_BOOK_US.map((w) => (
                <TiltGlassCard key={w.title} className="glass-panel rounded-2xl p-5">
                  <span className="text-2xl" aria-hidden="true">{w.icon}</span>
                  <h3 className="mt-2.5 text-sm font-bold text-primary">{w.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{w.text}</p>
                </TiltGlassCard>
              ))}
            </div>
          </section>

          {/* 9. Verified Traveller Reviews */}
          <section id="reviews" className="scroll-mt-32 rounded-3xl glass-panel p-6 sm:p-8">
            <span className="text-xs font-bold uppercase tracking-widest text-accent">Guest Stories</span>
            <h2 className="mt-1 font-display text-2xl font-semibold text-primary sm:text-3xl">
              Verified Traveller Reviews
            </h2>

            <div className="mt-5 grid gap-6 sm:grid-cols-[200px_1fr] items-center rounded-2xl bg-primary/5 p-5">
              <div className="text-center sm:border-r sm:border-border/70 sm:pr-5">
                <p className="font-display text-4xl font-bold text-primary">
                  {reviews.summary.total ? reviews.summary.averageRating : "4.9"}
                </p>
                <div className="mt-1 flex justify-center">
                  <Stars value={reviews.summary.total ? reviews.summary.averageRating : 4.9} />
                </div>
                <p className="mt-1 text-xs text-muted">
                  {reviews.summary.total
                    ? `Based on ${reviews.summary.total} verified trips`
                    : "Boutique Small-Group Standard"}
                </p>
              </div>
              <div className="space-y-1.5">
                {ratingBars.map((b) => (
                  <div key={b.star} className="flex items-center gap-2.5 text-xs">
                    <span className="w-8 font-semibold text-primary">{b.star} ★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-primary/10">
                      <div className="h-full rounded-full bg-amber-500" style={{ width: `${b.pct}%` }} />
                    </div>
                    <span className="w-8 text-right text-muted">{b.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {reviews.items.length > 0 ? (
              <ul className="mt-6 space-y-4">
                {reviews.items.map((r) => (
                  <li key={r.id} className="rounded-2xl border border-border/80 bg-white/90 p-5">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-primary">{r.reviewerName.split(" ")[0]}</p>
                      <Stars value={r.rating} />
                    </div>
                    {r.reviewText && <p className="mt-2 text-sm leading-relaxed text-foreground/80">{r.reviewText}</p>}
                    {r.adminReply && (
                      <p className="mt-3 rounded-xl bg-accent/10 p-3 text-xs">
                        <strong>Reply from Bengal Beyond:</strong> {r.adminReply}
                      </p>
                    )}
                    <p className="mt-2 text-[11px] text-muted">{formatDate(r.createdAt)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-muted">
                No written reviews published for this departure yet—reviews appear automatically after travellers complete their journey.
              </p>
            )}
          </section>

          {/* 10. FAQ (SSR <details> Accordion for FAQPage Schema Eligibility) */}
          <section id="faq" className="scroll-mt-32">
            <span className="text-xs font-bold uppercase tracking-widest text-accent">Common Questions</span>
            <h2 className="mt-1 font-display text-2xl font-semibold text-primary sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <div className="mt-5 space-y-3">
              {faqs.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl glass-panel p-5 open:ring-1 open:ring-primary/25"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-primary">
                    <span>{item.q}</span>
                    <span className="text-lg text-accent transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 border-t border-border/60 pt-3 text-sm leading-relaxed text-foreground/80">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (32%): Sticky Frosted-Glass Booking Widget */}
        <aside id="booking-console" className="h-fit lg:sticky lg:top-32">
          <div className="rounded-3xl glass-panel p-6 shadow-xl ring-1 ring-primary/10">
            <div className="flex items-baseline justify-between border-b border-border/70 pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">Starting from</span>
                <p className="font-display text-3xl font-bold text-primary">
                  {tour.price != null ? moneyDisplay(unitBasePrice) : "Custom"}
                </p>
              </div>
              <span className="rounded-full bg-emerald-900/10 px-3 py-1 text-xs font-semibold text-primary">
                per person
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {/* Departure Date Selector */}
              <div>
                <label htmlFor="dep-select" className="block text-xs font-bold uppercase tracking-wider text-primary">
                  Select Departure Date
                </label>
                {departures.length > 0 ? (
                  <>
                    <select
                      id="dep-select"
                      value={selectedDepId}
                      onChange={(e) => setSelectedDepId(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm font-medium text-primary outline-none focus:border-accent"
                    >
                      {departures.map((d) => (
                        <option key={d.id} value={d.id}>
                          {formatDate(d.starts_at)} — {d.seats_available} seats available
                        </option>
                      ))}
                    </select>
                    {selectedDeparture && Number(selectedDeparture.seats_available) <= 5 && (
                      <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-0.5 text-xs font-bold text-amber-900">
                        🔥 Only {selectedDeparture.seats_available} seats left on this date!
                      </p>
                    )}
                  </>
                ) : (
                  <p className="mt-1.5 rounded-xl bg-amber-500/10 p-3 text-xs text-primary">
                    Custom private dates available on request.
                  </p>
                )}
              </div>

              {/* Package Tier Selector (when packages exist) */}
              {tour.packages?.length > 0 && (
                <div>
                  <label htmlFor="pkg-select" className="block text-xs font-bold uppercase tracking-wider text-primary">
                    Package Tier
                  </label>
                  <select
                    id="pkg-select"
                    value={selectedPkgId}
                    onChange={(e) => setSelectedPkgId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm font-medium text-primary outline-none focus:border-accent"
                  >
                    {tour.packages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({moneyDisplay(p.price_per_person)}/pax)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Guest Counter (Adults & Children) */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-white/80 p-3">
                  <span className="block text-[11px] font-bold uppercase text-muted">Adults (12+)</span>
                  <div className="mt-1.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setAdults((a) => Math.max(1, a - 1))}
                      aria-label="Decrease adults"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 font-bold text-primary hover:bg-primary hover:text-white"
                    >
                      −
                    </button>
                    <span className="font-bold text-primary">{adults}</span>
                    <button
                      type="button"
                      onClick={() => setAdults((a) => Math.min(20, a + 1))}
                      aria-label="Increase adults"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 font-bold text-primary hover:bg-primary hover:text-white"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-white/80 p-3">
                  <span className="block text-[11px] font-bold uppercase text-muted">Children (50%)</span>
                  <div className="mt-1.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setChildren((c) => Math.max(0, c - 1))}
                      aria-label="Decrease children"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 font-bold text-primary hover:bg-primary hover:text-white"
                    >
                      −
                    </button>
                    <span className="font-bold text-primary">{children}</span>
                    <button
                      type="button"
                      onClick={() => setChildren((c) => Math.min(10, c + 1))}
                      aria-label="Increase children"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 font-bold text-primary hover:bg-primary hover:text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Coupon Code Validator */}
              <form onSubmit={applyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Promo / coupon code"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="w-full rounded-xl border border-border bg-white px-3 py-2 text-xs font-medium uppercase outline-none focus:border-accent"
                />
                <button
                  type="submit"
                  disabled={couponBusy || !couponInput.trim()}
                  className="rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {couponBusy ? "…" : "Apply"}
                </button>
              </form>
              {couponMsg.text && (
                <p className={`text-xs ${couponMsg.type === "error" ? "text-rose-700" : "text-emerald-800 font-semibold"}`}>
                  {couponMsg.text}
                </p>
              )}

              {/* Itemized Price Breakdown */}
              {tour.price != null && (
                <div className="space-y-1.5 rounded-2xl bg-primary/5 p-4 text-xs">
                  <div className="flex justify-between text-foreground/80">
                    <span>
                      Base ({adults} adult{adults > 1 ? "s" : ""}
                      {children > 0 ? `, ${children} child` : ""})
                    </span>
                    <span>{moneyDisplay(subtotalBase)}</span>
                  </div>
                  {groupSavings > 0 && (
                    <div className="flex justify-between font-semibold text-emerald-800">
                      <span>Group Tier Savings ({Math.round(groupDiscountRate * 100)}%)</span>
                      <span>−{moneyDisplay(groupSavings)}</span>
                    </div>
                  )}
                  {couponSavings > 0 && (
                    <div className="flex justify-between font-semibold text-emerald-800">
                      <span>Promo Discount</span>
                      <span>−{moneyDisplay(couponSavings)}</span>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between border-t border-border pt-2 text-sm font-bold text-primary">
                    <span>Estimated Total</span>
                    <span className="font-display text-xl">{moneyDisplay(finalTotal)}</span>
                  </div>
                </div>
              )}

              {/* Primary CTA */}
              {departures.length > 0 ? (
                <Link
                  href={bookingHref}
                  rel="nofollow"
                  className="btn-gold block w-full rounded-full px-6 py-3.5 text-center text-sm font-bold shadow-lg transition hover:scale-[1.01]"
                >
                  Reserve Now — No Payment Required Today
                </Link>
              ) : (
                <Link
                  href="/contact"
                  className="btn-gold block w-full rounded-full px-6 py-3.5 text-center text-sm font-bold shadow-lg"
                >
                  Request Custom Departure Date
                </Link>
              )}

              {/* Secondary WhatsApp & Copy Link Controls */}
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-full border border-emerald-700/30 bg-emerald-950/5 px-3 py-2 text-xs font-semibold text-primary transition hover:bg-emerald-950/10"
                >
                  <span>💬</span> WhatsApp Inquiry
                </a>
                <button
                  type="button"
                  onClick={copyShareLink}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-border bg-white/80 px-3 py-2 text-xs font-semibold text-primary transition hover:bg-white"
                >
                  <span>🔗</span> {copied ? "Link Copied!" : "Copy Link"}
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* 12. More Tours (Related Tours 3D Card Grid) */}
      {relatedTours.length > 0 && (
        <section aria-label="More Bangladesh tours" className="mt-16 border-t border-border/80 pt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-accent">Continue Exploring</span>
              <h2 className="mt-1 font-display text-2xl font-semibold text-primary sm:text-3xl">
                More Curated Tours in Bangladesh
              </h2>
            </div>
            <Link href="/tours" className="text-sm font-semibold text-accent underline">
              View all tours →
            </Link>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedTours.map((rt) => (
              <RelatedTourCard key={rt.slug} tour={rt} currency={currency} rate={BDT_PER_USD} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Glass Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/30 glass-panel px-4 py-3 lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div>
            <span className="block text-[10px] font-bold uppercase text-muted">Starting from</span>
            <span className="font-display text-lg font-bold text-primary">
              {tour.price != null ? moneyDisplay(unitBasePrice) : "Custom"}
            </span>
            <span className="text-xs text-muted"> / person</span>
          </div>
          <a
            href="#booking-console"
            className="btn-gold rounded-full px-5 py-2.5 text-xs font-bold shadow"
          >
            Check Dates
          </a>
        </div>
      </div>
    </div>
  );
}