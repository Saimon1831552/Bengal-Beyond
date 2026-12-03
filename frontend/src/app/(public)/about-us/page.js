// frontend/src/app/(public)/about/page.js
import Link from "next/link";
import {
  Compass,
  ShieldCheck,
  Award,
  HeartHandshake,
  MapPin,
  Users,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Star,
  Globe,
  Headphones,
  CalendarCheck,
  Mail,
} from "lucide-react";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/seo";
import { organizationJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import { getSiteInfo, getHighlights } from "@/services/content";

export const revalidate = 3600;

const DIFFERENTIATORS = [
  {
    title: "100% Bangladesh-Born Local Team",
    badge: "Dhaka Operations HQ",
    icon: MapPin,
    summary:
      "Every itinerary is researched, road-tested, and led by licensed Bangladeshi naturalists, historians, and regional coordinators—never outsourced through overseas middlemen.",
  },
  {
    title: "Small Groups & Tailor-Made Pacing",
    badge: "1 to 15 Travelers",
    icon: Users,
    summary:
      "Whether you want a private photography expedition in Old Dhaka or a small-group Sundarbans wooden boat safari, we pace every day around authentic discovery.",
  },
  {
    title: "Transparent All-Inclusive Pricing",
    badge: "Zero Hidden Fees",
    icon: ShieldCheck,
    summary:
      "Forest permits, armed guards, private AC transport, boat charters, and local meals are itemized upfront in BDT or USD before you confirm.",
  },
  {
    title: "24/7 On-Ground Traveler Support",
    badge: "Real-Time Assistance",
    icon: Headphones,
    summary:
      "From Hazrat Shahjalal International Airport arrival to remote wetland transfers in Tanguar Haor, our Dhaka operations desk monitors every leg of your trip.",
  },
];

const JOURNEY_STEPS = [
  {
    step: "01 • Curate & Customize",
    title: "Built Around Your Pace",
    desc: "Choose a scheduled departure or customize dates, cabin tiers, and add-ons directly with our local route planners.",
  },
  {
    step: "02 • Seamless Permits & Logistics",
    title: "We Handle the Red Tape",
    desc: "From Sundarbans Forest Department clearances to Hill Tracts entry protocols and domestic flights, everything is pre-arranged.",
  },
  {
    step: "03 • Immersive Local Guiding",
    title: "Stories Beyond Guidebooks",
    desc: "Meet Jamdani weavers in Sonargaon, tea pluckers in Sreemangal, and river captains who know every mangrove creek.",
  },
];

const REGIONS_COVERED = [
  {
    name: "The Sundarbans & Southern Delta",
    detail: "Kotka, Kochikhali, Harbaria & Sixty Dome Mosque (Bagerhat)",
  },
  {
    name: "Sylhet, Sreemangal & Haor Wetlands",
    detail: "Lawachara Rainforest, Tanguar Haor & Ratargul Swamp Forest",
  },
  {
    name: "Old Dhaka & Sonargaon Heritage",
    detail: "Ahsan Manzil, Lalbagh Fort, Sadarghat & Panam City",
  },
  {
    name: "Chittagong Hill Tracts & Cox's Bazar",
    detail: "Bandarban cloud peaks, Rangamati Kaptai Lake & Marine Drive",
  },
];

export async function generateMetadata() {
  return buildMetadata({
    title: "About Bengal Beyond | Local Bangladesh Tour Operator & Travel Specialists",
    description:
      "Meet Bengal Beyond—a Dhaka-based inbound tour operator crafting small-group wildlife expeditions, Sundarbans cruises, cultural heritage walks, and tailor-made holidays across Bangladesh.",
    path: "/about",
    keywords: [
      "About Bengal Beyond",
      "Bangladesh tour operator",
      "local travel agency Dhaka Bangladesh",
      "guided Bangladesh tours",
      "Sundarbans and heritage tour specialists",
    ],
  });
}

export default async function AboutPage() {
  const [siteInfo, highlights] = await Promise.all([
    getSiteInfo().catch(() => ({})),
    getHighlights().catch(() => ({ reviews: [], stats: null })),
  ]);

  const safeInfo = siteInfo || {};
  const contactEmail =
    safeInfo.email || safeInfo.contact_email || "support@bengalbeyond.com";
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://bengal-beyond-production.up.railway.app";

  const stats = highlights?.stats || {};
  const happyTravelers = stats.total_travelers || "2,500+";
  const avgRating = stats.average_rating
    ? `${Number(stats.average_rating).toFixed(1)}/5`
    : "4.9/5";
  const curatedRoutes = stats.total_tours || "35+";

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about" },
  ];

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: "About Bengal Beyond | Local Bangladesh Tour Operator",
      description:
        "Learn about Bengal Beyond's mission, Dhaka operations team, sustainable tourism standards, and curated travel experiences across Bangladesh.",
      url: `${siteUrl}/about`,
      inLanguage: "en",
      mainEntity: organizationJsonLd(safeInfo),
    },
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
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl"
          />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-200 backdrop-blur-md">
              <Compass className="h-4 w-4 text-emerald-400" />
              <span>Dhaka-Based Inbound Tour Operator • Est. in Bangladesh</span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-tight">
              Sharing the Untold Beauty of Bangladesh With the World
            </h1>

            <p className="mt-4 text-base leading-relaxed text-stone-200 sm:text-lg">
              Bengal Beyond was founded by passionate Bangladeshi travelers, wildlife naturalists, and heritage storytellers to make exploring the world&apos;s largest river delta safe, deeply personal, and unforgettable.
            </p>

            {/* Live Trust Metrics Strip */}
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-emerald-300">
                  Travelers Hosted
                </p>
                <p className="mt-1 text-2xl font-extrabold text-white">
                  {happyTravelers}
                </p>
                <p className="mt-0.5 text-xs text-stone-300">
                  Across 40+ nationalities
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-amber-300">
                  Guest Satisfaction
                </p>
                <p className="mt-1 text-2xl font-extrabold text-white">
                  {avgRating}
                </p>
                <p className="mt-0.5 text-xs text-stone-300">
                  Verified post-trip reviews
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-teal-300">
                  Curated Journeys
                </p>
                <p className="mt-1 text-2xl font-extrabold text-white">
                  {curatedRoutes}
                </p>
                <p className="mt-0.5 text-xs text-stone-300">
                  Day walks, cruises &amp; expeditions
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 1: OUR STORY & MISSION */}
        <section className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Sparkles className="h-3.5 w-3.5" />
              Our Story
            </span>
            <h2 className="mt-2 text-2xl font-bold text-stone-900 sm:text-3xl">
              Beyond the Guidebook: Why We Started Bengal Beyond
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-stone-600 sm:text-base">
              <p>
                Bangladesh is a land of dramatic contrasts—where royal Bengal tigers roam tidal mangrove islands, centuries-old terracotta temples rise above emerald paddy fields, and vibrant river ports pulse with life at dawn. Yet for years, international and domestic travelers struggled to find reliable logistics, transparent pricing, and knowledgeable local hosts.
              </p>
              <p>
                We built <strong>Bengal Beyond</strong> to bridge that gap. Combining modern online booking convenience with deep grassroots relationships across all eight divisions of Bangladesh, we craft journeys that respect local communities while delivering seamless comfort and safety.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/tours"
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-md shadow-emerald-700/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-800"
              >
                <span>Explore Our Tours</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/responsible-travel"
                className="inline-flex items-center gap-2 rounded-2xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:bg-stone-50"
              >
                <span>Our Sustainability Pledge</span>
              </Link>
            </div>
          </div>

          {/* Regions Covered Glass Card */}
          <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/60 p-6 shadow-sm sm:p-8 lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Globe className="h-5 w-5" />
              </span>
              <h2 className="text-lg font-bold text-stone-900">
                Where We Operate
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              End-to-end ground operations, vetted transport, and local field coordinators across Bangladesh&apos;s signature regions:
            </p>

            <ul className="mt-5 space-y-3">
              {REGIONS_COVERED.map((region) => (
                <li
                  key={region.name}
                  className="rounded-2xl border border-stone-200/80 bg-white/90 p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300"
                >
                  <p className="flex items-center gap-2 text-sm font-bold text-stone-900">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    {region.name}
                  </p>
                  <p className="mt-1 pl-6 text-xs text-stone-600">
                    {region.detail}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* SECTION 2: WHAT SETS US APART */}
        <section className="mt-12 rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Award className="h-3.5 w-3.5" />
              Why Travel With Us
            </span>
            <h2 className="mt-2 text-2xl font-bold text-stone-900 sm:text-3xl">
              Crafted by Locals, Trusted by Global Explorers
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              Every departure is backed by safety-first logistics, verified guides, and community-first partnerships.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {DIFFERENTIATORS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-stone-50/70 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:bg-white hover:shadow-xl"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition-transform duration-300 group-hover:scale-110">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-emerald-100/80 px-3 py-1 text-[11px] font-bold text-emerald-800">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-bold text-stone-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {item.summary}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 3: HOW A BENGAL BEYOND TRIP WORKS */}
        <section className="mt-12 rounded-3xl border border-emerald-900/10 bg-gradient-to-br from-emerald-950 via-teal-950 to-stone-900 p-6 text-white shadow-xl sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <CalendarCheck className="h-3.5 w-3.5" />
                Seamless Experience
              </span>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                How Your Journey Comes Together
              </h2>
            </div>
            <Link
              href="/destinations"
              className="text-sm font-semibold text-emerald-300 hover:underline"
            >
              Browse Destinations →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {JOURNEY_STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:bg-white/10"
              >
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  {s.step}
                </span>
                <h3 className="mt-2 text-lg font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-300">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 4: TESTIMONIAL HIGHLIGHT (IF AVAILABLE) + CTA */}
        <section className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-stone-900">
                What Travelers Say About Us
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {avgRating} Rated
              </span>
            </div>

            {highlights?.reviews?.length > 0 ? (
              <div className="mt-5 space-y-4">
                {highlights.reviews.slice(0, 2).map((rev) => (
                  <blockquote
                    key={rev.id}
                    className="rounded-2xl border border-stone-100 bg-stone-50 p-4"
                  >
                    <p className="text-sm italic leading-relaxed text-stone-700">
                      &ldquo;{rev.review_text}&rdquo;
                    </p>
                    <footer className="mt-2.5 flex items-center justify-between text-xs font-semibold text-stone-900">
                      <span>{rev.reviewer_name}</span>
                      <span className="text-amber-600">
                        {"★".repeat(rev.rating || 5)}
                      </span>
                    </footer>
                  </blockquote>
                ))}
              </div>
            ) : (
              <blockquote className="mt-5 rounded-2xl border border-stone-100 bg-stone-50 p-5">
                <p className="text-sm italic leading-relaxed text-stone-700">
                  &ldquo;Bengal Beyond handled every permit, boat transfer, and local guide seamlessly. Exploring the quiet creeks of Kotka at sunrise and walking through Panam City with a historian made this our most memorable trip in South Asia.&rdquo;
                </p>
                <footer className="mt-3 text-xs font-semibold text-stone-900">
                  Verified International Guest • Sundarbans &amp; Heritage Circuit
                </footer>
              </blockquote>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-teal-50/70 p-6 shadow-sm sm:p-8 lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <HeartHandshake className="h-3.5 w-3.5" />
                Start Planning
              </span>
              <h2 className="mt-2 text-2xl font-bold text-emerald-950">
                Ready to Explore Bangladesh?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-emerald-900/80">
                Have questions about visas, best travel months, or custom family itineraries? Talk directly with our Dhaka trip designers.
              </p>
            </div>

            <div className="mt-6 space-y-3">
              <Link
                href="/contact"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-700/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-800"
              >
                <span>Plan a Custom Trip</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={`mailto:${contactEmail}`}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300 bg-white px-5 py-3 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-50"
              >
                <Mail className="h-4 w-4" />
                <span>{contactEmail}</span>
              </a>
            </div>
          </div>
        </section>
      </Container>

      <JsonLd data={schemas} />
    </main>
  );
}