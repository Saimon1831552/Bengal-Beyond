import { siteConfig, privatePaths } from "@/config/site";

export default function robots() {
  const isProd = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : process.env.NODE_ENV === "production";

  // Never let staging / preview deployments get indexed
  if (!isProd) return { rules: { userAgent: "*", disallow: "/" } };

  const publicPolicyPaths = [
    "/about",
    "/responsible-travel",
    "/payment-policy",
    "/refund-policy",
    "/privacy-policy",
    "/terms-and-conditions",
  ];

  const privateDisallows = privatePaths.flatMap((path) => [path, `${path}/`]);

  return {
    rules: [
      { userAgent: "*", allow: ["/", ...publicPolicyPaths] },
      { userAgent: "*", disallow: privateDisallows },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
