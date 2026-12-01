import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { searchWallpapers, type SearchResultItem } from "@/lib/db";
import { sanitizeAdminHtml } from "@/lib/sanitize-html";
import Pagination from "@/components/Pagination";
import SearchPageClient from "@/components/SearchPageClient";
import Breadcrumbs from "@/components/Breadcrumbs";
import LightboxCard from "@/components/LightboxCard";
import LightboxProvider, { type LightboxImage } from "@/components/WallpaperLightbox";
import { IphoneIcon, AndroidIcon, PcIcon } from "@/components/icons/DeviceIcons";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

export async function generateMetadata(
  { searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }
): Promise<Metadata> {
  const { q: rawQ, page: rawPage } = await searchParams;
  const q    = rawQ?.trim() ?? "";
  const page = Math.max(1, parseInt(rawPage ?? "1", 10) || 1);
  const pageLabel = page > 1 ? ` — Page ${page}` : "";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mr4kwalls.com";
  return {
    robots: { index: false, follow: true },
    title: q
      ? `"${q}" — Search Results${pageLabel} | MR4K Walls`
      : "Search | MR4K Walls",
    description: q
      ? `Discover dark fantasy wallpapers matching "${q}". Curated for iPhone, Android & PC.`
      : "Search the full MR4K Walls collection.",
    alternates: { canonical: `${siteUrl}/search` },
    openGraph: {
      title: q ? `"${q}" — Search Results | MR4K Walls` : "Search | MR4K Walls",
      description: q ? `Discover dark fantasy wallpapers matching "${q}".` : "Search the full MR4K Walls collection.",
      images: [{ url: `${siteUrl}/og-image.jpg`, width: 1200, height: 630 }],
    },
  };
}

const CDN_BASE = process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "";
function r2Url(key: string) { return `${CDN_BASE}/${key}`; }

// ── Result Card ───────────────────────────────────────────────
// Collections link to their category page; individual wallpapers open the
// lightbox popup (image + HTML description + 4K download). Per-image pages
// no longer exist — see app/[slug]/route.ts.
function ResultCard({ item, index, total }: { item: SearchResultItem; index: number; total: number }) {
  const devicePath =
    item.deviceType === "IPHONE"  ? "iphone"  :
    item.deviceType === "ANDROID" ? "android" :
    item.deviceType === "PC"      ? "pc"       : null;

  const deviceLabel =
    item.kind === "standalone" && item.deviceType
      ? item.deviceType.charAt(0) + item.deviceType.slice(1).toLowerCase()
      : null;

  const thumb = r2Url(item.thumbnail);

  const cardVisual = (
    <>
      <div className={`search-card-thumb ${item.bgClass ?? "p-bg-1"}`} style={{ position: "relative" }}>
        <Image
          src={thumb}
          alt={item.title}
          fill
          loading="lazy"
          style={{ objectFit: "cover" }}
          sizes="(max-width: 640px) 50vw, 200px"
        />
        {item.badge && (
          <span className={`product-badge badge-${item.badge.toLowerCase()}`}>
            {item.badge}
          </span>
        )}
        <div className="search-card-kind">
          {item.kind === "collection" ? (item.tag ?? "Collection") : (deviceLabel ?? "Standalone")}
        </div>
        <div className="search-card-num">
          {index + 1}<span style={{opacity:0.4}}>/{total}</span>
        </div>
      </div>
      <div className="search-card-info">
        <p className="search-card-title">{item.title}</p>
        {item.kind === "standalone" && item.tags && item.tags.length > 0 && (
          <div className="search-card-tags-row">
            {item.tags.slice(0, 3).map(tag => (
              <span key={tag} className="search-card-tag-pill">#{tag}</span>
            ))}
          </div>
        )}
        {item.kind === "collection" && item.category && (
          <div className="search-card-tags-row">
            <span className="search-card-tag-pill">{item.category}</span>
          </div>
        )}
      </div>
    </>
  );

  if (item.kind === "collection") {
    return (
      <Link href={`/collections/${item.slug}`} className="search-card">
        {cardVisual}
      </Link>
    );
  }

  const lbData: LightboxImage = {
    id: item.id,
    slug: item.slug,
    title: item.title,
    imageUrl: thumb,
    descriptionHtml: item.description ? sanitizeAdminHtml(item.description) : null,
    downloadHref: `/api/download/image/${item.id}`,
    altText: item.altText ?? item.title,
    deviceType: item.deviceType ?? null,
    collectionSlug: item.collectionSlug ?? null,
    collectionTitle: null,
  };

  return (
    <LightboxCard data={lbData} className="search-card" ariaLabel={`View ${item.title} wallpaper`}>
      {cardVisual}
    </LightboxCard>
  );
}

// ── Empty State ───────────────────────────────────────────────
const TRENDING = [
  { label: "iPhone",  href: "/iphone"  },
  { label: "Android", href: "/android" },
  { label: "PC",      href: "/pc"      },
];

function EmptyState({ query }: { query: string }) {
  return (
    <div className="search-empty">
 <p className="search-empty-glyph"></p>
      <h2 className="search-empty-heading">
        No answers found for <em>&ldquo;{query}&rdquo;</em>
      </h2>
      <p className="search-empty-sub">Try a different incantation, or explore:</p>
      <div className="search-empty-links">
        {TRENDING.map(({ label, href }) => (
          <Link key={label} href={href} className="search-empty-tag">
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}

// ── Category filter chips ─────────────────────────────────────
const CATEGORY_FILTERS = [
  { label: "All",                                                       value: ""        },
  { label: <><IphoneIcon size={14} /> iPhone</>,   value: "iphone"  },
  { label: <><AndroidIcon size={14} /> Android</>, value: "android" },
  { label: <><PcIcon size={14} /> PC</>,           value: "pc"      },
];

// ── Page ──────────────────────────────────────────────────────
export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; kind?: string }>;
}) {
  const { q: rawQ, page: rawPage, kind: rawKind } = await searchParams;
  const query      = rawQ?.trim() ?? "";
  const page       = Math.max(1, parseInt(rawPage ?? "1", 10) || 1);
  const kindFilter = rawKind ?? "";

  const { items: allResults, total } = query
    ? await searchWallpapers(query, page, PAGE_SIZE)
    : { items: [], total: 0 };

  // Filter by device/collection kind
  const results = kindFilter
    ? allResults.filter((r) => {
        if (kindFilter === "collection") return r.kind === "collection";
        if (kindFilter === "iphone")     return r.kind === "standalone" && r.deviceType === "IPHONE";
        if (kindFilter === "android")    return r.kind === "standalone" && r.deviceType === "ANDROID";
        if (kindFilter === "pc")         return r.kind === "standalone" && r.deviceType === "PC";
        return true;
      })
    : allResults;

  const hasResults = results.length > 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const baseUrl    = query ? `/search?q=${encodeURIComponent(query)}` : "/search";

  return (
    <main className="search-page">
      <LightboxProvider>

      <Breadcrumbs items={[
        { label: "Home", href: "/" },
        { label: "Search" },
      ]} />

      {/* Big live search bar */}
      <SearchPageClient initialQuery={query} />

      {/* Category filter chips — only when there's a query */}
      {query && (
        <div className="search-filter-bar">
          {CATEGORY_FILTERS.map(({ label, value }) => {
            const isActive = kindFilter === value;
            const href = value ? `${baseUrl}&kind=${value}` : baseUrl;
            return (
              <Link
                key={value}
                href={href}
                className={`search-filter-chip${isActive ? " active" : ""}`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      )}

      {/* Results header + X clear button */}
      <header className="search-header">
        <p className="search-header-label">THE Watch&apos;S Tower</p>
        {query ? (
          <div className="search-header-row">
            <h1 className="search-header-title">
              Results for{" "}
              <em className="search-query-em">&ldquo;{query}&rdquo;</em>
            </h1>
            <Link href="/search" className="search-clear-btn" aria-label="Clear search">
              Clear
            </Link>
          </div>
        ) : (
          <h1 className="search-header-title">Search Wallpapers</h1>
        )}
        {hasResults && (
          <p className="search-header-count">
            {results.length} vision{results.length !== 1 ? "s" : ""} surfaced
            {totalPages > 1 && ` — page ${page} of ${totalPages}`}
          </p>
        )}
      </header>

      {/* Main content */}
      <div className="search-body">
        <section className="search-results-col">
          {!query && (
            <p className="search-no-query">Type above to begin your search.</p>
          )}
          {query && !hasResults && <EmptyState query={query} />}
          {hasResults && (
            <div className="search-grid">
              {results.map((item, idx) => (
                <>
                  <ResultCard key={item.id} item={item} index={idx} total={results.length} />
                </>
              ))}
            </div>
          )}
          {hasResults && totalPages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              baseUrl={baseUrl}
            />
          )}
        </section>

      </div>

      </LightboxProvider>
    </main>
  );
}