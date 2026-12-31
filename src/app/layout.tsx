import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Suspense } from "react";
import AppShell from "@/components/AppShell";
import OpeningBar from "@/components/OpeningBar";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import AnalyticsBridge from "@/components/AnalyticsBridge";
import { CONSENT_INIT } from "@/lib/consent";
import { SITE_URL, jsonLdHtml, websiteJsonLd } from "@/lib/seo";

const BASE_URL = SITE_URL;
const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
const DEFAULT_DESCRIPTION =
  "One feed for everything worth scrolling — videos, GitHub stars, AI prompts, apps, curated sites, Wikipedia, WikiVoyage, Amazon picks, and images.";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
  // Search Console HTML-tag verification (MSB-030); unset = no tag.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION?.trim() || undefined },
  title: { default: "Scroller", template: "%s · Scroller" },
  description: DEFAULT_DESCRIPTION,
  applicationName: "Scroller",
  keywords: ["scroller", "feed", "videos", "wikipedia", "wikivoyage", "amazon", "github stars", "ai prompts"],
  openGraph: {
    type: "website",
    siteName: "Scroller",
    locale: "en_GB",
    title: "Scroller",
    description: DEFAULT_DESCRIPTION,
    url: BASE_URL,
    images: [{ url: "/og-hero.png", width: 1024, height: 576, alt: "Scroller — One feed. Every source." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Scroller",
    description: DEFAULT_DESCRIPTION,
    images: ["/og-hero.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#181818",
};

// FOUC-safe theme init — dark default (v3.0 wikai port).
const THEME_INIT = `(function(){try{var t=localStorage.getItem('scroller-theme');if(t!=='light'&&t!=='dark'){t='dark';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        <script dangerouslySetInnerHTML={{ __html: CONSENT_INIT }} />
        {ADSENSE_CLIENT ? (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
          />
        ) : null}
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(websiteJsonLd())} />
      </head>
      <body suppressHydrationWarning className="min-h-screen">
        <Suspense fallback={null}><OpeningBar /></Suspense>
        <AppShell>{children}</AppShell>
        <GoogleAnalytics />
        <AnalyticsBridge />
      </body>
    </html>
  );
}
