// app/avatars/page.tsx
// Avatars hub — landing page with 3 big categories: Discord PFP, Gaming PFP,
// Matching PFP. This page no longer renders the raw image grid itself;
// it routes users into the dedicated, tag-filtered sub-pages instead.

import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { getPublicUrl } from "@/lib/r2";
import { fetchGalleryPage } from "@/lib/gallery-server";
import OnePageGallery from "@/components/OnePageGallery";
import Breadcrumbs from "@/components/Breadcrumbs";
import "../gallery.css";

export const revalidate = 60;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mr4kwalls.com";
const DEFAULT_OG_IMAGE = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev/og-image.webp";

export async function generateMetadata(): Promise<Metadata> {
  const title = "Viral Gaming Avatars 2026 | Discord, Twitch, Steam & WhatsApp PFPs";
  const desc =
    "The avatar refresh everyone's doing right now. Grab scroll-stopping profile pictures for Discord, Steam, Twitch, and WhatsApp before your friends copy the look.";

  // Pull one real avatar (whatever's newest) to use as the preview thumbnail
  // instead of the generic branded fallback — a real avatar shown here is
  // the same picture visitors already see in the category cards below.
  let ogImage: string = DEFAULT_OG_IMAGE;
  try {
    const latest = await db.image.findFirst({
      where: { isAvatar: true, isAdult: false },
      orderBy: { createdAt: "desc" },
      select: { r2Key: true },
    });
    if (latest) ogImage = getPublicUrl(latest.r2Key);
  } catch {
    // fall back silently to DEFAULT_OG_IMAGE
  }

  return {
    title,
    description: desc,
    keywords: [
      "discord pfp", "gaming pfp", "matching pfp", "dark pfp", "anime pfp", "dark anime pfp",
      "aesthetic discord avatar", "gaming profile picture", "steam avatar", "twitch pfp",
      "whatsapp dp", "matching pfp for best friends",
    ],
    openGraph: {
      title, description: desc,
      url: `${SITE_URL}/avatars`,
      siteName: "MR4K Walls",
      type: "website",
      images: [{ url: ogImage, width: 1200, height: 1200, alt: "MR4K Walls Avatars" }],
    },
    twitter: {
      card: "summary_large_image",
      title, description: desc,
      images: [ogImage],
    },
    alternates: { canonical: `${SITE_URL}/avatars` },
  };
}

// ── Category card data ──────────────────────────────────────────────────────
// Counts are fetched live below; everything else here is static copy.
const CATEGORIES = [
  {
    key: "discord-pfp",
    href: "/avatars/discord-pfp",
    label: "Discord PFP",
    tagline: "The PFP that starts conversations before you even type.",
    tagFilter: "discord",
  },
  {
    key: "gaming-pfp",
    href: "/avatars/gaming-pfp",
    label: "Gaming PFP",
    tagline: "Spawn in with an avatar worth remembering.",
    tagFilter: "gaming",
  },
  {
    key: "anime-pfp",
    href: "/avatars/anime-pfp",
    label: "Anime PFP",
    tagline: "Dark anime pfp — not the bright cartoon kind.",
    tagFilter: "anime-pfp",
  },
  {
    key: "dark-pfp",
    href: "/avatars/dark-pfp",
    label: "Dark PFP",
    tagline: "For the ones who don't do bright.",
    tagFilter: "dark-pfp",
  },
  {
    key: "matching-pfp",
    href: "/avatars/matching-pfp",
    label: "Matching PFP",
    tagline: "One for you. One for them. Both haunted.",
    tagFilter: null,
  },
] as const;

export default async function AvatarsHubPage() {
  let counts: Record<string, number> = {
    "discord-pfp": 0, "gaming-pfp": 0, "anime-pfp": 0, "dark-pfp": 0, "matching-pfp": 0,
  };
  let previews: Record<string, string[]> = {
    "discord-pfp": [], "gaming-pfp": [], "anime-pfp": [], "dark-pfp": [], "matching-pfp": [],
  };

  try {
    const images = await db.image.findMany({
      where: { isAvatar: true, isAdult: false },
      orderBy: { createdAt: "desc" },
      select: { id: true, r2Key: true, tags: true, matchingGroupId: true },
    });

    const discord = images.filter((img) => img.tags.some((t) => t.toLowerCase().includes("discord")));
    const gaming  = images.filter((img) => img.tags.some((t) => t.toLowerCase() === "gaming-pfp"));
    const anime   = images.filter((img) => img.tags.some((t) => t.toLowerCase() === "anime-pfp"));
    const dark    = images.filter((img) => img.tags.some((t) => t.toLowerCase() === "dark-pfp"));
    const pairs   = images.filter((img) => img.matchingGroupId);

    counts = {
      "discord-pfp": discord.length,
      "gaming-pfp": gaming.length,
      "anime-pfp": anime.length,
      "dark-pfp": dark.length,
      "matching-pfp": pairs.length,
    };
    previews = {
      "discord-pfp": discord.slice(0, 4).map((img) => getPublicUrl(img.r2Key)),
      "gaming-pfp": gaming.slice(0, 4).map((img) => getPublicUrl(img.r2Key)),
      "anime-pfp": anime.slice(0, 4).map((img) => getPublicUrl(img.r2Key)),
      "dark-pfp": dark.slice(0, 4).map((img) => getPublicUrl(img.r2Key)),
      "matching-pfp": pairs.slice(0, 4).map((img) => getPublicUrl(img.r2Key)),
    };
  } catch (err) {
    console.error("[avatars/hub] DB error:", err);
  }

  // One-page PFP gallery (below the hub cards) — SSR first page + client chips.
  let pfpGallery: Awaited<ReturnType<typeof fetchGalleryPage>> = { images: [], total: 0 };
  try {
    pfpGallery = await fetchGalleryPage({ avatarOnly: true, limit: 48 });
  } catch (err) {
    console.error("[avatars/hub] gallery fetch error:", err);
  }

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Viral Gaming Avatars 2026",
    url: `${SITE_URL}/avatars`,
    hasPart: CATEGORIES.map((c) => ({
      "@type": "CollectionPage",
      name: c.label,
      url: `${SITE_URL}${c.href}`,
    })),
  });

  return (
    <main className="hw-hub">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Avatars" }]} />

      {/* ── Hero ── */}
      <section className="hw-hub-hero">
        <div className="hw-hub-hero__inner">
          <p className="hw-hub-desc">
            Your avatar follows you everywhere. So why does it still look basic? Upgrade your
            Discord PFP, Steam avatar, Twitch profile pic, and WhatsApp photo in one shot.
            HD, cropped right, and impossible to ignore.
          </p>
        </div>
      </section>

      {/* ── Category cards ── */}
      <section className="hw-hub-categories">
        <div className="hw-hub-categories__grid">
          {CATEGORIES.map((cat) => (
            <Link key={cat.key} href={cat.href} className="hw-cat-card">
              <div className="hw-cat-card__previews">
                {previews[cat.key].length > 0 ? (
                  previews[cat.key].map((src, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={i}
                      src={src}
                      alt=""
                      className="hw-cat-card__preview-img"
                      loading={i === 0 ? "eager" : "lazy"}
                    />
                  ))
                ) : (
                  <div className="hw-cat-card__preview-empty" aria-hidden="true" />
                )}
              </div>

              <div className="hw-cat-card__body">
                <span className="hw-cat-card__count">
                  {counts[cat.key]} {counts[cat.key] === 1 ? "avatar" : "avatars"}
                </span>
                <h2 className="hw-cat-card__label">{cat.label}</h2>
                <p className="hw-cat-card__tagline">{cat.tagline}</p>
                <span className="hw-cat-card__cta">Browse collection →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── The PFP gallery — every avatar on one page ── */}
      <section className="hw-pfp-gallery">
        <h2 className="hw-pfp-gallery__title">
          Every PFP. <span className="hw-pfp-gallery__accent">One page.</span>
        </h2>
        <p className="hw-pfp-gallery__sub">
          Cat pfps, anime pfps, cool, y2k, gaming and more — tap any avatar to
          see it big, read its story and download it free.
        </p>
        <div className="hw-pfp-gallery__wrap">
          <OnePageGallery
            initialImages={pfpGallery.images}
            initialTotal={pfpGallery.total}
            variant="pfp"
            avatarOnly
          />
        </div>
      </section>

      <style>{`
        .hw-hub {
          min-height: 100vh;
          background-color: var(--bg-primary, #190c30);
          color: var(--text-primary, #fdf0ff);
        }

        /* ── Hero ── */
        .hw-hub-hero {
          padding: clamp(32px, 6vw, 64px) clamp(20px, 5vw, 60px) 8px;
          max-width: 1280px;
          margin: 0 auto;
        }
        .hw-hub-hero__inner { max-width: 720px; }
        .hw-hub-title {
          font-family: var(--font-display, serif);
          font-size: clamp(1.8rem, 5vw, 3rem);
          font-weight: 700;
          line-height: 1.1;
          margin-bottom: 16px;
          color: var(--text-primary, #fdf0ff);
        }
        .hw-hub-title__accent { color: #ffd23f; font-style: italic; }
        .hw-hub-desc {
          color: rgba(253,240,255, 0.7);
          font-size: clamp(0.92rem, 2vw, 1.05rem);
          line-height: 1.75;
          max-width: 640px;
        }

        /* ── Category grid ── */
        .hw-hub-categories {
          max-width: 1280px;
          margin: 0 auto;
          padding: 32px clamp(16px, 4vw, 60px) 80px;
        }
        .hw-hub-categories__grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }
        @media (min-width: 760px) {
          .hw-hub-categories__grid { grid-template-columns: repeat(3, 1fr); gap: 24px; }
        }

        .hw-cat-card {
          display: flex;
          flex-direction: column;
          text-decoration: none;
          color: inherit;
          background: #211038;
          border: 1px solid #341a63;
          overflow: hidden;
          transition: border-color 0.22s ease, transform 0.22s ease, box-shadow 0.22s ease;
        }
        .hw-cat-card:hover {
          border-color: rgba(255,46,158,0.55);
          box-shadow: 0 0 24px rgba(255,46,158,0.12);
          transform: translateY(-2px);
        }

        .hw-cat-card__previews {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          grid-template-rows: repeat(2, 1fr);
          gap: 2px;
          aspect-ratio: 1 / 1;
          background: #150a2a;
        }
        .hw-cat-card__preview-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .hw-cat-card__preview-empty {
          grid-column: 1 / -1;
          grid-row: 1 / -1;
          background: linear-gradient(135deg, rgba(255,46,158,0.08), rgba(0,0,0,0.2));
        }

        .hw-cat-card__body {
          padding: 20px 22px 24px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .hw-cat-card__count {
          font-family: var(--font-space, monospace);
          font-size: 0.62rem;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #ffd23f;
        }
        .hw-cat-card__label {
          font-family: var(--font-display, serif);
          font-size: 1.4rem;
          font-weight: 700;
          color: var(--text-primary, #fdf0ff);
          margin: 2px 0 4px;
        }
        .hw-cat-card__tagline {
          color: rgba(253,240,255,0.62);
          font-size: 0.88rem;
          line-height: 1.6;
          margin-bottom: 14px;
        }
        .hw-cat-card__cta {
          font-family: var(--font-space, monospace);
          font-size: 0.66rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #fdf0ff;
          border-top: 1px solid rgba(255,255,255,0.08);
          padding-top: 14px;
          transition: color 0.2s ease;
        }
        .hw-cat-card:hover .hw-cat-card__cta { color: #ff2e9e; }

        /* ── PFP gallery ── */
        .hw-pfp-gallery {
          max-width: 1440px;
          margin: 0 auto;
          padding: 0 clamp(16px, 4vw, 60px) 80px;
        }
        .hw-pfp-gallery__title {
          font-family: var(--font-display, serif);
          font-size: clamp(1.4rem, 3.6vw, 2.2rem);
          font-weight: 700;
          color: var(--text-primary, #fdf0ff);
          margin: 0 0 10px;
        }
        .hw-pfp-gallery__accent { color: #ff2e9e; font-style: italic; }
        .hw-pfp-gallery__sub {
          color: rgba(253, 240, 255, 0.65);
          font-size: 0.95rem;
          line-height: 1.6;
          margin: 0 0 8px;
          max-width: 640px;
        }
        .hw-pfp-gallery__wrap { margin-top: 6px; }
      `}</style>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </main>
  );
}