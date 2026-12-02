import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import JsonLd from "@/components/seo/JsonLd";
import { organizationJsonLd, websiteJsonLd } from "@/lib/jsonld";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MaintenanceBanner from "@/components/layout/MaintenanceBanner";
import AuthProvider from "@/components/providers/AuthProvider";
import { ToastProvider } from "@/components/ui/ToastProvider";
import MicroFX from "@/components/fx/MicroFX";
import FloatingConcierge from "@/components/landing/FloatingConcierge";
import { getSiteInfo } from "@/services/content";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", style: ["normal", "italic"] });
const manrope  = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name} | ${siteConfig.tagline}`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  keywords: siteConfig.keywords,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    url: siteConfig.url,
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [
      {
        url: "/social-sharing_banner.png",
        width: 1467,
        height: 768,
        alt: `${siteConfig.name} - Discover Bangladesh Beyond the Ordinary`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    images: ["/social-sharing_banner.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  verification: {
    google: siteConfig.verification.google || undefined,
    other: siteConfig.verification.bing ? { "msvalidate.01": siteConfig.verification.bing } : undefined,
  },
  formatDetection: { telephone: false },
};

export const viewport = {
  themeColor: siteConfig.themeColor,
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }) {
  const info = await getSiteInfo();

  return (
    <html lang={siteConfig.language} className={`${fraunces.variable} ${manrope.variable}`}>
      <body className="min-h-full flex flex-col">
        <JsonLd data={[organizationJsonLd(info), websiteJsonLd()]} />
        <SmoothScroll>
          <AuthProvider>
            <ToastProvider>
              <a href="#main" className="skip-link">Skip to content</a>
              <Navbar />
              <div id="main" className="flex-1">{children}</div>
              <Footer info={info} />
              <MaintenanceBanner info={info} />
            </ToastProvider>
          </AuthProvider>
          <MicroFX />
        </SmoothScroll>
        <FloatingConcierge phone={info?.phone || siteConfig.contact.phone} />
      </body>
    </html>
  );
}