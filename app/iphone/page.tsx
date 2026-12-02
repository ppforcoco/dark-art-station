// app/iphone/page.tsx
import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { db, getPageContent } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { isPortrait } from "@/lib/image-aspect";
import { getPublicUrl } from "@/lib/r2";
import { sanitizeAdminHtml } from "@/lib/sanitize-html";
import Pagination from "@/components/Pagination";
import Breadcrumbs from "@/components/Breadcrumbs";
import AdminHtmlBlock from "@/components/AdminHtmlBlock";
import IphoneImageGrid from "@/components/IphoneImageGrid";
import ScreenStyleFilters from "@/components/ScreenStyleFilters";
import LightboxProvider from "@/components/WallpaperLightbox";

export const revalidate = 3600;


const PAGE_SIZE = 24;

interface PageProps {
  searchParams: Promise<{ tag?: string; page?: string }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { tag, page: rawPage } = await searchParams;
  const page      = Math.max(1, parseInt(rawPage ?? "1", 10) || 1);
  const pageLabel = page > 1 ? ` — Page ${page}` : "";
  const siteUrl   = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mr4kwalls.com";

  const title = tag
    ? `Dark #${tag} iPhone Wallpapers 4K (Free HD)${pageLabel} | MR4K WALLS`
    : `Dark iPhone Wallpapers 4K — Free HD Lock Screen Downloads | MR4K WALLS`;

  const description = tag
    ? `4K dark wallpapers for iPhone tagged #${tag}. HD lock screen & home screen backgrounds — tap to preview.`
    : "Dark iPhone wallpapers in 4K HD. Black AMOLED lock screen backgrounds, ghost, skull & anime art — portrait 9:16, Super Retina XDR ready.";

  const canonical = `${siteUrl}/iphone`;
  // Param URLs (?tag=, ?page=) must never be indexed — canonical to the clean URL.
  const noindex = Boolean(tag) || page > 1;

  // Pull a real, recent iPhone wallpaper to use as the social preview image —
  // without this, /iphone had no og:image at all, so Google/Discord/Facebook
  // previews showed no thumbnail whatsoever.
  const DEFAULT_OG_IMAGE = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev/og-image.webp";
  let ogImage: string = DEFAULT_OG_IMAGE;
  try {
    const latest = await db.image.findFirst({
      where: { deviceType: "IPHONE", isAdult: false },
      orderBy: { createdAt: "desc" },
      select: { r2Key: true },
    });
    if (latest) ogImage = getPublicUrl(latest.r2Key);
  } catch {
    // fall back silently to DEFAULT_OG_IMAGE
  }

  return {
    robots: noindex ? { index: false, follow: true } : undefined,
    title,
    description,
    keywords: [
      "dark iphone wallpaper 4k", "iphone lock screen dark wallpaper 4k",
      "black iphone wallpaper hd", "amoled wallpaper iphone",
      "iphone home screen wallpaper dark", "cool iphone wallpapers 4k",
      "iphone skeleton wallpaper", "iphone ghost wallpaper",
      tag ?? "dark wallpapers",
    ].filter(Boolean),
    openGraph: {
      title, description, url: canonical, siteName: "MR4K WALLS", type: "website",
      images: [{ url: ogImage, width: 1080, height: 1920, alt: "Dark iPhone Wallpapers" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
    alternates: { canonical },
  };
}

interface ImageItem {
  id: string;
  slug: string;
  title: string;
  src: string;
  viewCount: number;
  tags: string[];
  isAdult: boolean;
  descHtml: string | null;
  altText: string | null;
  collectionSlug: string | null;
  collectionTitle: string | null;
}

interface RawImageRow {
  id: string;
  slug: string;
  title: string;
  r2Key: string;
  viewCount: number;
  tags: string[];
  isAdult: boolean;
  description: string | null;
  altText: string | null;
  updatedAt: Date;
}

function toItem(img: RawImageRow): ImageItem {
  return {
    id: img.id, slug: img.slug, title: img.title,
    src: getPublicUrl(img.r2Key),
    viewCount: img.viewCount, tags: img.tags, isAdult: img.isAdult,
    descHtml: img.description ? sanitizeAdminHtml(img.description) : null,
    altText: img.altText ?? null,
    collectionSlug: null,
    collectionTitle: null,
  };
}

export default async function IphonePage({ searchParams }: PageProps) {
  const { tag, page: rawPage } = await searchParams;
  const page = Math.max(1, parseInt(rawPage ?? "1", 10) || 1);
  const skip = (page - 1) * PAGE_SIZE;
  const locked = false;

  const where = {
    collectionId: null,
    deviceType: "IPHONE" as const,
    isAvatar: false,
    isAdult: false,
    ...(tag ? {
      OR: [
        { tags: { has: tag } },
        { tags: { has: tag.toLowerCase() } },
        { tags: { has: tag.charAt(0).toUpperCase() + tag.slice(1).toLowerCase() } },
        { title: { contains: tag, mode: Prisma.QueryMode.insensitive } },
      ],
    } : {}),
  };

  let pinnedImages: ImageItem[] = [];
  let images: ImageItem[] = [];
  let total = 0;
  let pageContent = null;
  let dbError = false;

  try {
    const [pinnedRaw, imagesRaw, content] = await Promise.all([
      (!tag && page === 1)
        ? db.image.findMany({
            where: { collectionId: null, deviceType: "IPHONE", sortOrder: { lt: 0 } },
            orderBy: { sortOrder: "asc" },
            select: { id: true, slug: true, title: true, r2Key: true, viewCount: true, tags: true, isAdult: true, updatedAt: true, description: true, altText: true },
            take: 3,
          })
        : Promise.resolve([] as RawImageRow[]),
      db.image.findMany({
        where,
        orderBy: { createdAt: "desc" },
        select: { id: true, slug: true, title: true, r2Key: true, viewCount: true, tags: true, isAdult: true, updatedAt: true, description: true, altText: true },
      }),
      getPageContent("iphone"),
    ]);

    pinnedImages = pinnedRaw.map(toItem);

    // Portrait only — safety net over deviceType (dims from lib/image-dims.json).
    const portraitRows = imagesRaw.filter((im) => isPortrait(im.slug));

    total = portraitRows.length;
    images = portraitRows.slice(skip, skip + PAGE_SIZE).map(toItem);
    pageContent = content;
  } catch (err) {
    console.error("[iphone/page] DB error:", err);
    dbError = true;
  }

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const baseUrl    = tag ? `/iphone?tag=${encodeURIComponent(tag)}` : "/iphone";

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: tag ? `Dark #${tag} iPhone Wallpapers | MR4K Walls` : "Dark iPhone Wallpapers 4K HD | MR4K Walls",
    url: tag ? `${process.env.NEXT_PUBLIC_SITE_URL}/iphone?tag=${tag}` : `${process.env.NEXT_PUBLIC_SITE_URL}/iphone`,
    numberOfItems: total,
    itemListElement: images.map((img, i) => ({
      "@type": "ListItem",
      position: skip + i + 1,
      name: img.title,
      image: img.src,
    })),
  });

  return (
    <main className="min-h-screen" style={{ backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}>
      <LightboxProvider>
      <Breadcrumbs items={[
        { label: "Home", href: "/" },
        { label: "iPhone Wallpapers" },
      ]} />

      <section className="max-w-7xl mx-auto px-6 md:px-[60px] pt-10 pb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold leading-tight mb-6">
          {tag ? (
            <>Dark <span className="text-[#ffd23f] italic">#{tag}</span> Wallpapers for iPhone</>
          ) : pageContent?.title ? (
            <span dangerouslySetInnerHTML={{ __html: pageContent.title }} />
          ) : (
            <>Dark iPhone <span className="text-[#ffd23f] italic">Wallpapers</span></>
          )}
          {page > 1 && <span className="text-[#5c4a8a] text-2xl"> — Page {page}</span>}
        </h1>

        {!tag && !pageContent?.body && (
          <div className="device-page-intro">
            <p>
              Every wallpaper in this collection is designed specifically for iPhone screens —
              portrait 9:16 format, optimised for the Super Retina XDR display found on iPhone 12
              through iPhone 16. Images are generated at HD resolution and downsampled cleanly,
              so you get maximum sharpness without jagged edges or compression artefacts.
            </p>
            <p>
              Every wallpaper is available in HD.
              Tap any image to view it full-size and download directly to your Photos library.
              New collections drop regularly.
            </p>
            <div className="device-page-guide-link">
              <span>New to setting wallpapers?</span>
              <a href="/blog/the-dark-aesthetic-a-complete-guide-to-customizing-your-devices">Read our wallpaper guide →</a>
            </div>
          </div>
        )}
      </section>

      {/* ── Screen + Style filters ── */}
      <div className="hw-tag-pills-wrap">
        <ScreenStyleFilters rootPath="/iphone" currentPath="/iphone" currentTag={tag} />
      </div>

      {pinnedImages.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 md:px-[60px] pb-10">
          <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "20px" }}>
            <span style={{
              fontFamily: "var(--font-space, monospace)",
              fontSize: "0.58rem",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#ff2e9e",
              border: "1px solid rgba(255,46,158,0.5)",
              padding: "5px 12px",
              background: "rgba(255,46,158,0.08)",
              boxShadow: "0 0 12px rgba(255,46,158,0.15)",
 }}> Certified Heat</span>
            <div style={{ flex: 1, height: "1px", background: "linear-gradient(to right, rgba(255,46,158,0.35), transparent)" }} />
          </div>
          <IphoneImageGrid
            images={pinnedImages}
            hrefPrefix="/iphone"
            altSuffix="dark iPhone wallpaper HD"
            gridStyle={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", maxWidth: "480px" }}
            priorityCount={2}
            aspectRatio="9/16"
            sizes="(max-width: 640px) 33vw, 160px"
            isLockedGlobal={locked}
          />
        </section>
      )}

      <section className="max-w-7xl mx-auto px-6 md:px-[60px] py-10">
        {dbError ? (
          <div className="hw-coming-soon">
 <div className="hw-coming-soon__sigil"> </div>
            <div className="hw-coming-soon__bar" />
            <h2 className="hw-coming-soon__title">Something went wrong</h2>
            <p className="hw-coming-soon__sub">Could not load wallpapers. Please try again shortly.</p>
          </div>
        ) : images.length === 0 ? (
          <div className="hw-coming-soon">
 <div className="hw-coming-soon__sigil"> </div>
            <div className="hw-coming-soon__bar" />
            <h2 className="hw-coming-soon__title">Coming Soon</h2>
            <p className="hw-coming-soon__sub">
              {tag ? `New wallpapers tagged #${tag} are on their way.` : "Dark art is brewing. Upload images from the admin panel to fill this page."}
            </p>
          </div>
        ) : (
          <>
            <p className="font-mono text-[0.6rem] tracking-[0.2em] uppercase text-[#5c4a8a] mb-6">
              — {total} wallpapers · page {page} of {totalPages}
            </p>
            <IphoneImageGrid
              images={images}
              hrefPrefix="/iphone"
              altSuffix="dark iPhone wallpaper HD"
              gridClassName="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3"
              priorityCount={4}
              aspectRatio="9/16"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
              insertAfter={9}
              isLockedGlobal={locked}
              initialCount={6}
              batchSize={6}
            />
            <Pagination currentPage={page} totalPages={totalPages} baseUrl={baseUrl} />
          </>
        )}
      </section>

      {!tag && pageContent?.body && (
        <div className="w-full pb-8">
          <AdminHtmlBlock html={pageContent.body} />
        </div>
      )}

      <style>{`
        .hw-tag-pills-wrap {
          background-color: var(--bg-primary, #190c30);
          padding: 0 clamp(24px, 5vw, 60px) 28px;
          max-width: 1280px;
          margin: 0 auto;
        }
        .hw-tag-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .hw-tag-pill {
          font-family: var(--font-space, monospace);
          font-size: 0.58rem;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          text-decoration: none;
          color: rgba(237,228,255,0.65);
          border: 1px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.03);
          padding: 8px 18px;
          border-radius: 2px;
          transition: all 0.2s ease;
        }
        .hw-tag-pill:hover {
          border-color: rgba(255,46,158,0.6);
          color: #fff;
          background: rgba(255,46,158,0.08);
        }
        .hw-tag-pill--active {
          border-color: rgba(255,46,158,0.7);
          color: #fff;
          background: rgba(255,46,158,0.12);
          box-shadow: 0 0 14px rgba(255,46,158,0.15);
        }
        .hw-crosslink-btn {
          font-family: var(--font-space, monospace);
          font-size: 0.72rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #f3e8ff;
          text-decoration: none;
          border: 1px solid rgba(255,46,158,0.4);
          padding: 13px 26px;
          background: rgba(255,46,158,0.06);
          transition: all 0.25s ease;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .hw-crosslink-btn:hover {
          border-color: rgba(255,46,158,0.8);
          background: rgba(255,46,158,0.13);
          color: #ffffff;
          box-shadow: 0 0 22px rgba(255,46,158,0.22);
        }
      `}</style>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      </LightboxProvider>
    </main>
  );
}