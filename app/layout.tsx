import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import "./theme-ruby-haunted.css";
import "./theme-cartoon-fog.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ClientComponents from "@/components/ClientComponents";
import { CartProvider } from "@/lib/cart-context";

const SITE_URL  = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mr4kwalls.com";
const SITE_NAME = "MR4K Walls";
const OG_IMAGE  = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev/og-image.webp";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
  themeColor: "#190c30",
};

export const metadata: Metadata = {
  title: "MR4K Walls | Dark 4K Wallpapers for iPhone, Android & PC",
  description:
    "Free dark wallpapers in 4K for iPhone, Android & PC. Black AMOLED lock screen backgrounds, gangster skull, ghost, skeleton & Brawl Stars wallpapers — download instantly, no watermarks.",
  keywords: [
    "dark wallpaper 4k", "iphone lock screen dark wallpaper 4k",
    "black android lock screen wallpaper", "dark wallpapers 4k for android",
    "dark fantasy wallpaper for pc", "brawl stars wallpaper",
    "gangster skull wallpaper 4k", "ghost wallpaper 4k",
    "iphone skeleton wallpaper", "amoled pure black wallpaper 4k",
    "cursed wallpaper", "dont touch my phone wallpaper scary",
    "gothic wallpaper iphone", "matching wallpapers",
    "cool wallpapers 4k", "hd wallpapers",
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
    title:       "MR4K Walls | Dark 4K Wallpapers for iPhone, Android & PC",
    description: "Free dark 4K wallpapers — black AMOLED lock screens, ghost, skull & Brawl Stars art for iPhone, Android & PC.",
    url: SITE_URL, siteName: SITE_NAME, type: "website", locale: "en_US",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "MR4K Walls — Dark 4K Wallpapers", type: "image/webp" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "MR4K Walls | Dark 4K Wallpapers for iPhone, Android & PC",
    description: "Free dark 4K wallpapers — black AMOLED lock screens, ghost, skull & Brawl Stars art.",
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
    <html lang="en" dir="ltr" suppressHydrationWarning style={{ backgroundColor: "#190c30", color: "#fdf0ff" }}>
      <head>
        {/* ── Critical inline CSS ─────────────────────────────────────────── */}
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes hw-flicker {
            0%,100%{opacity:1}
            8%{opacity:.85}
            15%{opacity:1}
            42%{opacity:.9}
            45%{opacity:1}
            70%{opacity:.88}
            72%{opacity:1}
          }
        ` }} />

        {/* ── Theme init — must run before paint ───────────────────────────── */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('hw-theme');if(t){document.documentElement.setAttribute('data-theme',t);if(t==='fog'){document.documentElement.style.backgroundColor='#fff3e0';document.documentElement.style.color='#35205c';}else if(t==='ghost'){document.documentElement.style.backgroundColor='#1a0b2e';document.documentElement.style.color='#ede4ff';}else{document.documentElement.style.backgroundColor='#190c30';document.documentElement.style.color='#fdf0ff';}}else{document.documentElement.style.backgroundColor='#190c30';document.documentElement.style.color='#fdf0ff';}}catch(e){}})();` }} />
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var h=new Date().getHours();if(h>=20||h<6)document.documentElement.setAttribute('data-night','true');}catch(e){}})();` }} />

        {/* ── PWA ─────────────────────────────────────────────────────────── */}
        {/* ?v=2 cache-busts the rebranded mustache icon — browsers cache
            favicons very aggressively (sometimes ignoring cache headers
            entirely), so a plain filename swap alone can silently keep
            showing the old icon for returning visitors. Bump this query
            param again next time the icon files change. */}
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
        <meta name="theme-color" content="#190c30" />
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
                description: "Dark fantasy wallpapers for iPhone, Android and PC. Bold original AI art.",
                contactPoint: { "@type": "ContactPoint", url: `${SITE_URL}/contact`, contactType: "Customer Support", availableLanguage: "en" },
              },
              {
                "@context": "https://schema.org", "@type": "WebSite",
                "@id": `${SITE_URL}/#website`,
                url: SITE_URL, name: SITE_NAME,
                description: "Dark fantasy wallpapers. Download HD wallpapers for iPhone, Android and PC.",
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
        <CartProvider>
          <Header />
          <main className="content-wrapper">
            {children}
          </main>
          <Footer />
          <ClientComponents />
        </CartProvider>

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