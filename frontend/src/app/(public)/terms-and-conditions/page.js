// frontend/src/app/(public)/terms-and-conditions/page.js
import Link from "next/link";
import {
  FileText,
  Scale,
  UserCheck,
  ShieldAlert,
  Compass,
  CreditCard,
  AlertCircle,
  Copyright,
  HelpCircle,
  ArrowRight,
  CheckCircle2,
  Mail,
  Landmark,
} from "lucide-react";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/seo";
import { faqJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import { getSiteInfo } from "@/services/content";

export const revalidate = 3600;

const LAST_UPDATED = "December 2026";
const LAST_UPDATED_ISO = "2026-12-03";

const CORE_CLAUSES = [
  {
    title: "Booking Agreement & Confirmation",
    badge: "Binding Contract",
    icon: FileText,
    summary:
      "A booking becomes confirmed once you receive an official Bengal Beyond booking reference and voucher via email following deposit or full payment settlement.",
  },
  {
    title: "Passports, Visas & Permits",
    badge: "Traveler Responsibility",
    icon: UserCheck,
    summary:
      "Travelers must hold a passport valid for at least 6 months beyond travel dates, obtain valid Bangladesh entry visas, and submit accurate ID details for restricted permits.",
  },
  {
    title: "Itinerary Adjustments & Safety",
    badge: "Field Safety Priority",
    icon: Compass,
    summary:
      "Tidal schedules in the Sundarbans, river navigation advisories, or local road conditions may require route adjustments to protect guest safety without reducing tour value.",
  },
  {
    title: "Governing Law & Jurisdiction",
    badge: "Bangladesh Law",
    icon: Landmark,
    summary:
      "These Terms & Conditions are governed by the laws of the People's Republic of Bangladesh, with exclusive jurisdiction in the courts of Dhaka.",
  },
];

const TERMS_FAQS = [
  {
    id: "tc-1",
    q: "When does my Bengal Beyond tour booking become legally confirmed?",
    a: "Your reservation is confirmed once your online payment or agreed advance deposit clears and Bengal Beyond issues a written confirmation email containing your unique booking reference code.",
  },
  {
    id: "tc-2",
    q: "Is travel insurance mandatory for joining tours in Bangladesh?",
    a: "Comprehensive personal travel and medical evacuation insurance is strongly recommended for all domestic travelers and mandatory for international guests joining multi-day expeditions, Sundarbans cruises, or Chittagong Hill Tracts treks.",
  },
  {
    id: "tc-3",
    q: "What happens if tidal conditions or weather force a route change during a tour?",
    a: "In deltaic regions like the Sundarbans or Tanguar Haor, our expedition leaders and licensed captains reserve the right to modify anchorage points or creek routes for safety. Comparable alternative excursions are arranged wherever feasible.",
  },
  {
    id: "tc-4",
    q: "Am I responsible for obtaining my own Bangladesh visa and Hill Tracts permits?",
    a: "Each traveler is responsible for securing their own Bangladesh visa (or Visa on Arrival eligibility). For Chittagong Hill Tracts and Sundarbans Forest Department entry permits, Bengal Beyond submits the paperwork on your behalf once you provide clear passport/NID copies on time.",
  },
  {
    id: "tc-5",
    q: "Where can I review payment, refund, and sustainability rules referenced in these Terms?",
    a: "Our Payment Policy, Refund & Cancellation Policy, and Responsible Travel Policy form an integral part of these Terms & Conditions and are linked directly from this page and our site footer.",
  },
];

export async function generateMetadata() {
  return buildMetadata({
    title: "Terms & Conditions | Tour Booking Agreement & Policies | Bengal Beyond",
    description:
      "Read the official Terms & Conditions governing tour bookings, traveler eligibility, permits, itinerary changes, liability, and payments on Bengal Beyond.",
    path: "/terms-and-conditions",
    keywords: [
      "Bengal Beyond terms and conditions",
      "Bangladesh tour booking terms",
      "travel agency terms of service Bangladesh",
      "Sundarbans tour booking agreement",
      "Bengal Beyond legal policies",
    ],
  });
}

export default async function TermsAndConditionsPage() {
  const siteInfo = await getSiteInfo().catch(() => ({}));
  const contactEmail =
    siteInfo?.email || siteInfo?.contact_email || "support@bengalbeyond.com";
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://bengal-beyond-production.up.railway.app";

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Terms & Conditions", path: "/terms-and-conditions" },
  ];

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Terms & Conditions | Bengal Beyond",
      description:
        "Official Terms and Conditions for booking tours, cruises, and travel packages with Bengal Beyond in Bangladesh.",
      url: `${siteUrl}/terms-and-conditions`,
      dateModified: LAST_UPDATED_ISO,
      inLanguage: "en",
      publisher: {
        "@type": "TravelAgency",
        name: "Bengal Beyond",
        url: siteUrl,
      },
    },
    faqJsonLd(TERMS_FAQS),
    breadcrumbJsonLd(breadcrumbs),
  ];

  return (
    <main className="min-h-screen bg-gradient-to-b from-stone-50 via-white to-stone-50 pb-24 pt-6">
      <Container>
        <Breadcrumbs items={breadcrumbs} />

        {/* HERO BANNER WITH 3D DEPTH & GLASSMORPHISM */}
        <section className="relative mt-4 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-teal-950 to-stone-900 px-6 py-12 text-white shadow-2xl sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl"
          />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-200 backdrop-blur-md">
              <Scale className="h-4 w-4 text-emerald-400" />
              <span>Service Agreement • Effective {LAST_UPDATED}</span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-tight">
              Terms &amp; Conditions
            </h1>

            <p className="mt-4 text-base leading-relaxed text-stone-200 sm:text-lg">
              Please review these Terms &amp; Conditions carefully before reserving a tour, river expedition, or custom travel package with Bengal Beyond. Using our website or completing a booking constitutes acceptance of these terms.
            </p>

            {/* Quick Summary Strip */}
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-emerald-300">
                  Operator Entity
                </p>
                <p className="mt-1 text-xl font-bold text-white">Bengal Beyond</p>
                <p className="mt-0.5 text-xs text-stone-300">Dhaka, Bangladesh</p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-amber-300">
                  Jurisdiction
                </p>
                <p className="mt-1 text-xl font-bold text-white">Dhaka Courts</p>
                <p className="mt-0.5 text-xs text-stone-300">Laws of Bangladesh</p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-teal-300">
                  Related Policies
                </p>
                <p className="mt-1 text-xl font-bold text-white">3 Incorporated</p>
                <p className="mt-0.5 text-xs text-stone-300">Payment, Refund &amp; Eco Rules</p>
              </div>
            </div>
          </div>
        </section>

        {/* 12-COLUMN CONTENT + STICKY NAVIGATION */}
        <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Sticky Glassmorphic Table of Contents (Left 4 Cols) */}
          <aside className="lg:sticky lg:top-24 lg:col-span-4 space-y-6">
            <nav
              aria-label="Terms and conditions sections"
              className="rounded-3xl border border-stone-200/90 bg-white/90 p-6 shadow-sm backdrop-blur-md"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                On This Page
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                {[
                  { href: "#key-principles", label: "1. Core Agreement Summary" },
                  { href: "#booking-payments", label: "2. Bookings, Pricing & Payments" },
                  { href: "#traveler-obligations", label: "3. Visas, Permits & Health" },
                  { href: "#itinerary-changes", label: "4. Itinerary Changes & Cancellations" },
                  { href: "#liability-insurance", label: "5. Limitation of Liability & Insurance" },
                  { href: "#ip-governing-law", label: "6. Intellectual Property & Governing Law" },
                  { href: "#terms-faq", label: "7. Terms & Conditions FAQs" },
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

            {/* Cross-Policy & Legal Contact Card */}
            <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-teal-50/60 p-6 shadow-sm">
              <h2 className="text-base font-bold text-emerald-950">
                Incorporated Companion Policies
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-emerald-900/80">
                Your booking is also governed by our dedicated payment, refund, and sustainability rules:
              </p>
              <div className="mt-4 space-y-2">
                <Link
                  href="/payment-policy"
                  className="flex w-full items-center justify-between rounded-2xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-50"
                >
                  <span>Payment Policy</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/refund-policy"
                  className="flex w-full items-center justify-between rounded-2xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-50"
                >
                  <span>Refund &amp; Cancellation Policy</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <a
                  href={`mailto:${contactEmail}?subject=Terms%20and%20Conditions%20Inquiry`}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white shadow-md shadow-emerald-700/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-800"
                >
                  <Mail className="h-4 w-4" />
                  <span>Ask a Legal / Booking Question</span>
                </a>
              </div>
            </div>
          </aside>

          {/* Main Policy Sections (Right 8 Cols) */}
          <div className="space-y-8 lg:col-span-8">
            {/* SECTION 1: Core Agreement Summary */}
            <section
              id="key-principles"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <FileText className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-stone-900">
                    1. Scope &amp; Core Agreement Principles
                  </h2>
                  <p className="text-xs text-stone-500">
                    Applies to all website users, inquiry submissions, and confirmed bookings
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {CORE_CLAUSES.map((clause) => {
                  const Icon = clause.icon;
                  return (
                    <div
                      key={clause.title}
                      className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-stone-50/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:bg-white hover:shadow-lg"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition-transform duration-300 group-hover:scale-110">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                          {clause.badge}
                        </span>
                      </div>

                      <h3 className="mt-3.5 text-sm font-bold text-stone-900">
                        {clause.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                        {clause.summary}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* SECTION 2: Bookings, Pricing & Payments */}
            <section
              id="booking-payments"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
                  <CreditCard className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  2. Reservations, Pricing &amp; Payment Terms
                </h2>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600">
                <ul className="space-y-2.5">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>Accurate Traveler Details:</strong> The lead person making the reservation must be at least 18 years old and warrants that all guest names, ages, nationalities, and contact details are accurate.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>Price Validity:</strong> Quoted tour prices are guaranteed once a deposit or full payment is received. Prior to payment, prices remain subject to change due to government permit fee revisions, fuel surcharges, or currency fluctuations.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>Balance Deadlines:</strong> Where an advance deposit is approved for a custom tour, the remaining balance must be settled at least 10 days before departure or Bengal Beyond reserves the right to release reserved services.
                    </span>
                  </li>
                </ul>
              </div>
            </section>

            {/* SECTION 3: Visas, Permits & Health */}
            <section
              id="traveler-obligations"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                  <UserCheck className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  3. Passports, Visas, Government Permits &amp; Fitness
                </h2>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600">
                <p>
                  Travelers are solely responsible for ensuring they meet immigration and entry requirements for Bangladesh. Denial of boarding or entry due to missing visas or invalid passport validity does not constitute grounds for a refund.
                </p>
                <p>
                  For destinations requiring special clearance—such as the <strong>Sundarbans Reserved Forest</strong> or districts within the <strong>Chittagong Hill Tracts</strong> (Bandarban, Rangamati, Khagrachhari)—guests must submit clear passport bio-page and visa copies at least 5 business days prior to departure.
                </p>
                <p>
                  Guests must disclose any pre-existing medical conditions, mobility limitations, or severe food allergies at booking so our team can advise on tour suitability.
                </p>
              </div>
            </section>

            {/* SECTION 4: Itinerary Changes & Cancellations */}
            <section
              id="itinerary-changes"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                  <AlertCircle className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  4. Cancellations, Rescheduling &amp; Operational Adjustments
                </h2>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600">
                <p>
                  All customer-initiated cancellations, date changes, and weather-related operator cancellations are governed by our{" "}
                  <Link href="/refund-policy" className="font-semibold text-emerald-700 underline">
                    Refund &amp; Cancellation Policy
                  </Link>
                  .
                </p>
                <p>
                  Bengal Beyond reserves the right to substitute accommodations, vessels, or transport of equal or higher standard when local operational conditions require it, and to remove any participant whose behavior threatens guest safety, local laws, or our{" "}
                  <Link href="/responsible-travel" className="font-semibold text-emerald-700 underline">
                    Responsible Travel Code of Conduct
                  </Link>
                  .
                </p>
              </div>
            </section>

            {/* SECTION 5: Limitation of Liability & Insurance */}
            <section
              id="liability-insurance"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
                  <ShieldAlert className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  5. Travel Insurance &amp; Limitation of Liability
                </h2>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600">
                <p>
                  Bengal Beyond acts as a tour organizer and coordinates transport, river vessels, accommodations, and licensed guides. While we vet every partner rigorously, we are not liable for injury, illness, property loss, flight delays, or schedule disruptions caused by third-party carriers, natural disasters, cyclones, civil unrest, or events beyond our reasonable control (<em>force majeure</em>).
                </p>
                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 text-xs leading-relaxed text-stone-700">
                  <strong>Insurance Requirement:</strong> We strongly advise purchasing comprehensive travel insurance covering trip cancellation, medical expenses, emergency evacuation, and personal baggage prior to departure.
                </div>
              </div>
            </section>

            {/* SECTION 6: Intellectual Property & Governing Law */}
            <section
              id="ip-governing-law"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <Copyright className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  6. Intellectual Property &amp; Governing Law
                </h2>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600">
                <p>
                  All custom itineraries, photography, route descriptions, brand assets, and software on <strong>Bengal Beyond</strong> are the intellectual property of Bengal Beyond and may not be scraped, reproduced, or resold for commercial use without written consent.
                </p>
                <p>
                  These Terms &amp; Conditions are governed by and construed in accordance with the laws of <strong>Bangladesh</strong>. Any dispute that cannot be resolved amicably through our Dhaka customer relations desk shall be subject to the exclusive jurisdiction of the competent courts in <strong>Dhaka, Bangladesh</strong>.
                </p>
              </div>
            </section>

            {/* SECTION 7: FAQ (Matches FAQPage JSON-LD Schema) */}
            <section
              id="terms-faq"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <HelpCircle className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  7. Terms &amp; Conditions FAQs
                </h2>
              </div>

              <div className="mt-5 divide-y divide-stone-200">
                {TERMS_FAQS.map((faq) => (
                  <details
                    key={faq.id}
                    className="group py-4 first:pt-0 last:pb-0"
                    open={faq.id === "tc-1"}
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