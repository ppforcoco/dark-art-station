import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import "./theme-ruby-haunted.css";
import "./theme-cartoon-fog.css";
import "./theme.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ClientComponents from "@/components/ClientComponents";

const SITE_URL  = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mr4kwalls.com";
const SITE_NAME = "MR4K Walls";
const OG_IMAGE  = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev/og-image.webp";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
  themeColor: "#f7f9ff",
};

export const metadata: Metadata = {
  title: "4K Wallpapers Free Download — Dark, AMOLED, Anime & Gaming | MR4K Walls",
  description:
    "Free 4K wallpapers for iPhone, Android and desktop — dark, AMOLED black, lock screen, anime, horror, gaming, aesthetic, funny and PFPs. No signup, new drops weekly.",
  keywords: [
    "wallpapers 4k", "phone wallpapers", "desktop wallpapers",
    "dark wallpaper 4k", "iphone lock screen wallpaper", "black android lock screen wallpaper",
    "anime wallpaper 4k", "brawl stars wallpaper", "horror wallpaper 4k",
    "amoled black wallpaper", "funny wallpapers", "aesthetic wallpaper 4k",
    "gaming wallpaper 4k", "funny pfp", "discord pfp",
  ],
  metadataBase: new URL(SITE_URL),
  robots: {
    index: true, follow: true, nocache: false,
    googleBot: {
      index: true, follow: true,
      "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1,
    },
  },
  openGraph: {
    title:       "4K Wallpapers Free Download — Dark, AMOLED, Anime & Gaming | MR4K Walls",
    description: "Free 4K wallpapers of every type — dark, AMOLED black, lock screen, anime, horror, gaming, aesthetic, funny and PFPs.",
    url: SITE_URL, siteName: SITE_NAME, type: "website", locale: "en_US",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "MR4K Walls — 4K Wallpapers", type: "image/webp" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "4K Wallpapers Free Download — Dark, AMOLED, Anime & Gaming | MR4K Walls",
    description: "Free 4K wallpapers of every type — dark, anime, gaming, aesthetic, funny and PFPs.",
    images: [OG_IMAGE], creator: "@mr4kwalls",
  },
  icons: {
    icon: [
      { url: "/favicon.ico?v=2", sizes: "any" },
      { url: "/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png?v=2",
  },
  alternates: { canonical: SITE_URL, languages: { "en-US": SITE_URL } },
  verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || undefined },
};

// NOTE: CSP is set via response headers in next.config.ts only.
// No meta CSP tag here — the HTTP header always wins.

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning style={{ backgroundColor: "#f7f9ff", color: "#0f172a" }}>
      <head>
        {/* ── Theme init — aurora (light) default, saved "midnight" before paint ── */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=null;try{t=localStorage.getItem('mk-theme');}catch(e){}if(t==='dark'){document.documentElement.setAttribute('data-theme','dark');document.documentElement.style.backgroundColor='#060608';document.documentElement.style.color='#ffffff';}else{document.documentElement.removeAttribute('data-theme');document.documentElement.style.backgroundColor='#f7f9ff';document.documentElement.style.color='#0f172a';}}catch(e){}})();` }} />

        {/* ── PWA ─────────────────────────────────────────────────────────── */}
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2" />
        <link rel="icon" type="image/x-icon" href="/favicon.ico?v=2" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=2" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png?v=2" />
        <link rel="icon" type="image/png" sizes="512x512" href="/icon-512.png?v=2" />

        <meta name="p:domain_verify" content="6f1c92d3b0307e9bf30220a5068ce8af" />
        <meta name="b0081adf43b5553f44ff0be1b38995754b86db3d" content="b0081adf43b5553f44ff0be1b38995754b86db3d" />
        <meta name="clckd" content="92b4a62639498edfec7c4465cd7f19df" />
        <meta name="monetag" content="53e26003203fc193ee1c865da18679cf" />
        <meta name="theme-color" content="#f7f9ff" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="MR4K Walls" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="referrer" content="no-referrer-when-downgrade" />
        {process.env.NEXT_PUBLIC_GSC_VERIFICATION && (
          <meta name="google-site-verification" content={process.env.NEXT_PUBLIC_GSC_VERIFICATION} />
        )}
      </head>

      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org", "@type": "Organization",
                "@id": `${SITE_URL}/#organization`,
                name: SITE_NAME, url: SITE_URL,
                logo: { "@type": "ImageObject", url: OG_IMAGE, width: 1200, height: 630 },
                sameAs: [],
                description: "Free 4K wallpapers for phone and desktop — every type: dark, anime, gaming, aesthetic, funny and PFPs.",
                contactPoint: { "@type": "ContactPoint", url: `${SITE_URL}/contact`, contactType: "Customer Support", availableLanguage: "en" },
              },
              {
                "@context": "https://schema.org", "@type": "WebSite",
                "@id": `${SITE_URL}/#website`,
                url: SITE_URL, name: SITE_NAME,
                description: "4K wallpapers for iPhone, Android and desktop.",
                publisher: { "@id": `${SITE_URL}/#organization` },
                potentialAction: {
                  "@type": "SearchAction",
                  target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
                  "query-input": "required name=search_term_string",
                },
              },
            ]),
          }}
        />
        <>
          <Header />
          <main className="content-wrapper">
            {children}
          </main>
          <Footer />
          <ClientComponents />
        </>

        {/* ── Third-party analytics — loaded lazily after the page is
            interactive, so they don't compete with initial render or a
            real user's first taps for main-thread time (this is what
            INP measures). ─────────────────────────────────────────── */}
        <Script
          id="umami"
          strategy="lazyOnload"
          src="https://cloud.umami.is/script.js"
          data-website-id="8aa04b22-aab2-4f50-b5cc-d2602ad3739a"
        />
      </body>
    </html>
  );
}
