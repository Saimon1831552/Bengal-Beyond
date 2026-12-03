// frontend/src/app/(public)/responsible-travel/page.js
import Link from "next/link";
import {
  Leaf,
  HeartHandshake,
  Trees,
  Users,
  Recycle,
  Compass,
  Camera,
  ShieldAlert,
  HelpCircle,
  ArrowRight,
  CheckCircle2,
  Sparkles,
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

const CORE_PILLARS = [
  {
    title: "Sundarbans & Wildlife Protection",
    badge: "Zero-Disturbance Eco Protocol",
    icon: Trees,
    summary:
      "Silent non-motorized wooden boat creek safaris, strict speed limits in dolphin sanctuaries, zero plastic discharge, and full compliance with Bangladesh Forest Department buffer rules.",
  },
  {
    title: "Community-First Economic Impact",
    badge: "80%+ Local Value Retention",
    icon: HeartHandshake,
    summary:
      "We partner directly with family-run tea-valley eco-lodges, traditional weavers in Tangail and Sonargaon, and local boatmen so tourism revenue stays in host villages.",
  },
  {
    title: "Indigenous & Cultural Respect",
    badge: "Consent-Led Heritage",
    icon: Users,
    summary:
      "Small-group visits in the Chittagong Hill Tracts, Sreemangal Khasia Punji, and Old Dhaka neighborhoods guided by local community hosts with respectful photography protocols.",
  },
  {
    title: "Single-Use Plastic Reduction",
    badge: "Refill & Zero-Litter Pledge",
    icon: Recycle,
    summary:
      "Filtered drinking water refill stations on private vehicles and river vessels eliminate disposable PET bottles across all multi-day itineraries.",
  },
];

const ETHICAL_GUIDELINES = [
  {
    title: "Ethical Photography & Consent",
    desc: "Always ask permission through your guide before photographing artisans, religious ceremonies, or indigenous villagers—especially children.",
  },
  {
    title: "Dress & Sacred Site Etiquette",
    desc: "Wear modest clothing covering shoulders and knees when visiting mosques, Buddhist viharas, Hindu temples, and rural markets.",
  },
  {
    title: "Leave No Trace in Wetlands & Hills",
    desc: "Carry back all non-biodegradable waste from Tanguar Haor, Ratargul Swamp Forest, Bandarban trails, and St. Martin's coral beaches.",
  },
  {
    title: "Fair Tipping & Direct Craft Purchases",
    desc: "Support Jamdani weavers, rickshaw painters, and pottery villages directly without aggressive haggling that undercuts artisan livelihoods.",
  },
];

const RESPONSIBLE_FAQS = [
  {
    id: "rt-1",
    q: "How does Bengal Beyond protect the Sundarbans mangrove ecosystem during tours?",
    a: "We limit group sizes, use quiet wooden country boats for narrow canal excursions, enforce zero littering overboard, prohibit loud music or spotlighting wildlife at night, and contribute mandatory Forest Department conservation fees for every guest.",
  },
  {
    id: "rt-2",
    q: "How do Bengal Beyond tours benefit local Bangladeshi communities?",
    a: "Over 80% of on-ground tour expenditure goes directly to local Bangladeshi guides, boat crews, village homestays, family-owned restaurants, and community craft cooperatives rather than overseas intermediaries.",
  },
  {
    id: "rt-3",
    q: "Are visits to indigenous communities in Sreemangal or the Hill Tracts respectful and non-intrusive?",
    a: "Yes. We only visit villages that welcome guests by prior community agreement, travel in small groups, compensate local hosts fairly, and brief every traveler on cultural and photography etiquette beforehand.",
  },
  {
    id: "rt-4",
    q: "What should travelers pack to support plastic-free travel in Bangladesh?",
    a: "Bring a reusable insulated water bottle (we provide safe filtered water refills in our vehicles and boats), a cloth tote bag for local bazaars, and reef-safe sunscreen if visiting coastal islands.",
  },
  {
    id: "rt-5",
    q: "Does Bengal Beyond support wildlife captivity or exploitative animal attractions?",
    a: "Never. We strictly exclude any attraction involving captive wild animals, forced wildlife performances, or coral/shell harvesting from our itineraries.",
  },
];

export async function generateMetadata() {
  return buildMetadata({
    title: "Responsible Travel & Sustainable Tourism in Bangladesh | Bengal Beyond",
    description:
      "Discover how Bengal Beyond protects the Sundarbans mangroves, supports indigenous and rural communities, reduces plastic waste, and leads ethical small-group tours across Bangladesh.",
    path: "/responsible-travel",
    keywords: [
      "responsible travel Bangladesh",
      "sustainable tourism Bangladesh",
      "eco friendly Sundarbans tour",
      "ethical tourism Bengal Beyond",
      "community based tourism Bangladesh",
    ],
  });
}

export default async function ResponsibleTravelPage() {
  const siteInfo = await getSiteInfo().catch(() => ({}));
  const contactEmail =
    siteInfo?.email || siteInfo?.contact_email || "support@bengalbeyond.com";
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://bengal-beyond-production.up.railway.app";

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Responsible Travel", path: "/responsible-travel" },
  ];

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Responsible Travel & Sustainable Tourism Policy | Bengal Beyond",
      description:
        "Bengal Beyond's commitments to Sundarbans biodiversity conservation, community-led tourism, plastic reduction, and ethical cultural travel across Bangladesh.",
      url: `${siteUrl}/responsible-travel`,
      dateModified: LAST_UPDATED_ISO,
      inLanguage: "en",
      publisher: {
        "@type": "TravelAgency",
        name: "Bengal Beyond",
        url: siteUrl,
      },
    },
    faqJsonLd(RESPONSIBLE_FAQS),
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
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-teal-400/15 blur-3xl"
          />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-200 backdrop-blur-md">
              <Leaf className="h-4 w-4 text-emerald-400" />
              <span>Ethical &amp; Community-Led Tourism • Updated {LAST_UPDATED}</span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-tight">
              Responsible Travel Across Bangladesh
            </h1>

            <p className="mt-4 text-base leading-relaxed text-stone-200 sm:text-lg">
              From the tidal mangrove creeks of the Sundarbans to the misty tea hills of Sylhet and artisan villages of Sonargaon, every journey we design protects fragile ecosystems and channels fair income directly to local hosts.
            </p>

            {/* Impact Pillars Strip */}
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-emerald-300">
                  Local Economy
                </p>
                <p className="mt-1 text-xl font-bold text-white">80%+ Direct</p>
                <p className="mt-0.5 text-xs text-stone-300">Stays with local guides &amp; hosts</p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-amber-300">
                  Plastic-Free Goal
                </p>
                <p className="mt-1 text-xl font-bold text-white">Refill Stations</p>
                <p className="mt-0.5 text-xs text-stone-300">On all vehicles &amp; river boats</p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-teal-300">
                  Group Footprint
                </p>
                <p className="mt-1 text-xl font-bold text-white">Low-Impact</p>
                <p className="mt-0.5 text-xs text-stone-300">Small groups &amp; silent boat safaris</p>
              </div>
            </div>
          </div>
        </section>

        {/* 12-COLUMN CONTENT + STICKY NAVIGATION */}
        <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Sticky Glassmorphic Table of Contents (Left 4 Cols) */}
          <aside className="lg:sticky lg:top-24 lg:col-span-4 space-y-6">
            <nav
              aria-label="Responsible travel sections"
              className="rounded-3xl border border-stone-200/90 bg-white/90 p-6 shadow-sm backdrop-blur-md"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                On This Page
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                {[
                  { href: "#four-pillars", label: "1. Our Four Sustainability Pillars" },
                  { href: "#wildlife-wetlands", label: "2. Wildlife & Mangrove Conservation" },
                  { href: "#traveler-code", label: "3. Traveler Code of Conduct" },
                  { href: "#child-protection", label: "4. Zero-Tolerance Safeguarding" },
                  { href: "#responsible-faq", label: "5. Responsible Travel FAQs" },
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

            {/* Explore Eco Tours CTA Card */}
            <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-teal-50/60 p-6 shadow-sm">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <Sparkles className="h-3.5 w-3.5" />
                Travel With Purpose
              </span>
              <h2 className="mt-2 text-base font-bold text-emerald-950">
                Explore Community &amp; Eco Itineraries
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-emerald-900/80">
                Browse small-group wildlife expeditions, heritage walks, and village homestay journeys led by certified local naturalists.
              </p>
              <div className="mt-4 space-y-2.5">
                <Link
                  href="/tours"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white shadow-md shadow-emerald-700/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-800"
                >
                  <Compass className="h-4 w-4" />
                  <span>Browse All Bangladesh Tours</span>
                </Link>
                <a
                  href={`mailto:${contactEmail}?subject=Community%20or%20Conservation%20Partnership`}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-50"
                >
                  <Mail className="h-4 w-4" />
                  <span>Partner With Us</span>
                </a>
              </div>
            </div>
          </aside>

          {/* Main Policy Sections (Right 8 Cols) */}
          <div className="space-y-8 lg:col-span-8">
            {/* SECTION 1: Four Pillars */}
            <section
              id="four-pillars"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <Leaf className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-stone-900">
                    1. Our Four Pillars of Responsible Travel
                  </h2>
                  <p className="text-xs text-stone-500">
                    Measurable standards built into every Bengal Beyond itinerary
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {CORE_PILLARS.map((pillar) => {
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

            {/* SECTION 2: Wildlife & Wetlands */}
            <section
              id="wildlife-wetlands"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
                  <Trees className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  2. Wildlife, Mangrove &amp; Wetland Protection Standards
                </h2>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600">
                <p>
                  Bangladesh hosts the world&apos;s largest contiguous mangrove forest, vital freshwater haor wetlands, and endangered Ganges and Irrawaddy river dolphins. Our field operations enforce strict ecological rules:
                </p>
                <ul className="space-y-2.5 pt-1">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>No Captive Wildlife Venues:</strong> We never include animal shows, elephant rides, or caged wildlife attractions in any itinerary.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>Safe Viewing Distances:</strong> Boats and trekking groups maintain non-intrusive distances from spotted deer, estuarine crocodiles, migratory birds, and primates.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>Coral &amp; Souvenir Protection:</strong> Collecting or purchasing coral, shells, wildlife parts, or protected timber is strictly prohibited.
                    </span>
                  </li>
                </ul>
              </div>
            </section>

            {/* SECTION 3: Traveler Code of Conduct */}
            <section
              id="traveler-code"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                  <Camera className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  3. Cultural Etiquette &amp; Traveler Code of Conduct
                </h2>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-stone-600">
                Warm hospitality is the hallmark of Bangladeshi culture. Following a few thoughtful practices ensures mutual respect between visitors and local communities:
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {ETHICAL_GUIDELINES.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-stone-200 bg-stone-50 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
                  >
                    <h3 className="text-sm font-bold text-stone-900">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 4: Zero-Tolerance Safeguarding */}
            <section
              id="child-protection"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
                  <ShieldAlert className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  4. Child Safeguarding &amp; Anti-Exploitation Policy
                </h2>
              </div>

              <div className="mt-4 rounded-2xl border border-rose-200/70 bg-rose-50/40 p-5 text-sm leading-relaxed text-stone-700">
                <p>
                  Bengal Beyond maintains a <strong>zero-tolerance policy</strong> toward child labor, child exploitation, and orphanage tourism. We do not schedule visits to schools or residential care facilities as tourist attractions, and we advise guests not to hand out cash or sweets to children on the street—which can discourage school attendance. Instead, we support registered community education initiatives through transparent institutional grants.
                </p>
              </div>
            </section>

            {/* SECTION 5: FAQ (Matches FAQPage JSON-LD Schema) */}
            <section
              id="responsible-faq"
              className="scroll-mt-28 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <HelpCircle className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  5. Responsible Travel FAQs
                </h2>
              </div>

              <div className="mt-5 divide-y divide-stone-200">
                {RESPONSIBLE_FAQS.map((faq) => (
                  <details
                    key={faq.id}
                    className="group py-4 first:pt-0 last:pb-0"
                    open={faq.id === "rt-1"}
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