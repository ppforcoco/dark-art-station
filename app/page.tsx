// app/page.tsx — MR4K Walls homepage (v7, minimal).
//
// The storefront stays light: aurora hero with real wallpapers in phone
// mockups, ONE small fresh strip (8 tiles, natural aspect — never cropped),
// and a category link grid covering every category URL. No thumbnail walls —
// the full galleries live on the category pages.

import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site";
import { CATEGORIES } from "@/lib/wallpaper-categories";
import NewsletterForm from "@/components/NewsletterForm";
import "./theme.css";

export const revalidate = 3600;

export function generateMetadata(): Metadata {
  const title = "4K Wallpapers Free Download — Dark, AMOLED, Anime & Gaming | MR4K Walls";
  const desc =
    "Free 4K wallpapers for iPhone, Android and desktop — dark, AMOLED black, lock screen, anime, horror, gaming, aesthetic, funny and PFPs. No signup, new drops weekly.";
  return {
    title,
    description: desc,
    metadataBase: new URL(SITE_URL),
    alternates: { canonical: SITE_URL },
    openGraph: {
      title, description: desc, url: SITE_URL, siteName: "MR4K Walls", type: "website",
      images: [{ url: "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev/og-image.webp", width: 1200, height: 630, alt: "MR4K Walls" }],
    },
    twitter: { card: "summary_large_image", title, description: desc },
  };
}

interface HeroPhone {
  src: string;
  title: string;
}

const CDN = "https://assets.hauntedwallpapers.com";

// Hero phones — hand-picked portrait bangers (neon ronin, neon garden,
// storm cat). Fixed order; falls back to the latest portraits if a slug
// ever disappears from the DB.
const HERO_SLUGS = [
  "cyberpunk-ronin-midnight-city-sentinel",
  "neon-garden-drone-amoled-thumb",
  "stormy-shadow-cat-with-lightning-and-red-eyes-wallpaper",
];

export default async function Home() {
  let fresh: { src: string; href: string; title: string }[] = [];
  let catLinks: { name: string; href: string; count: number }[] = [];
  let phones: HeroPhone[] = [];
  let total = 0;

  try {
    // ── Hero phones — portrait art, fixed picks with graceful fallback ──
    const picked = await db.image.findMany({
      where: { slug: { in: HERO_SLUGS }, isAdult: false },
      select: { slug: true, r2Key: true, title: true },
    });
    phones = HERO_SLUGS
      .map(slug => picked.find(p => p.slug === slug))
      .filter((p): p is { slug: string; r2Key: string; title: string } => Boolean(p))
      .map(p => ({ src: `${CDN}/${p.r2Key}`, title: p.title }));
    if (phones.length < 3) {
      const fallback = await db.image.findMany({
        where: { isAdult: false, deviceType: { in: ["IPHONE", "ANDROID"] } },
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { r2Key: true, title: true },
      });
      phones = fallback.map(p => ({ src: `${CDN}/${p.r2Key}`, title: p.title }));
    }

    // ── One small fresh strip: 4 curated pins + the 8 genuinely-newest
    // uploads (pinned images have sortOrder < 0; without the split the 21
    // pinned ones crowd every fresh drop out of the strip). ──
    const [pinned, newestRaw] = await Promise.all([
      db.image.findMany({
        where: {
          isAdult: false, isAvatar: false, sortOrder: { lt: 0 },
          OR: [{ collectionId: null }, { collection: { isPublished: true } }],
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        take: 4,
        select: { slug: true, title: true, r2Key: true, tags: true, collection: { select: { slug: true } } },
      }),
      db.image.findMany({
        where: {
          isAdult: false, isAvatar: false, sortOrder: { gte: 0 },
          OR: [{ collectionId: null }, { collection: { isPublished: true } }],
        },
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        take: 8,
        select: { slug: true, title: true, r2Key: true, tags: true, collection: { select: { slug: true } } },
      }),
    ]);
    const stripRows = [...pinned, ...newestRaw.filter(n => !pinned.some(p => p.slug === n.slug))];
    fresh = stripRows.map(im => {
      const cat = CATEGORIES.find(c =>
        im.tags.some(t => c.tags.includes(t)) ||
        (c.collectionSlugs?.includes(im.collection?.slug ?? "") ?? false)
      );
      return { src: `${CDN}/${im.r2Key}`, href: cat ? `/${cat.slug}` : "/cool-wallpapers", title: im.title };
    });

    // ── Every category: link cards with live counts ──
    total = await db.image.count({ where: { isAdult: false } });
    catLinks = await Promise.all(
      CATEGORIES.map(async cat => {
        const hit = await db.image.count({
          where: {
            isAdult: false,
            OR: [
              { tags: { hasSome: cat.tags } },
              ...(cat.collectionSlugs?.length
                ? [{ collection: { isPublished: true, slug: { in: cat.collectionSlugs } } }]
                : []),
            ],
          },
        });
        return { name: cat.name, href: `/${cat.slug}`, count: hit };
      })
    );
  } catch (err) {
    console.error("[home/page] DB error:", err);
  }

  return (
    <div className="mk-page">

      {/* ── HERO — split: copy left, phone mockups right, center phone big ── */}
      <section className="mk-hero">
        <div className="mk-container mk-hero__grid">
          <div className="mk-hero__copy">
            <p className="mk-hero__badge">Fresh drip · updated weekly</p>
            <h1 className="mk-hero__title">
              Your lock screen,<br />
              but <em>10× cooler.</em>
            </h1>
            <p className="mk-hero__sub">
              Dark, anime, gaming, aesthetic, funny and PFP drops in true 4K —
              the drip your phone has been begging for. Set it in one tap.
            </p>
            <div className="mk-hero__ctas">
              <Link href="#categories" className="mk-btn mk-btn--primary">Browse the drip</Link>
              <Link href="/pfp" className="mk-btn mk-btn--ghost">Get PFPs</Link>
            </div>
            {total > 0 && (
              <p className="mk-hero__stat">{total.toLocaleString("en-US")} wallpapers · 4K · new drops weekly</p>
            )}
          </div>

          {phones.length > 0 && (
            <div className="mk-hero__stage" aria-label="Preview wallpapers on phones">
              {phones.slice(0, 3).map((ph, i) => (
                <figure key={i} className={`mk-phone${i === 0 ? " mk-phone--l" : i === 2 ? " mk-phone--r" : " mk-phone--main"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ph.src}
                    alt={ph.title}
                    loading={i === 1 ? "eager" : "lazy"}
                    decoding="async"
                  />
                  <span className="mk-phone__notch" aria-hidden="true" />
                  <figcaption className="mk-phone__cap">{ph.title}</figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── FRESH — one small strip, natural aspect, nothing cropped ── */}
      {fresh.length > 0 && (
        <section className="mk-section" style={{ paddingBottom: 0 }}>
          <div className="mk-container">
            <div className="mk-section__head">
              <p className="mk-section__eyebrow">Fresh this week</p>
              <h2 className="mk-section__title">Straight-out-the-oven drops</h2>
            </div>
            <div className="mk-strip">
              {fresh.map((tile, i) => (
                <Link key={i} href={tile.href} className="mk-strip__item">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tile.src} alt={tile.title} loading={i < 3 ? "eager" : "lazy"} decoding="async" />
                  <span className="mk-strip__cap">{tile.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── EVERY CATEGORY — link grid, every category URL ── */}
      <section className="mk-section" id="categories">
        <div className="mk-container">
          <div className="mk-section__head">
            <p className="mk-section__eyebrow">Every category</p>
            <h2 className="mk-section__title">Pick your vibe</h2>
          </div>
          {catLinks.length > 0 ? (
            <div className="mk-cat-grid">
              {catLinks.map(c => (
                <Link key={c.href} href={c.href} className="mk-cat-card">
                  <span className="mk-cat-card__name">{c.name}</span>
                  <span className="mk-cat-card__count">{c.count.toLocaleString("en-US")} walls</span>
                  <span className="mk-cat-card__arrow" aria-hidden="true">→</span>
                </Link>
              ))}
              <Link href="/pfp" className="mk-cat-card">
                <span className="mk-cat-card__name">PFPs</span>
                <span className="mk-cat-card__count">profile pictures</span>
                <span className="mk-cat-card__arrow" aria-hidden="true">→</span>
              </Link>
            </div>
          ) : (
            <p style={{ color: "var(--text-muted)" }}>
              Wallpapers are loading — refresh in a moment.
            </p>
          )}
        </div>
      </section>

      {/* ── SEO INTRO ── */}
      <section className="mk-section" style={{ paddingTop: 0 }}>
        <div className="mk-container">
          <div className="mk-section__head">
            <h2 className="mk-section__title">Wallpapers built for 4K screens</h2>
          </div>
          <p style={{ color: "var(--text-muted)", lineHeight: 1.7, maxWidth: 760, margin: "0 0 14px", fontSize: "0.98rem" }}>
            MR4K Walls is a wallpaper site with one rule: everything looks
            sharp on a real screen. Every image is upscaled to 4K, cut for the
            way you actually use your phone — lock screens, home screens and
            desktops. Black AMOLED
            backgrounds save battery, portrait drops fit Super Retina displays
            edge to edge, and desktop art is framed for 16:9 monitors.
          </p>
          <p style={{ color: "var(--text-muted)", lineHeight: 1.7, maxWidth: 760, margin: 0, fontSize: "0.98rem" }}>
            Pick a category above and start scrolling — dark and AMOLED black,
            lock screen drops, anime scenes, horror and ghosts, Brawl Stars,
            funny memes, skull art, neon cities, cute animals and profile
            pictures for Discord, TikTok and Instagram. New wallpapers land
            every week.
          </p>
        </div>
      </section>

      {/* ── NEWSLETTER ── */}
      <section className="mk-news">
        <div className="mk-container">
          <h2>Get the new drops first</h2>
          <p>One email when fresh drip lands. Nothing else.</p>
          <NewsletterForm />
        </div>
      </section>

    </div>
  );
}
