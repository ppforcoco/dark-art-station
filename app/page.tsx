// app/page.tsx — MR4K Walls Homepage

import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import Link from "next/link";
import { db, getPageContent } from "@/lib/db";
import { fetchGalleryPage } from "@/lib/gallery-server";
import NewsletterForm from "@/components/NewsletterForm";
import OnePageGallery from "@/components/OnePageGallery";
import "./homepage.css";
import "./gallery.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mr4kwalls.com";
const OG_IMAGE = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev/og-image.webp";

// ─── Cached DB queries — all revalidate every 5 minutes ──────────────────────

const getCachedTotalImages = unstable_cache(
  () => db.image.count(),
  ["homepage-total-images"],
  { revalidate: 300 },
);

const getCachedPageContent = unstable_cache(
  () => getPageContent("home"),
  ["homepage-page-content"],
  { revalidate: 3600 },
);

export async function generateMetadata(): Promise<Metadata> {
  const pageContent = await getCachedPageContent();
  const desc = pageContent?.metaDesc ??
    "Free dark 4K wallpapers for iPhone, Android & PC. Black AMOLED lock screen backgrounds, ghost, gangster skull & Brawl Stars wallpapers — download instantly.";
  const title = pageContent?.title ??
    "MR4K Walls | Dark 4K Wallpapers for iPhone, Android & PC";
  return {
    title,
    description: desc,
    metadataBase: new URL(SITE_URL),
    openGraph: {
      title, description: desc, url: SITE_URL,
      siteName: "MR4K Walls", type: "website",
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "MR4K Walls — Dark 4K Wallpapers" }],
    },
    twitter: { card: "summary_large_image", title, description: desc, images: [OG_IMAGE] },
    alternates: { canonical: SITE_URL },
  };
}

export const revalidate = 3600;

// ─── SEO hub links — internal linking to the main category pages ─────────────
const SEO_HUBS = [
  { href: "/iphone",                            label: "iPhone Wallpapers 4K" },
  { href: "/android",                           label: "Android Wallpapers 4K" },
  { href: "/pc",                                label: "PC Wallpapers 4K" },
  { href: "/iphone/lock-screen-wallpapers",     label: "iPhone Lock Screen" },
  { href: "/android/lock-screen-wallpapers",    label: "Android Lock Screen" },
  { href: "/iphone/home-screen-wallpapers",     label: "iPhone Home Screen" },
  { href: "/android/home-screen-wallpapers",    label: "Android Home Screen" },
  { href: "/collections",                       label: "All Collections" },
  { href: "/matching-wallpapers",               label: "Matching Wallpapers" },
  { href: "/avatars/matching-pfp",              label: "Matching PFPs" },
  { href: "/cool-wallpapers",                   label: "Cool Wallpapers" },
  { href: "/blog",                              label: "Wallpaper Guides" },
];

export default async function Home() {
  let totalImages = 0;
  let gallery: { images: Awaited<ReturnType<typeof fetchGalleryPage>>["images"]; total: number } = {
    images: [],
    total: 0,
  };

  try {
    totalImages = await getCachedTotalImages();
  } catch (err) {
    console.error("[home/page] DB error:", err);
  }

  try {
    gallery = await fetchGalleryPage({ limit: 48 });
  } catch (err) {
    console.error("[home/page] gallery fetch error:", err);
  }

  function fmt(n: number) {
    if (n >= 1000) return `${Math.floor(n / 100) / 10}K+`;
    return `${Math.floor(n / 50) * 50}+`;
  }

  return (
    <>

      <div className="hp">

        {/* ══ MARQUEE STRIP ═══════════════════════════════════════════════ */}
        <div className="hp-marquee" aria-hidden="true">
          <div className="hp-marquee-track">
            <span>NEW DROPS EVERY WEEK ✦ 4K ONLY, NO CAP ✦ MR4K NEVER SLEEPS ✦</span>
          </div>
        </div>

        {/* ══ HERO ═════════════════════════════════════════════════════════ */}
        <section className="hp-hero">
          <div className="hp-hero-grid">
            <div className="hp-hero-body">
              <p className="hp-hero-seo-title">MR4K Walls</p>
              <h1 className="hp-hero-headline display">
                Your screen
                <br />
                deserves
                <br />
                <span className="hp-hero-accent">some drip.</span>
              </h1>
              <p className="hp-hero-sub">
                Free dark 4K wallpapers for iPhone, Android &amp; PC — lock screens,
                home screens &amp; desktops.
              </p>
              <p className="hp-hero-stat-line">
                {fmt(totalImages)} wallpapers &middot; 4K quality &middot; zero cap
              </p>
              <div className="hp-hero-ctas">
                <Link prefetch={false} href="/collections" className="hp-btn-primary">
                  Raid the collection
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ══ SEO INTRO + HUB LINKS ════════════════════════════════════════ */}
        <section className="hp-seo">
          <h2 className="hp-seo-heading">
            Dark <span className="hp-seo-accent">4K wallpapers</span> for every screen
          </h2>
          <p className="hp-seo-copy">
            MR4K Walls is a free wallpaper site built for people who want their
            screens to look dangerous. Every wallpaper is crafted in 4K —
            black AMOLED lock screen backgrounds that save battery on Samsung,
            Pixel and OnePlus, dark iPhone lock screen wallpapers tuned for the
            Super Retina XDR display, and dark fantasy desktop wallpapers in
            native 16:9 for 1080p to 4K monitors.
          </p>
          <p className="hp-seo-copy">
            Browse gangster skull wallpapers, ghost and skeleton wallpapers,
            cursed and gothic art, anime wallpapers, Brawl Stars wallpapers and
            scary don&apos;t-touch-my-phone backgrounds. Tap any wallpaper to
            preview it in full and download it instantly — no watermark, no
            signup, no cap. Matching wallpapers and matching PFPs included for
            you and your person.
          </p>
          <nav className="hp-seo-links" aria-label="Wallpaper categories">
            {SEO_HUBS.map((hub) => (
              <Link key={hub.href} prefetch={false} href={hub.href} className="hp-seo-chip">
                {hub.label}
              </Link>
            ))}
          </nav>
        </section>

        {/* ══ THE ONE-PAGE GALLERY — every wallpaper, filterable ══════════ */}
        <section className="hp-gallery-section">
          <h2 className="hp-seo-heading">
            Every wallpaper. <span className="hp-seo-accent">One page.</span>
          </h2>
          <p className="hp-seo-copy">
            Filter by vibe — lock screen, AMOLED black, horror, skulls, Brawl
            Stars, anime or funny PFPs — then tap any wallpaper to open it big
            with its story and download it free.
          </p>
          <div className="hp-gallery-wrap">
            <OnePageGallery initialImages={gallery.images} initialTotal={gallery.total} />
          </div>
        </section>

        {/* ══ NEWSLETTER ══════════════════════════════════════════════════ */}
        <section className="hp-newsletter">
          <h2>Get the drip (by email)</h2>
          <p>New drops, first dibs. Zero life advice.</p>
          <NewsletterForm />
        </section>

      </div>

      <style>{`
        .hp-gallery-section {
          padding: 30px 0 10px;
        }
        .hp-gallery-wrap {
          max-width: 1440px;
          margin: 0 auto;
          padding: 0 clamp(14px, 3vw, 32px);
        }
        .hp-seo {
          max-width: 860px;
          margin: 0 auto;
          padding: 40px 24px 10px;
          text-align: center;
        }
        .hp-seo-heading {
          font-family: var(--font-cinzel, serif);
          font-size: clamp(1.2rem, 2.6vw, 1.7rem);
          font-weight: 700;
          color: #f3e8ff;
          margin: 0 0 18px;
          letter-spacing: 0.04em;
        }
        .hp-seo-accent { color: #ff2e9e; font-style: italic; }
        .hp-seo-copy {
          font-family: monospace;
          font-size: 0.82rem;
          line-height: 1.95;
          color: #af98cf;
          margin: 0 0 14px;
        }
        .hp-seo-links {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 10px;
          margin-top: 22px;
        }
        .hp-seo-chip {
          font-family: var(--font-space, monospace);
          font-size: 0.58rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          text-decoration: none;
          color: rgba(237,228,255,0.7);
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(255,255,255,0.03);
          padding: 9px 16px;
          border-radius: 3px;
          transition: all 0.2s ease;
        }
        .hp-seo-chip:hover {
          border-color: rgba(255,46,158,0.6);
          color: #fff;
          background: rgba(255,46,158,0.08);
        }
      `}</style>
    </>
  );
}
