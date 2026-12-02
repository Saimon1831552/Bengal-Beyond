const RAW_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.RAILWAY_PUBLIC_DOMAIN
    ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
    : "https://bengal-beyond-production.up.railway.app");

export const siteConfig = {
  name: "Bengal Beyond",
  legalName: "Bengal Beyond",
  tagline: "Discover Bangladesh. Beyond the Ordinary.",
  description:
    "Premium guided tours and travel experiences in Bangladesh: Sundarbans mangrove cruises, Cox's Bazar beaches, Sylhet tea country, Sajek Valley and more.",
  url: RAW_SITE_URL.replace(/\/+$/, ""),
  locale: "en_US",
  language: "en",
  themeColor: "#123D32",
  backgroundColor: "#F8F7F2",
  keywords: [
    "Bangladesh tours",
    "Bangladesh travel",
    "Sundarbans tour",
    "Cox's Bazar",
    "Sylhet tea gardens",
    "Sajek Valley",
    "Bangladesh tourism",
  ],
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@bengalbeyond.com",
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "+8801700000000",
    address: {
      street: "Gulshan",
      city: "Dhaka",
      country: "BD",
    },
  },
  social: {
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
    youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || "",
    x: process.env.NEXT_PUBLIC_X_URL || "",
  },
  twitterHandle: "@bengalbeyond",
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || "",
    bing: process.env.NEXT_PUBLIC_BING_VERIFICATION || "",
  },
};

export const privatePaths = [
  "/admin",
  "/dashboard",
  "/account",
  "/profile",
  "/booking",
  "/bookings",
  "/payment",
  "/payments",
  "/payment-result",
  "/wishlist",
  "/sign-in",
  "/sign-up",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/api",
];