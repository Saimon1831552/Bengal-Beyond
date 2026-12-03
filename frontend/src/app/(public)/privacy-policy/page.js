// frontend/src/app/(public)/privacy-policy/page.js
import Link from "next/link";
import {
  Lock,
  ShieldCheck,
  Database,
  Share2,
  Cookie,
  UserCog,
  Clock,
  Server,
  HelpCircle,
  ArrowRight,
  CheckCircle2,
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
const LAST_UPDATED_ISO = "2026-12-03";

const PRIVACY_PILLARS = [
  {
    title: "Zero Data Selling Guarantee",
    badge: "100% Traveler Privacy",
    icon: ShieldCheck,
    summary:
      "Bengal Beyond never sells, rents, or trades your personal contact details, passport copies, or travel history to third-party data brokers or advertisers.",
  },
  {
    title: "Encrypted Storage & Transit",
    badge: "TLS 1.3 & Access Control",
    icon: Lock,
    summary:
      "All form submissions, account sessions, and booking records are transmitted over 256-bit TLS encryption with strict role-based staff access.",
  },
  {
    title: "Purpose-Limited Permit Sharing",
    badge: "Strict Need-to-Know",
    icon: Share2,
    summary:
      "Government ID or passport details are shared solely with Bangladesh Forest Department, local authorities, airlines, or hotels required to issue your permits.",
  },
  {
    title: "Full Access & Deletion Rights",
    badge: "User Control",
    icon: UserCog,
    summary:
      "Request a copy of your stored booking profile, update inaccurate traveler records, or request account deletion anytime via our privacy desk.",
  },
];

const PRIVACY_FAQS = [
  {
    id: "pp-1",
    q: "Why does Bengal Beyond collect passport or National ID (NID) information for certain tours?",
    a: "Bangladesh government regulations require verified passport/visa copies or NID numbers to issue Sundarbans Reserved Forest entry permits, Chittagong Hill Tracts travel clearances, domestic flight tickets, and hotel check-in registrations. These documents are used strictly for permit issuance and deleted from operational folders after your tour concludes.",
  },
  {
    id: "pp-2",
    q: "Does Bengal Beyond store my credit card or bKash/Nagad PIN details?",
    a: "Never. All online payments are processed directly on SSLCommerz's PCI-DSS Level 1 certified gateway. Bengal Beyond only receives a transaction reference ID, payment status, and paid amount to confirm your booking.",
  },
  {
    id: "pp-3",
    q: "How can I request access to or deletion of my personal data?",
    a: "Email our Data Privacy Desk from the email address associated with your Bengal Beyond account or booking. We verify your identity and fulfill access, correction, or erasure requests within 7 business days, subject to statutory tax and accounting retention laws.",
  },
  {
    id: "pp-4",
    q: "What cookies does the Bengal Beyond website use?",
    a: "We use essential session cookies to keep you logged in, preserve your booking draft, and protect forms against CSRF attacks, alongside privacy-respecting performance analytics to improve page speed and tour search relevance.",
  },
  {
    id: "pp-5",
    q: "How long do you retain booking and inquiry records?",
    a: "Active account profiles remain available for your convenience until you request deletion. Financial invoices and tax records are retained for up to 5 years as required under Bangladesh commercial and tax regulations.",
  },
];

export async function generateMetadata() {
  return buildMetadata({
    title: "Privacy Policy & Traveler Data Protection | Bengal Beyond",
    description:
      "Learn how Bengal Beyond collects, encrypts, uses, and protects your personal information, passport permit documents, and payment privacy when booking Bangladesh tours.",
    path: "/privacy-policy",
    keywords: [
      "Bengal Beyond privacy policy",
      "traveler data protection Bangladesh",
      "Bengal Beyond data security",
      "Bangladesh tour booking privacy",
      "Bengal Beyond cookie policy",
    ],
  });
}

export default async function PrivacyPolicyPage() {
  const siteInfo = await getSiteInfo().catch(() => ({}));
  const contactEmail =
    siteInfo?.email || siteInfo?.contact_email || "support@bengalbeyond.com";
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://bengal-beyond-production.up.railway.app";

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy-policy" },
  ];

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Privacy Policy | Bengal Beyond",
      description:
        "Official Privacy Policy detailing personal data collection, encryption, permit document handling, cookie usage, and traveler privacy rights on Bengal Beyond.",
      url: `${siteUrl}/privacy-policy`,
      dateModified: LAST_UPDATED_ISO,
      inLanguage: "en",
      publisher: {
        "@type": "TravelAgency",
        name: "Bengal Beyond",
        url: siteUrl,
      },
    },
    faqJsonLd(PRIVACY_FAQS),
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
            className="pointer-events-none absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-teal-400/15 blur-3xl"
          />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-200 backdrop-blur-md">
              <Lock className="h-4 w-4 text-emerald-400" />
              <span>Data Protection &amp; Transparency • Updated {LAST_UPDATED}</span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-tight">
              Privacy Policy
            </h1>

            <p className="mt-4 text-base leading-relaxed text-stone-200 sm:text-lg">
              Your trust matters as much as your journey. This Privacy Policy explains what information Bengal Beyond collects when you browse our website, request a custom itinerary, or book a tour across Bangladesh—and how we keep it safe.
            </p>

            {/* Quick Summary Strip */}
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-emerald-300">
                  Data Sharing
                </p>
                <p className="mt-1 text-xl font-bold text-white">Never Sold</p>
                <p className="mt-0.5 text-xs text-stone-300">Zero third-party ad brokers</p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-amber-300">
                  Card &amp; Wallet Data
                </p>
                <p className="mt-1 text-xl font-bold text-white">Zero Storage</p>
                <p className="mt-0.5 text-xs text-stone-300">Handled by SSLCommerz PCI-DSS</p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-teal-300">
                  Privacy Requests
                </p>
                <p className="mt-1 text-xl font-bold text-white">7-Day SLA</p>
                <p className="mt-0.5 text-xs text-stone-300">Export, update, or erase data</p>
              </div>
            </div>
          </div>
        </section>

        {/* 12-COLUMN CONTENT + STICKY NAVIGATION */}
        <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Sticky Glassmorphic Table of Contents (Left 4 Cols) */}
          <aside className="lg:sticky lg:top-24 lg:col-span-4 space-y-6">
            <nav
              aria-label="Privacy policy sections"
              className="rounded-3xl border border-stone-200/90 bg-white/90 p-6 shadow-sm backdrop-blur-md"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                On This Page
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                {[
                  { href: "#privacy-commitments", label: "1. Core Privacy Commitments" },
                  { href: "#data-collected", label: "2. Information We Collect" },
                  { href: "#how-we-use", label: "3. How We Use & Share Data" },
                  { href: "#cookies-analytics", label: "4. Cookies & Essential Storage" },
                  { href: "#retention-security", label: "5. Data Retention & Security" },
                  { href: "#your-rights", label: "6. Your Privacy Rights & Choices" },
                  { href: "#privacy-faq", label: "7. Privacy Frequently Asked Questions" },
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

            {/* Privacy Officer Contact Card */}
            <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-teal-50/60 p-6 shadow-sm">
              <h2 className="text-base font-bold text-emerald-950">
                Data Privacy &amp; Account Requests
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-emerald-900/80">
                Want to download your booking history, update contact details, or request permanent account removal? Reach our Dhaka privacy team directly:
              </p>
              <div className="mt-4 space-y-2.5">
                <a
                  href={`mailto:${contactEmail}?subject=Privacy%20or%20Data%20Request`}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white shadow-md shadow-emerald-700/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-800"
                >
                  <Mail className="h-4 w-4" />
                  <span>Email Privacy Desk</span>
                </a>
                <Link
                  href="/terms-and-conditions"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-50"
                >
                  <span>View Terms &amp; Conditions</span>
                </Link>
              </div>
            </div>
          </aside>

          {/* Main Policy Sections (Right 8 Cols) */}
          <div className="space-y-8 lg:col-span-8">
            {/* SECTION 1: Core Privacy Commitments */}
            <section
              id="privacy-commitments"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-stone-900">
                    1. Our Core Privacy Commitments
                  </h2>
                  <p className="text-xs text-stone-500">
                    Built on data minimization, encryption, and clear traveler control
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {PRIVACY_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-stone-50/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:bg-white hover:shadow-lg"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition-transform duration-300 group-hover:scale-110">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                          {pillar.badge}
                        </span>
                      </div>

                      <h3 className="mt-3.5 text-sm font-bold text-stone-900">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                        {pillar.summary}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* SECTION 2: Information We Collect */}
            <section
              id="data-collected"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
                  <Database className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  2. Information We Collect
                </h2>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600">
                <p>
                  We only collect information necessary to plan, confirm, and safely operate your travel arrangements:
                </p>
                <ul className="space-y-2.5 pt-1">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>Account &amp; Contact Information:</strong> Full name, email address, phone/WhatsApp number, nationality, and emergency contact details.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>Booking &amp; Preference Details:</strong> Selected tour dates, group size, cabin/hotel preferences, dietary requirements, and pickup/drop-off points.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>Permit &amp; Ticketing Documents:</strong> Passport bio-page, Bangladesh visa copy, or National ID (NID) solely when mandated by the Bangladesh Forest Department, Hill Tracts administration, airlines, or railways.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>Technical &amp; Security Logs:</strong> IP address, browser user-agent, and rate-limiting logs used to prevent fraudulent bookings and protect account security.
                    </span>
                  </li>
                </ul>
              </div>
            </section>

            {/* SECTION 3: How We Use & Share Data */}
            <section
              id="how-we-use"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <Share2 className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  3. How We Use &amp; Share Your Information
                </h2>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600">
                <p>
                  We process your data to deliver booking vouchers, dispatch real-time trip updates via email or WhatsApp, process payments through <strong>SSLCommerz</strong>, and coordinate on-ground logistics.
                </p>
                <p>
                  We share limited traveler details strictly with verified operational partners essential to fulfilling your itinerary—such as licensed river cruise operators, eco-lodges, domestic airlines, and government permit offices—under confidentiality obligations.
                </p>
              </div>
            </section>

            {/* SECTION 4: Cookies & Essential Storage */}
            <section
              id="cookies-analytics"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                  <Cookie className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  4. Cookies &amp; Browser Storage
                </h2>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md">
                  <h3 className="text-sm font-bold text-stone-900">
                    Strictly Necessary Cookies
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">
                    Maintain authenticated traveler sessions, safeguard checkout flows against cross-site request forgery, and remember currency preferences.
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md">
                  <h3 className="text-sm font-bold text-stone-900">
                    Performance &amp; Search Diagnostics
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">
                    Aggregated telemetry helps us identify slow pages and improve destination guides without profiling individual visitors across external websites.
                  </p>
                </div>
              </div>
            </section>

            {/* SECTION 5: Data Retention & Security */}
            <section
              id="retention-security"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                  <Server className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  5. Data Security &amp; Retention Timelines
                </h2>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600">
                <p>
                  We protect stored data using encrypted database connections, hashed credentials, and restricted administrative privileges. Passport/NID scans submitted for forest or hill-tract permits are purged from active operations storage within <strong>30 days</strong> after tour completion.
                </p>
                <div className="flex items-start gap-2.5 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-xs text-stone-700">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <p>
                    Booking invoices and payment transaction records are retained for <strong>5 years</strong> to comply with Bangladesh tax, audit, and financial regulatory requirements.
                  </p>
                </div>
              </div>
            </section>

            {/* SECTION 6: Your Privacy Rights */}
            <section
              id="your-rights"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <UserCog className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  6. Your Privacy Rights &amp; Choices
                </h2>
              </div>

              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-stone-600">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    <strong>Access &amp; Portability:</strong> Request a structured summary of the personal data and booking history we hold for your account.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    <strong>Correction:</strong> Update inaccurate phone numbers, spelling of names, or emergency contact records prior to permit issuance.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    <strong>Deletion &amp; Opt-Out:</strong> Unsubscribe from seasonal travel newsletters in one click or request permanent account erasure via{" "}
                    <a href={`mailto:${contactEmail}`} className="font-semibold text-emerald-700 underline">
                      {contactEmail}
                    </a>
                    .
                  </span>
                </li>
              </ul>
            </section>

            {/* SECTION 7: FAQ (Matches FAQPage JSON-LD Schema) */}
            <section
              id="privacy-faq"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <HelpCircle className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  7. Privacy &amp; Data Protection FAQs
                </h2>
              </div>

              <div className="mt-5 divide-y divide-stone-200">
                {PRIVACY_FAQS.map((faq) => (
                  <details
                    key={faq.id}
                    className="group py-4 first:pt-0 last:pb-0"
                    open={faq.id === "pp-1"}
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