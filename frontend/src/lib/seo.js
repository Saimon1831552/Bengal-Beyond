import { siteConfig } from "@/config/site";

export const absoluteUrl = (path = "/") => new URL(path, `${siteConfig.url}/`).toString();

export function buildMetadata({
  title,
  description = siteConfig.description,
  path = "/",
  image = "/social-sharing_banner.jpg",
  imageAlt,
  type = "website",
  noIndex = false,
  keywords,
  publishedTime,
  modifiedTime,
} = {}) {
  const url = absoluteUrl(path);
  const resolvedTitle = typeof title === "string" ? title : title?.absolute || siteConfig.name;
  const resolvedImage = image ? absoluteUrl(image) : absoluteUrl("/social-sharing_banner.jpg");

  const images = [
    {
      url: resolvedImage,
      width: 1200,
      height: 630,
      alt: imageAlt || resolvedTitle,
    },
  ];

  return {
    ...(title && { title }),
    description,
    keywords: keywords || siteConfig.keywords,
    alternates: { canonical: url },
    openGraph: {
      type,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      title: resolvedTitle,
      description,
      images,
      ...(type === "article" && { publishedTime, modifiedTime }),
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description,
      images: [resolvedImage],
      ...(siteConfig.twitterHandle && { creator: siteConfig.twitterHandle }),
    },
    robots: noIndex
      ? { index: false, follow: false, nocache: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
  };
}

export const noIndexMetadata = {
  robots: { index: false, follow: false, nocache: true },
};