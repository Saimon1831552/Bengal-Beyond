// frontend/src/app/(public)/refund-policy/page.js
import Link from "next/link";
import {
  ShieldCheck,
  CalendarClock,
  RefreshCw,
  AlertCircle,
  CreditCard,
  CloudRain,
  HelpCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
} from "lucide-react";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/seo";
import { faqJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import { getSiteInfo } from "@/services/content";

export const revalidate = 3600;

const LAST_UPDATED = "December 2026";
const LAST_UPDATED_ISO = "2026-12-01";

const REFUND_TIERS = [
  {
    window: "14+ Days Before Departure",
    badge: "Full Flexibility",
    refundPercent: "100% Refund",
    feeNote: "Minus non-refundable payment gateway processing fee (approx. 2.5%–3%)",
    accent: "emerald",
    summary:
      "Cancel at least 14 full days prior to your scheduled tour start time for a full refund of your tour fare.",
  },
  {
    window: "7 to 13 Days Before Departure",
    badge: "Partial Refund",
    refundPercent: "75% Refund",
    feeNote: "25% retained to cover reserved transport, guide allocation & permits",
    accent: "teal",
    summary:
      "Cancellations made between 7 and 13 days before departure qualify for a 75% refund or 100% free date rescheduling.",
  },
  {
    window: "72 Hours to 6 Days Prior",
    badge: "Reschedule Recommended",
    refundPercent: "50% Refund",
    feeNote: "Or convert 100% of paid balance into a 12-month Bengal Beyond travel credit",
    accent: "amber",
    summary:
      "50% refund applies within 6 days of departure. Switching to a future date or issuing a travel voucher incurs zero penalty.",
  },
  {
    window: "Less Than 72 Hours / No-Show",
    badge: "Last-Minute Window",
    refundPercent: "Non-Refundable",
    feeNote: "Pre-paid Sundarbans forest permits, domestic flights & boat charters cannot be recovered",
    accent: "rose",
    summary:
      "Within 72 hours of departure or in the event of a no-show, third-party vendor commitments are finalized and non-refundable.",
  },
];

const POLICY_FAQS = [
  {
    id: "rf-1",
    q: "How long does it take to receive my refund from Bengal Beyond?",
    a: "Once your cancellation request is approved, refunds are initiated within 3 business days. Bank card and mobile financial service (bKash/Nagad) reversals typically reflect on your statement within 5 to 10 business days depending on your issuing bank.",
  },
  {
    id: "rf-2",
    q: "Can I reschedule my Bangladesh tour date instead of cancelling?",
    a: "Yes. You can reschedule your departure date free of charge up to 72 hours before departure, subject to guide and vessel availability. Any seasonal rate difference between the original and new dates will apply.",
  },
  {
    id: "rf-3",
    q: "What happens if my Sundarbans or river cruise is cancelled due to cyclone warnings?",
    a: "If Bangladesh Inland Water Transport Authority (BIWTA) or Forest Department authorities suspend operations due to severe weather or force majeure, you receive a 100% full refund or priority rebooking at no extra cost.",
  },
  {
    id: "rf-4",
    q: "Are domestic flights, train tickets, and forest permits refundable?",
    a: "Third-party tickets—including Biman Bangladesh/US-Bangla domestic flights, Bangladesh Railway tickets, and Sundarbans foreign tourist forest permits—follow the issuing authority's cancellation rules once issued.",
  },
  {
    id: "rf-5",
    q: "How do I submit an official cancellation or refund request?",
    a: "Email your booking reference number and lead traveler name from the email address used at checkout, or submit a request through your Bengal Beyond traveler dashboard.",
  },
];

export async function generateMetadata() {
  return buildMetadata({
    title: "Refund & Cancellation Policy | Transparent Bangladesh Tour Booking Terms",
    description:
      "Read Bengal Beyond's clear refund, cancellation, and free rescheduling policy for Bangladesh day tours, Sundarbans cruises, and multi-day holiday packages.",
    path: "/refund-policy",
    keywords: [
      "Bengal Beyond refund policy",
      "Bangladesh tour cancellation policy",
      "tour booking refund terms Bangladesh",
      "Sundarbans cruise cancellation refund",
      "free tour rescheduling Bangladesh",
    ],
  });
}

export default async function RefundPolicyPage() {
  const siteInfo = await getSiteInfo().catch(() => ({}));
  const contactEmail =
    siteInfo?.email || siteInfo?.contact_email || "support@bengalbeyond.com";
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://bengal-beyond-production.up.railway.app";

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Refund & Cancellation Policy", path: "/refund-policy" },
  ];

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Refund & Cancellation Policy | Bengal Beyond",
      description:
        "Official tour cancellation timelines, refund eligibility tiers, weather rescheduling protections, and refund processing times for Bengal Beyond bookings.",
      url: `${siteUrl}/refund-policy`,
      dateModified: LAST_UPDATED_ISO,
      inLanguage: "en",
      publisher: {
        "@type": "TravelAgency",
        name: "Bengal Beyond",
        url: siteUrl,
      },
    },
    faqJsonLd(POLICY_FAQS),
    breadcrumbJsonLd(breadcrumbs),
  ];

  return (
    <main className="min-h-screen bg-gradient-to-b from-stone-50 via-white to-stone-50 pb-24 pt-6">
      <Container>
        <Breadcrumbs items={breadcrumbs} />

        {/* HERO BANNER WITH SUBTLE 3D DEPTH & GLASSMORPHISM */}
        <section className="relative mt-4 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-teal-950 to-stone-900 px-6 py-12 text-white shadow-2xl sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl"
          />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-200 backdrop-blur-md">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Traveler Protection Guarantee • Updated {LAST_UPDATED}</span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-tight">
              Refund &amp; Cancellation Policy
            </h1>

            <p className="mt-4 text-base leading-relaxed text-stone-200 sm:text-lg">
              Plans change—especially when exploring rivers, heritage cities, and coastal sanctuaries. Our policy is built on clear timelines, zero hidden deductions, and complimentary date changes up to 72 hours before departure.
            </p>

            {/* Quick Key Highlights Strip */}
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-emerald-300">
                  14+ Days Prior
                </p>
                <p className="mt-1 text-xl font-bold text-white">100% Refund</p>
                <p className="mt-0.5 text-xs text-stone-300">Full fare returned</p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-amber-300">
                  Up to 72 Hours Prior
                </p>
                <p className="mt-1 text-xl font-bold text-white">Free Reschedule</p>
                <p className="mt-0.5 text-xs text-stone-300">Zero date-change fee</p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-teal-300">
                  Processing Speed
                </p>
                <p className="mt-1 text-xl font-bold text-white">5–10 Bus. Days</p>
                <p className="mt-0.5 text-xs text-stone-300">Direct to original method</p>
              </div>
            </div>
          </div>
        </section>

        {/* 12-COLUMN CONTENT + STICKY NAVIGATION */}
        <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Sticky Glassmorphic Table of Contents (Left 4 Cols) */}
          <aside className="lg:sticky lg:top-24 lg:col-span-4 space-y-6">
            <nav
              aria-label="Policy sections"
              className="rounded-3xl border border-stone-200/90 bg-white/90 p-6 shadow-sm backdrop-blur-md"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                On This Page
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                {[
                  { href: "#cancellation-schedule", label: "1. Cancellation & Refund Tiers" },
                  { href: "#free-rescheduling", label: "2. Free Date Rescheduling & Credits" },
                  { href: "#non-refundable-items", label: "3. Permits, Flights & Third-Party Costs" },
                  { href: "#weather-force-majeure", label: "4. Weather & Operator Cancellations" },
                  { href: "#refund-timeline", label: "5. How & When Refunds Are Paid" },
                  { href: "#policy-faq", label: "6. Refund Frequently Asked Questions" },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="flex items-center justify-between rounded-xl px-3.5 py-2.5 font-medium text-stone-700 transition-all duration-200 hover:translate-x-1 hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-50" />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Support Contact Card */}
            <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-teal-50/60 p-6 shadow-sm">
              <h2 className="text-base font-bold text-emerald-950">
                Need to Modify an Upcoming Booking?
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-emerald-900/80">
                Include your booking reference code (e.g., <code className="font-mono font-semibold">BB-2026-...</code>) so our Dhaka operations desk can process your request immediately.
              </p>
              <div className="mt-4 space-y-2.5">
                <a
                  href={`mailto:${contactEmail}?subject=Booking%20Refund%20or%20Reschedule%20Request`}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white shadow-md shadow-emerald-700/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-800"
                >
                  <Mail className="h-4 w-4" />
                  <span>Email Support Desk</span>
                </a>
                <Link
                  href="/contact"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-50"
                >
                  <span>Open Support Form</span>
                </Link>
              </div>
            </div>
          </aside>

          {/* Main Policy Sections (Right 8 Cols) */}
          <div className="space-y-8 lg:col-span-8">
            {/* SECTION 1: Cancellation Tiers */}
            <section
              id="cancellation-schedule"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <CalendarClock className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-stone-900">
                    1. Standard Cancellation &amp; Refund Schedule
                  </h2>
                  <p className="text-xs text-stone-500">
                    Calculated based on Dhaka local time (BST, UTC+6) prior to tour start time
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-stone-600">
                Unless a specific tour page lists custom expedition terms (such as chartered luxury cruisers or peak-season domestic flight packages), all Bengal Beyond bookings follow the sliding refund schedule below:
              </p>

              {/* Interactive Hover Cards Grid */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {REFUND_TIERS.map((tier) => (
                  <div
                    key={tier.window}
                    className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-stone-50/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:bg-white hover:shadow-lg"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        {tier.badge}
                      </span>
                      <span className="text-base font-extrabold text-stone-900">
                        {tier.refundPercent}
                      </span>
                    </div>

                    <h3 className="mt-3 text-sm font-bold text-stone-900">
                      {tier.window}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                      {tier.summary}
                    </p>
                    <p className="mt-3 border-t border-stone-200/70 pt-2.5 text-[11px] font-medium text-stone-500">
                      {tier.feeNote}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 2: Free Rescheduling & Travel Credits */}
            <section
              id="free-rescheduling"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
                  <RefreshCw className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  2. Free Date Rescheduling &amp; 100% Travel Credits
                </h2>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600">
                <p>
                  We encourage travelers to move their dates rather than lose funds to last-minute cancellations:
                </p>
                <ul className="space-y-2.5 pt-1">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>One Free Date Change:</strong> Move any day tour or private package up to <strong>72 hours before departure</strong> with zero administrative fee.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>12-Month Transferable Credit:</strong> Convert 100% of your paid tour balance into a Bengal Beyond credit voucher valid for any destination across Bangladesh for 12 months.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>Guest Name Substitution:</strong> Transfer your seat to another traveler free of charge up to 48 hours prior (excluding named airline tickets and issued forest permits).
                    </span>
                  </li>
                </ul>
              </div>
            </section>

            {/* SECTION 3: Non-Refundable Third-Party Components */}
            <section
              id="non-refundable-items"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                  <AlertCircle className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  3. Permits, Domestic Flights &amp; Non-Refundable Items
                </h2>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-stone-600">
                Certain components are purchased immediately upon booking confirmation from government authorities or third-party carriers and are governed by their respective policies:
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    title: "Sundarbans Forest & Armed Guard Permits",
                    desc: "Government-issued entry fees and foreign visitor permits are non-refundable once registered with the Forest Department.",
                  },
                  {
                    title: "Domestic Air & Railway Tickets",
                    desc: "Flights (Dhaka–Cox's Bazar, Sylhet, Saidpur, Jashore) and intercity train tickets follow airline/Bangladesh Railway refund deductions.",
                  },
                  {
                    title: "Private Vessel & Resort Charters",
                    desc: "Full-boat charters and boutique eco-resort buyouts during peak winter holidays (Dec 15 – Jan 15) require 21 days' notice.",
                  },
                  {
                    title: "Payment Gateway Charges",
                    desc: "Card, bKash, Nagad, and international wire processing fees charged by payment processors (2.5%–3.5%) are non-recoverable.",
                  },
                ].map((box) => (
                  <div
                    key={box.title}
                    className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-4"
                  >
                    <h3 className="text-sm font-bold text-stone-900">{box.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      {box.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 4: Weather & Operator Cancellations */}
            <section
              id="weather-force-majeure"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                  <CloudRain className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  4. Severe Weather, Cyclone Alerts &amp; Operator Cancellations
                </h2>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-stone-600">
                Traveler safety always comes first. If Bengal Beyond cancels a departure due to cyclone warnings, BIWTA river navigation bans, official strikes/hartals, or minimum group size not being met, you may choose between:
              </p>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                  <p className="text-sm font-bold text-emerald-950">
                    Option A: 100% Full Refund
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-900/80">
                    Every taka or dollar paid for the cancelled tour is refunded in full with zero deductions.
                  </p>
                </div>
                <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-4">
                  <p className="text-sm font-bold text-teal-950">
                    Option B: Priority Rebooking
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-teal-900/80">
                    Move your trip to the next available safe departure date or switch to an inland heritage itinerary.
                  </p>
                </div>
              </div>
            </section>

            {/* SECTION 5: Refund Processing Timeline */}
            <section
              id="refund-timeline"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <CreditCard className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  5. How &amp; When Refunds Are Issued
                </h2>
              </div>

              <ol className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  {
                    step: "Step 1 • Day 0",
                    title: "Submit Request",
                    desc: "Request cancellation via your account dashboard or reply to your booking confirmation email.",
                  },
                  {
                    step: "Step 2 • Within 72h",
                    title: "Approval & Breakdown",
                    desc: "Our billing team sends an itemized refund calculation and initiates the gateway reversal.",
                  },
                  {
                    step: "Step 3 • 5–10 Days",
                    title: "Funds Credited",
                    desc: "Refunds return automatically to your original Visa/Mastercard, bKash, Nagad, or bank account.",
                  },
                ].map((item) => (
                  <li
                    key={item.step}
                    className="rounded-2xl border border-stone-200 bg-stone-50 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
                  >
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <Clock className="h-3.5 w-3.5" />
                      {item.step}
                    </span>
                    <h3 className="mt-1.5 text-sm font-bold text-stone-900">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      {item.desc}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            {/* SECTION 6: FAQ (Matches FAQPage JSON-LD Schema) */}
            <section
              id="policy-faq"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <HelpCircle className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  6. Refund &amp; Cancellation FAQs
                </h2>
              </div>

              <div className="mt-5 divide-y divide-stone-200">
                {POLICY_FAQS.map((faq) => (
                  <details
                    key={faq.id}
                    className="group py-4 first:pt-0 last:pb-0"
                    open={faq.id === "rf-1"}
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-stone-900 transition hover:text-emerald-700">
                      <span className="text-sm sm:text-base">{faq.q}</span>
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-bold text-stone-600 transition-transform duration-200 group-open:rotate-45 group-open:bg-emerald-100 group-open:text-emerald-800">
                        +
                      </span>
                    </summary>
                    <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                      {faq.a}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          </div>
        </div>
      </Container>

      <JsonLd data={schemas} />
    </main>
  );
}