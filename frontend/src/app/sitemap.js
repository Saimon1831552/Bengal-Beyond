import { absoluteUrl } from "@/lib/seo";
import { getDestinations, getTours, getPosts } from "@/services/content";

export const revalidate = 3600;

export default async function sitemap() {
  const now = new Date();
  const [destinations, tours, posts] = await Promise.all([
    getDestinations().catch(() => []),
    getTours().catch(() => []),
    getPosts().catch(() => []),
  ]);

  const staticRoutes = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" },
    { path: "/destinations", priority: 0.9, changeFrequency: "weekly" },
    { path: "/tours", priority: 0.9, changeFrequency: "weekly" },
    { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
    { path: "/faqs", priority: 0.6, changeFrequency: "monthly" },
    { path: "/about", priority: 0.5, changeFrequency: "yearly" },
    { path: "/contact", priority: 0.5, changeFrequency: "yearly" },
  ].map((r) => ({ url: absoluteUrl(r.path), lastModified: now, changeFrequency: r.changeFrequency, priority: r.priority }));

  const entry = (base, item, priority) => {
    const date = item.updatedAt || item.publishedAt;
    return {
      url: absoluteUrl(`${base}/${item.slug}`),
      lastModified: date ? new Date(date) : now,
      changeFrequency: "monthly",
      priority,
    };
  };

  return [
    ...staticRoutes,
    ...destinations.map((d) => entry("/destinations", d, 0.8)),
    ...tours.map((t) => entry("/tours", t, 0.8)),
    ...posts.map((p) => entry("/blog", p, 0.6)),
  ];
}
