// frontend/src/app/(public)/payment-policy/page.js
import Link from "next/link";
import {
  ShieldCheck,
  CreditCard,
  Lock,
  Landmark,
  Smartphone,
  Globe,
  Receipt,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ArrowRight,
  Mail,
  BadgeCheck,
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

const PAYMENT_METHODS = [
  {
    title: "Local & International Cards",
    subtitle: "Visa, Mastercard, American Express & UnionPay",
    badge: "Instant Confirmation",
    icon: CreditCard,
    summary:
      "Processed securely through SSLCommerz PCI-DSS Level 1 certified gateway with 3D Secure (OTP / Verified by Visa / Mastercard SecureCode) authentication.",
  },
  {
    title: "Bangladesh Mobile Banking (MFS)",
    subtitle: "bKash, Nagad, Rocket & Upay",
    badge: "BDT Checkout",
    icon: Smartphone,
    summary:
      "Pay instantly in Bangladeshi Taka (BDT) using any verified local mobile wallet with automated digital receipt generation.",
  },
  {
    title: "Local Internet Banking & NPSB",
    subtitle: "Citytouch, Brac Astha, EBL Skybanking, DBBL & 30+ Banks",
    badge: "Direct Bank",
    icon: Landmark,
    summary:
      "Direct online bank transfers across major Bangladeshi commercial banks with real-time payment webhook verification.",
  },
  {
    title: "International Wire / SWIFT Transfer",
    subtitle: "USD / EUR / GBP Corporate & Group Remittance",
    badge: "Custom & Group Tours",
    icon: Globe,
    summary:
      "Available for custom multi-day expeditions, private Sundarbans charters, and corporate delegations upon pro-forma invoice issuance.",
  },
];

const PAYMENT_FAQS = [
  {
    id: "pay-1",
    q: "Which currency is used when paying online on Bengal Beyond?",
    a: "Online gateway checkout via SSLCommerz (cards, bKash, Nagad, and internet banking) is processed in Bangladeshi Taka (BDT). International Visa and Mastercard holders can pay seamlessly—your issuing bank automatically converts the BDT amount at its prevailing exchange rate.",
  },
  {
    id: "pay-2",
    q: "Is my credit card or mobile wallet information stored on Bengal Beyond?",
    a: "No. Bengal Beyond never collects or stores raw card numbers, CVV codes, or MFS PINs on our servers. All payment credentials are entered directly on SSLCommerz's 256-bit TLS encrypted and PCI-DSS compliant checkout page.",
  },
  {
    id: "pay-3",
    q: "Can I book with a partial deposit or do I need to pay 100% upfront?",
    a: "Day tours and scheduled small-group departures require 100% payment at checkout to lock your seats and permits. For private multi-day packages booked more than 21 days in advance, a 30%–50% advance deposit is available upon request, with the balance due 10 days before departure.",
  },
  {
    id: "pay-4",
    q: "What if money was deducted from my account, but my booking status still shows pending?",
    a: "Occasionally bank or mobile wallet webhooks take 2 to 5 minutes to settle. Do not submit a duplicate payment immediately—check your email or booking dashboard first, or share your transaction ID with our support team so we can reconcile it instantly.",
  },
  {
    id: "pay-5",
    q: "Are there any hidden taxes or gateway surcharges?",
    a: "All tour prices displayed on Bengal Beyond clearly state included taxes and permit fees before checkout. Standard payment gateway processing fees (typically 2.5%–3%) are disclosed upfront and are non-refundable in the event of a customer-initiated cancellation.",
  },
];

export async function generateMetadata() {
  return buildMetadata({
    title: "Payment Policy & Accepted Methods | Secure Bangladesh Tour Checkout",
    description:
      "Learn about accepted payment methods (Visa, Mastercard, bKash, Nagad, Bank Transfer), BDT & USD currency conversion, deposit terms, and PCI-DSS checkout security on Bengal Beyond.",
    path: "/payment-policy",
    keywords: [
      "Bengal Beyond payment policy",
      "Bangladesh tour payment methods",
      "SSLCommerz tour booking Bangladesh",
      "pay Bangladesh tour with bKash Visa Mastercard",
      "Bengal Beyond deposit and currency policy",
    ],
  });
}

export default async function PaymentPolicyPage() {
  const siteInfo = await getSiteInfo().catch(() => ({}));
  const contactEmail =
    siteInfo?.email || siteInfo?.contact_email || "support@bengalbeyond.com";
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://bengal-beyond-production.up.railway.app";

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Payment Policy", path: "/payment-policy" },
  ];

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Payment Policy & Accepted Methods | Bengal Beyond",
      description:
        "Official payment terms, accepted local and international payment gateways, currency handling, deposit rules, and transaction security for Bengal Beyond bookings.",
      url: `${siteUrl}/payment-policy`,
      dateModified: LAST_UPDATED_ISO,
      inLanguage: "en",
      publisher: {
        "@type": "TravelAgency",
        name: "Bengal Beyond",
        url: siteUrl,
      },
    },
    faqJsonLd(PAYMENT_FAQS),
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
              <Lock className="h-4 w-4 text-emerald-400" />
              <span>256-Bit Encrypted Checkout • Updated {LAST_UPDATED}</span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-tight">
              Payment Policy &amp; Checkout Security
            </h1>

            <p className="mt-4 text-base leading-relaxed text-stone-200 sm:text-lg">
              Book your Bangladesh journey with complete confidence. We support major international credit and debit cards, local mobile wallets, and direct bank transfers with instant booking confirmation and transparent pricing.
            </p>

            {/* Quick Highlights Strip */}
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-emerald-300">
                  Gateway Security
                </p>
                <p className="mt-1 text-xl font-bold text-white">PCI-DSS Level 1</p>
                <p className="mt-0.5 text-xs text-stone-300">3D Secure &amp; OTP verified</p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-amber-300">
                  Accepted Channels
                </p>
                <p className="mt-1 text-xl font-bold text-white">Cards &amp; MFS</p>
                <p className="mt-0.5 text-xs text-stone-300">Visa, Mastercard, bKash, Nagad</p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-teal-300">
                  Settlement Currency
                </p>
                <p className="mt-1 text-xl font-bold text-white">BDT (৳)</p>
                <p className="mt-0.5 text-xs text-stone-300">Auto FX for global cards</p>
              </div>
            </div>
          </div>
        </section>

        {/* 12-COLUMN CONTENT + STICKY NAVIGATION */}
        <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Sticky Glassmorphic Table of Contents (Left 4 Cols) */}
          <aside className="lg:sticky lg:top-24 lg:col-span-4 space-y-6">
            <nav
              aria-label="Payment policy sections"
              className="rounded-3xl border border-stone-200/90 bg-white/90 p-6 shadow-sm backdrop-blur-md"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                On This Page
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                {[
                  { href: "#accepted-methods", label: "1. Accepted Payment Methods" },
                  { href: "#currency-conversion", label: "2. Currency & Exchange Rates" },
                  { href: "#deposit-schedule", label: "3. Full Payment vs. Deposit Rules" },
                  { href: "#pricing-transparency", label: "4. Taxes, Permits & Gateway Fees" },
                  { href: "#security-fraud", label: "5. Checkout Security & Failed Txns" },
                  { href: "#payment-faq", label: "6. Payment Frequently Asked Questions" },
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

            {/* Billing & Cross-Link Card */}
            <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-teal-50/60 p-6 shadow-sm">
              <h2 className="text-base font-bold text-emerald-950">
                Need an Invoice or Wire Details?
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-emerald-900/80">
                For corporate bookings, NGO delegations, or SWIFT transfers, contact our Dhaka billing team with your tour name and traveler count.
              </p>
              <div className="mt-4 space-y-2.5">
                <a
                  href={`mailto:${contactEmail}?subject=Billing%20or%20Payment%20Inquiry`}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white shadow-md shadow-emerald-700/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-800"
                >
                  <Mail className="h-4 w-4" />
                  <span>Contact Billing Desk</span>
                </a>
                <Link
                  href="/refund-policy"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-50"
                >
                  <span>View Refund &amp; Cancellation Policy</span>
                </Link>
              </div>
            </div>
          </aside>

          {/* Main Policy Sections (Right 8 Cols) */}
          <div className="space-y-8 lg:col-span-8">
            {/* SECTION 1: Accepted Payment Methods */}
            <section
              id="accepted-methods"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <CreditCard className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-stone-900">
                    1. Accepted Payment Methods
                  </h2>
                  <p className="text-xs text-stone-500">
                    Powered by SSLCommerz authorized payment gateway in Bangladesh
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = method.icon;
                  return (
                    <div
                      key={method.title}
                      className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-stone-50/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:bg-white hover:shadow-lg"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition-transform duration-300 group-hover:scale-110">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                          {method.badge}
                        </span>
                      </div>

                      <h3 className="mt-3.5 text-sm font-bold text-stone-900">
                        {method.title}
                      </h3>
                      <p className="text-xs font-medium text-emerald-700">
                        {method.subtitle}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-stone-600">
                        {method.summary}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* SECTION 2: Currency & Exchange Rates */}
            <section
              id="currency-conversion"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
                  <Globe className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  2. Currency &amp; Foreign Exchange Conversion
                </h2>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600">
                <p>
                  In accordance with Bangladesh Bank foreign exchange regulations, online payment gateway transactions on Bengal Beyond are settled in <strong>Bangladeshi Taka (BDT)</strong>.
                </p>
                <ul className="space-y-2.5 pt-1">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>International Cardholders:</strong> If you pay using a USD, EUR, GBP, or other foreign-currency card, your card-issuing bank converts the BDT total into your home currency at its daily interbank/card exchange rate.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>Foreign Transaction Fees:</strong> Bengal Beyond does not add any currency markup; however, your bank may apply its standard cross-border card fee.
                    </span>
                  </li>
                </ul>
              </div>
            </section>

            {/* SECTION 3: Deposit vs Full Payment Schedule */}
            <section
              id="deposit-schedule"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <Receipt className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  3. Full Payment vs. Advance Deposit Schedule
                </h2>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    Standard Online Checkout
                  </span>
                  <h3 className="mt-2.5 text-sm font-bold text-stone-900">
                    100% Upfront Payment
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    Applies to all day tours, fixed-date group departures, and bookings made within <strong>21 days</strong> of departure. Secures vehicle, guide, and entry permits immediately.
                  </p>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md">
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                    Tailor-Made &amp; Group Tours
                  </span>
                  <h3 className="mt-2.5 text-sm font-bold text-stone-900">
                    30%–50% Advance Deposit
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    Available for private multi-day tours booked <strong>21+ days ahead</strong>. The remaining balance is due no later than <strong>10 days prior</strong> to your tour start date.
                  </p>
                </div>
              </div>
            </section>

            {/* SECTION 4: Taxes, Permits & Gateway Fees */}
            <section
              id="pricing-transparency"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                  <BadgeCheck className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  4. Pricing Transparency, Taxes &amp; Gateway Fees
                </h2>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600">
                <p>
                  Every itemized breakdown at checkout displays your per-person package rate, selected add-ons, and any active seasonal discounts before you authorize payment.
                </p>
                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 text-xs leading-relaxed text-stone-700">
                  <strong>Important Note on Gateway Fees:</strong> Payment processor transaction charges (2.5%–3.5% for cards and mobile wallets) are remitted directly to the banking gateway and cannot be refunded once a transaction settles. See our{" "}
                  <Link href="/refund-policy" className="font-semibold text-emerald-700 underline">
                    Refund &amp; Cancellation Policy
                  </Link>{" "}
                  for full refund eligibility timelines.
                </div>
              </div>
            </section>

            {/* SECTION 5: Checkout Security & Failed Transactions */}
            <section
              id="security-fraud"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  5. Payment Security &amp; Pending / Interrupted Transactions
                </h2>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600">
                <p>
                  All checkout sessions use <strong>TLS 1.3 encryption</strong>, idempotent booking references (preventing accidental double-charges), and mandatory 3D Secure / OTP verification.
                </p>
                <div className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-xs text-stone-700">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <p>
                    If your browser closes or mobile network drops right after authorizing payment, wait 5 minutes and check your email or account dashboard before retrying. If funds were debited without confirmation, email your gateway transaction ID to{" "}
                    <a href={`mailto:${contactEmail}`} className="font-semibold text-emerald-700 underline">
                      {contactEmail}
                    </a>{" "}
                    for immediate manual verification.
                  </p>
                </div>
              </div>
            </section>

            {/* SECTION 6: FAQ (Matches FAQPage JSON-LD Schema) */}
            <section
              id="payment-faq"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <HelpCircle className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  6. Payment &amp; Billing FAQs
                </h2>
              </div>

              <div className="mt-5 divide-y divide-stone-200">
                {PAYMENT_FAQS.map((faq) => (
                  <details
                    key={faq.id}
                    className="group py-4 first:pt-0 last:pb-0"
                    open={faq.id === "pay-1"}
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