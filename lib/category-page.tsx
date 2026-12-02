// lib/category-page.tsx
//
// Shared renderer for the clean top-level category URLs (/dark, /anime, ...)
// and their paginated children (/dark/page/2). Server-rendered 24 items per
// page — no client fetching, no infinite scroll — so every page loads fast.
//

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE_URL, CDN_URL } from "@/lib/site";
import { CATEGORIES, getCategoryBySlug, categoryWhere, type WgCategory } from "@/lib/wallpaper-categories";
import { fetchCategoryPage } from "@/lib/gallery-server";
import { db } from "@/lib/db";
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

  // CTR-driven title with a live count: "90+ Best Gaming Wallpapers 4K
  // (Free HD Download) | MR4K Walls". The count is rounded DOWN to the
  // nearest 10 so the "N+" promise never over-sells, and titles stay
  // stable between revalidations. DB failure falls back to seo.title.
  let count = 0;
  try {
    count = await db.image.count({ where: { isAdult: false, AND: [categoryWhere(cat)] } });
  } catch {
    count = 0;
  }
  const core = cat.seo.title.split(" | ")[0].split(" — ")[0];
  const base =
    count >= 10
      ? `${Math.floor(count / 10) * 10}+ Best ${core} (Free HD Download)`
      : core;
  const title = page > 1 ? `${base} — Page ${page} | MR4K Walls` : `${base} | MR4K Walls`;
  const description =
    `${cat.seo.metaDescription} Free HD download, no signup — updated weekly.`.slice(0, 165);

  return {
    robots: hasParams ? { index: false, follow: true } : undefined,
    title,
    description,
    alternates: {
      canonical: url,
      ...(page > 1 ? { prev: pageHref(slug, page - 1) } : {}),
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "MR4K Walls",
      type: "website",
      images: [{ url: cat.seo.ogImage, width: 1200, height: 630, alt: cat.name }],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

interface RenderOpts {
  slug: string;
  page: number;
}

export default async function CategoryPageView({ slug, page }: RenderOpts) {
  const cat = getCategoryBySlug(slug);
  if (!cat) notFound();

  const { images, total } = await fetchCategoryPage(cat, page, CATEGORY_PAGE_SIZE);
  if (images.length === 0 && page > 1) notFound();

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
            images={images}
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
                item: {
                  "@type": "ImageObject",
                  name: im.title,
                  contentUrl: `${CDN_URL}/${im.r2Key}`,
                  thumbnailUrl: `${CDN_URL}/${im.r2Key}`,
                },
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
