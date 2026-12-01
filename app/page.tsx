// app/page.tsx — MR4K Walls homepage.
//
// LIGHTWEIGHT BY DESIGN: no wallpaper grid here (that lived on the homepage
// once and made it heavy). The homepage is the storefront — hero + category
// grid with live previews — and every category has its own /c/<slug> page
// with the full infinite-scroll gallery.

import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site";
import { CATEGORIES } from "@/lib/wallpaper-categories";
import NewsletterForm from "@/components/NewsletterForm";
import "./theme.css";

export const revalidate = 3600;

export function generateMetadata(): Metadata {
  const title = "MR4K Walls | Free 4K Wallpapers for Phone & Desktop";
  const desc =
    "MR4K Walls — free 4K wallpapers of every type for iPhone, Android and desktop: dark, AMOLED black, lock screen, anime, horror, gaming, aesthetic, funny and PFPs. No watermark.";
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
  slug: string;
  name: string;
  href: string;
  count: number;
  thumbs: string[];
}

const CDN = "https://assets.hauntedwallpapers.com";

export default async function Home() {
  let cards: CatCard[] = [];
  let total = 0;

  try {
    const images = await db.image.findMany({
      where: { isAdult: false, OR: [{ collectionId: null }, { collection: { isPublished: true } }] },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true, r2Key: true, tags: true, isAvatar: true,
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
        slug: cat.slug,
        name: cat.name,
        href: `/c/${cat.slug}`,
        count: hit.length,
        thumbs: hit.slice(0, 3).map(im => `${CDN}/${im.r2Key}`),
      };
    });

    // PFPs card (existing /avatars page)
    const pfpCount = images.filter(im => im.isAvatar).length;
    cards.push({
      key: "pfps",
      slug: "pfps",
      name: "PFPs",
      href: "/avatars",
      count: pfpCount,
      thumbs: images.filter(im => im.isAvatar).slice(0, 3).map(im => `${CDN}/${im.r2Key}`),
    });
  } catch (err) {
    console.error("[home/page] DB error:", err);
  }

  return (
    <div className="mk-page">

      {/* ── HERO ── */}
      <section className="mk-hero">
        <div className="mk-container">
          <p className="mk-hero__eyebrow">MR4K Walls</p>
          <h1 className="mk-hero__title">
            Every wallpaper.<br />
            Every screen.<br />
            <em>Free in 4K.</em>
          </h1>
          <p className="mk-hero__sub">
            Dark, anime, gaming, aesthetic, funny, PFPs and more — original art
            for your phone lock screen and desktop, downloadable in one tap.
            No watermark, no sign-up.
          </p>
          <div className="mk-hero__ctas">
            <Link href="#categories" className="mk-btn mk-btn--primary">Browse categories</Link>
            <Link href="/avatars" className="mk-btn mk-btn--ghost">PFPs</Link>
          </div>
          {total > 0 && (
            <p className="mk-hero__stat">
              {total.toLocaleString("en-US")} wallpapers · free 4K · new drops weekly
            </p>
          )}
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section className="mk-section" id="categories">
        <div className="mk-container">
          <div className="mk-section__head">
            <p className="mk-section__eyebrow">Categories</p>
            <h2 className="mk-section__title">What are you looking for?</h2>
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
            MR4K Walls is a free wallpaper site with one rule: everything looks
            sharp on a real screen. Every image is upscaled to 4K, cut for the
            way you actually use your phone — lock screens, home screens and
            desktops — and downloadable without a watermark. Black AMOLED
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
          <p>One email when fresh wallpapers land. Nothing else.</p>
          <NewsletterForm />
        </div>
      </section>

    </div>
  );
}
