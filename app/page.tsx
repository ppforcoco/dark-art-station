// app/page.tsx — MR4K Walls homepage.
//
// The storefront: Aurora hero with real portrait wallpapers in phone frames,
// fresh drops grid, then the category grid with live previews. Every category
// has its own clean top-level page with the full infinite-scroll gallery.
//
// Copy policy: drip tone, and NEVER "free" / "no sign-up" anywhere visible.

import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site";
import { CATEGORIES } from "@/lib/wallpaper-categories";
import NewsletterForm from "@/components/NewsletterForm";
import "./theme.css";

export const revalidate = 3600;

export function generateMetadata(): Metadata {
  const title = "MR4K Walls | 4K Wallpapers for Phone & Desktop";
  const desc =
    "MR4K Walls — 4K wallpapers of every type for iPhone, Android and desktop: dark, AMOLED black, lock screen, anime, horror, gaming, aesthetic, funny and PFPs.";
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

interface CatCard {
  key: string;
  name: string;
  href: string;
  count: number;
  thumbs: string[];
}

interface FreshTile {
  href: string;
  src: string;
  title: string;
  tag: string;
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

function matchCategory(
  im: { tags: string[]; isAvatar: boolean; collection?: { slug: string } | null }
): { href: string; tag: string } {
  if (im.isAvatar) return { href: "/pfp", tag: "PFP" };
  for (const cat of CATEGORIES) {
    if (im.tags.some(t => cat.tags.includes(t)) ||
        (cat.collectionSlugs?.includes(im.collection?.slug ?? "") ?? false)) {
      return { href: `/${cat.slug}`, tag: cat.name };
    }
  }
  return { href: "/dark", tag: "Walls" };
}

export default async function Home() {
  let cards: CatCard[] = [];
  let fresh: FreshTile[] = [];
  let phones: HeroPhone[] = [];
  let total = 0;

  try {
    const images = await db.image.findMany({
      where: { isAdult: false, OR: [{ collectionId: null }, { collection: { isPublished: true } }] },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true, r2Key: true, tags: true, isAvatar: true, title: true,
        collection: { select: { slug: true, isPublished: true } },
      },
    });
    total = images.length;

    cards = CATEGORIES.map(cat => {
      const hit = images.filter(im =>
        im.tags.some(t => cat.tags.includes(t)) ||
        (cat.collectionSlugs?.includes(im.collection?.slug ?? "") ?? false)
      );
      return {
        key: cat.key,
        name: cat.name,
        href: `/${cat.slug}`,
        count: hit.length,
        thumbs: hit.slice(0, 3).map(im => `${CDN}/${im.r2Key}`),
      };
    });

    // PFPs card (existing /pfp page)
    const pfpCount = images.filter(im => im.isAvatar).length;
    cards.push({
      key: "pfps",
      name: "PFPs",
      href: "/pfp",
      count: pfpCount,
      thumbs: images.filter(im => im.isAvatar).slice(0, 3).map(im => `${CDN}/${im.r2Key}`),
    });

    // Fresh drops — 12 newest portrait walls with a known home
    fresh = images
      .filter(im => im.isAvatar === false)
      .slice(0, 40)
      .map(im => {
        const home = matchCategory(im);
        return { href: home.href, src: `${CDN}/${im.r2Key}`, title: im.title, tag: home.tag };
      })
      .filter(t => t.href !== "/dark" || t.tag === "Dark")
      .slice(0, 12);

    // Hero phones — portrait art, fixed picks with graceful fallback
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
  } catch (err) {
    console.error("[home/page] DB error:", err);
  }

  return (
    <div className="mk-page">

      {/* ── HERO — aurora glass, portrait wallpaper rail ── */}
      <section className="mk-hero">
        <div className="mk-container">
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

          {phones.length > 0 && (
            <div className="mk-rail" aria-label="Preview wallpapers on phones">
              {phones.slice(0, 3).map((ph, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <figure key={i} className={`mk-phone${i === 0 ? " mk-phone--l" : i === 2 ? " mk-phone--r" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ph.src} alt={ph.title} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
                  <span className="mk-phone__notch" aria-hidden="true" />
                  <figcaption className="mk-phone__cap">{ph.title}</figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── FRESH DROPS ── */}
      {fresh.length > 0 && (
        <section className="mk-section" style={{ paddingBottom: 0 }}>
          <div className="mk-container">
            <div className="mk-section__head">
              <p className="mk-section__eyebrow">Fresh this week</p>
              <h2 className="mk-section__title">Straight-out-the-oven drops</h2>
            </div>
            <div className="mk-fresh-grid">
              {fresh.map((tile, i) => (
                <Link key={i} href={tile.href} className="mk-tile">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tile.src} alt={tile.tag} loading={i < 4 ? "eager" : "lazy"} decoding="async" />
                  <span className="mk-tile__tag">{tile.tag}</span>
                  <span className="mk-tile__cap">{tile.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CATEGORIES ── */}
      <section className="mk-section" id="categories">
        <div className="mk-container">
          <div className="mk-section__head">
            <p className="mk-section__eyebrow">Categories</p>
            <h2 className="mk-section__title">Pick your drip</h2>
          </div>
          <div className="mk-cats">
            {cards.map(card => (
              <Link key={card.key} href={card.href} className="mk-cat">
                <div className="mk-cat__thumbs">
                  {card.thumbs.length > 0 ? (
                    card.thumbs.map((src, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={i}
                        src={src}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    ))
                  ) : (
                    <div aria-hidden="true" />
                  )}
                </div>
                <div className="mk-cat__body">
                  <span className="mk-cat__name">{card.name}</span>
                  <span className="mk-cat__count">{card.count.toLocaleString("en-US")}</span>
                </div>
              </Link>
            ))}
          </div>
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
