// lib/category-page.tsx
//
// Shared renderer for the clean top-level category URLs (/dark, /anime, ...)
// and their paginated children (/dark/page/2). Server-rendered 24 items per
// page — no client fetching, no infinite scroll — so every page loads fast.
//
// `?open=<image-slug>` auto-opens the lightbox on that image (used by the
// /random button, which redirects here with the picked image).

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { CATEGORIES, getCategoryBySlug, type WgCategory } from "@/lib/wallpaper-categories";
import { fetchCategoryPage, fetchImageForLightbox, type GalleryImageData } from "@/lib/gallery-server";
import CategoryGallery from "@/components/CategoryGallery";
import Pager, { pagerHref } from "@/components/Pager";
import "@/app/gallery.css";

export const CATEGORY_PAGE_SIZE = 24;

export function isValidCategorySlug(slug: string): boolean {
  return CATEGORIES.some((c) => c.slug === slug);
}

const pageHref = (slug: string, page: number) => pagerHref(`/${slug}`, page);

/**
 * Metadata for /<slug> and /<slug>/page/N — keyword titles, canonical, rel prev/next.
 * Any request with query params (?open=, ?fbclid=, ...) is noindexed and
 * canonicals to the clean URL so param URLs can never rank.
 */
export async function categoryMetadata(slug: string, page = 1, hasParams = false): Promise<Metadata> {
  const cat = getCategoryBySlug(slug);
  if (!cat) return {};
  const url = pageHref(slug, page);
  const title = page > 1 ? `${cat.seo.title} — Page ${page}` : cat.seo.title;
  return {
    robots: hasParams ? { index: false, follow: true } : undefined,
    title,
    description: cat.seo.metaDescription,
    alternates: {
      canonical: url,
      ...(page > 1 ? { prev: pageHref(slug, page - 1) } : {}),
    },
    openGraph: {
      title,
      description: cat.seo.metaDescription,
      url,
      siteName: "MR4K Walls",
      type: "website",
      images: [{ url: cat.seo.ogImage, width: 1200, height: 630, alt: cat.name }],
    },
    twitter: { card: "summary_large_image", title, description: cat.seo.metaDescription },
  };
}

interface RenderOpts {
  slug: string;
  page: number;
  /** ?open= slug — auto-open this image in the lightbox on mount. */
  openSlug?: string;
}

export default async function CategoryPageView({ slug, page, openSlug }: RenderOpts) {
  const cat = getCategoryBySlug(slug);
  if (!cat) notFound();

  const { images, total } = await fetchCategoryPage(cat, page, CATEGORY_PAGE_SIZE);
  if (images.length === 0 && page > 1) notFound();

  // The /random button lands on /<slug>?open=<image>. Fetch that image and
  // pin it to the front of the list so the lightbox can open it on mount.
  let items = images;
  let openImage: GalleryImageData | null = null;
  if (openSlug) {
    const hit = await fetchImageForLightbox(openSlug);
    if (hit) {
      openImage = hit;
      if (!items.some((im) => im.slug === openSlug)) items = [hit, ...items];
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / CATEGORY_PAGE_SIZE));

  return (
    <div className="mk-page">
      <section className="mk-cat-head">
        <div className="mk-container">
          <nav className="mk-crumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            {page > 1 ? <Link href={`/${cat.slug}`}>{cat.name}</Link> : <span>{cat.name}</span>}
            {page > 1 && (
              <>
                <span aria-hidden="true">/</span>
                <span>Page {page}</span>
              </>
            )}
          </nav>
          <h1>{cat.seo.h1}</h1>
          <p>{cat.seo.intro}</p>
          <p className="wg-count" style={{ marginTop: 14 }}>
            {total.toLocaleString("en-US")} 4K wallpapers · updated weekly
          </p>
        </div>
      </section>

      <section style={{ paddingBottom: "clamp(40px, 7vw, 72px)" }}>
        <div className="mk-container">
          <CategoryGallery
            images={items}
            openSlug={openImage?.slug}
          />
        </div>
      </section>

      {totalPages > 1 && (
        <Pager base={`/${slug}`} currentPage={page} totalPages={totalPages} />
      )}

      <section className="mk-section" style={{ paddingTop: 0 }}>
        <div className="mk-container">
          <div className="mk-section__head">
            <p className="mk-section__eyebrow">Keep browsing</p>
            <h2 className="mk-section__title">More categories</h2>
          </div>
          <div className="mk-more">
            {CATEGORIES.filter((c) => c.slug !== cat.slug).map((c) => (
              <Link key={c.key} href={`/${c.slug}`}>{c.name}</Link>
            ))}
            <Link href="/pfp">PFPs</Link>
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
            url: `${SITE_URL}${pageHref(slug, page)}`,
            description: cat.seo.metaDescription,
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: total,
              itemListElement: images.slice(0, 24).map((im, i) => ({
                "@type": "ListItem",
                position: (page - 1) * CATEGORY_PAGE_SIZE + i + 1,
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

/** Helper for the thin route wrappers: parse the page param (default 1). */
export function parsePageParam(raw?: string): number {
  const n = Number.parseInt(raw ?? "1", 10);
  return Number.isFinite(n) && n >= 1 ? n : 1;
}

export type { WgCategory };
