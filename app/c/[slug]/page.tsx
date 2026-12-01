// app/c/[slug]/page.tsx — MR4K Walls category pages.
//
// One page per category (most-searched-first set: dark, lock-screen, amoled,
// anime, horror, brawl-stars, funny, aesthetic, gaming, neon, skulls,
// animals). Each page: SEO head + intro + device-filtered infinite-scroll
// gallery with the lightbox popup. The homepage links here; the header
// dropdown links here; the sitemap lists them all.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { CATEGORIES, getCategoryBySlug } from "@/lib/wallpaper-categories";
import { fetchGalleryPage } from "@/lib/gallery-server";
import WallpaperGrid from "@/components/WallpaperGrid";
import "../../gallery.css";

export const revalidate = 900;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) return {};
  const url = `${SITE_URL}/c/${cat.slug}`;
  return {
    title: cat.seo.title,
    description: cat.seo.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      title: cat.seo.title,
      description: cat.seo.metaDescription,
      url,
      siteName: "MR4K Walls",
      type: "website",
      images: [{ url: cat.seo.ogImage, width: 1200, height: 630, alt: cat.name }],
    },
    twitter: { card: "summary_large_image", title: cat.seo.title, description: cat.seo.metaDescription },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) notFound();

  const { images, total } = await fetchGalleryPage({ cat: cat.key, limit: 48 });

  return (
    <div className="mk-page">
      <section className="mk-cat-head">
        <div className="mk-container">
          <nav className="mk-crumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>{cat.name}</span>
          </nav>
          <h1>{cat.seo.h1}</h1>
          <p>{cat.seo.intro}</p>
          <p className="wg-count" style={{ marginTop: 14 }}>
            {total.toLocaleString("en-US")} free 4K wallpapers · updated weekly
          </p>
        </div>
      </section>

      <section style={{ paddingBottom: "clamp(48px, 8vw, 96px)" }}>
        <div className="mk-container">
          <WallpaperGrid initialImages={images} initialTotal={total} cat={cat.key} />
        </div>
      </section>

      <section className="mk-section" style={{ paddingTop: 0 }}>
        <div className="mk-container">
          <div className="mk-section__head">
            <p className="mk-section__eyebrow">Keep browsing</p>
            <h2 className="mk-section__title">More categories</h2>
          </div>
          <div className="mk-more">
            {CATEGORIES.filter(c => c.key !== cat.key).map(c => (
              <Link key={c.key} href={`/c/${c.slug}`}>{c.name}</Link>
            ))}
            <Link href="/avatars">PFPs</Link>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: cat.seo.h1,
            url: `${SITE_URL}/c/${cat.slug}`,
            description: cat.seo.metaDescription,
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: images.length,
              itemListElement: images.slice(0, 24).map((im, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: im.title,
                url: `${SITE_URL}/search?q=${encodeURIComponent(im.title)}`,
              })),
            },
          }),
        }}
      />
    </div>
  );
}
