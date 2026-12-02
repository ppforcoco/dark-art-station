// app/android/page.tsx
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
import IphoneImageGrid from "@/components/IphoneImageGrid";
import ScreenStyleFilters from "@/components/ScreenStyleFilters";
import AdminHtmlBlock from "@/components/AdminHtmlBlock";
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
    ? `Dark #${tag} Android Wallpapers 4K (Free HD)${pageLabel} | MR4K WALLS`
    : `Black Android Wallpapers 4K — Free AMOLED Lock Screen Downloads | MR4K WALLS`;

  const description = tag
    ? `4K dark wallpapers for Android tagged #${tag}. Black AMOLED lock screen & home screen backgrounds for Samsung, Pixel & OnePlus.`
    : "Black Android wallpapers in 4K — AMOLED lock screen backgrounds with deep blacks and zero battery drain. Dark, gangster, ghost & anime art for Samsung, Pixel, OnePlus.";

  const canonical = `${siteUrl}/android`;
  // Param URLs (?tag=, ?page=) must never be indexed — canonical to the clean URL.
  const noindex = Boolean(tag) || page > 1;

  // Pull a real, recent Android wallpaper to use as the social preview image —
  // without this, /android had no og:image at all, so previews showed nothing.
  const DEFAULT_OG_IMAGE = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev/og-image.webp";
  let ogImage: string = DEFAULT_OG_IMAGE;
  try {
    const latest = await db.image.findFirst({
      where: { deviceType: "ANDROID", isAdult: false },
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
      "black android lock screen wallpaper", "dark wallpapers 4k for android",
      "android wallpaper 4k", "amoled pure black wallpaper 4k",
      "dark android wallpaper hd", "black wallpaper 4k android",
      "android home screen wallpaper dark", "ultra hd android dark wallpaper",
      tag ?? "dark wallpapers",
    ].filter(Boolean),
    openGraph: {
      title, description, url: canonical, siteName: "MR4K WALLS", type: "website",
      images: [{ url: ogImage, width: 1080, height: 1920, alt: "Dark Android Wallpapers" }],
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

export default async function AndroidPage({ searchParams }: PageProps) {
  const { tag, page: rawPage } = await searchParams;
  const page = Math.max(1, parseInt(rawPage ?? "1", 10) || 1);
  const skip = (page - 1) * PAGE_SIZE;
  const locked = false;

  const where = {
    collectionId: null,
    isAdult: false,
    deviceType: "ANDROID" as const,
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
            where: { collectionId: null, deviceType: "ANDROID", isAdult: false, sortOrder: { lt: 0 } },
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
      getPageContent("android"),
    ]);

    pinnedImages = pinnedRaw.map(toItem);

    // Portrait only — safety net over deviceType (dims from lib/image-dims.json).
    const portraitRows = imagesRaw.filter((im) => isPortrait(im.slug));

    total = portraitRows.length;
    images = portraitRows.slice(skip, skip + PAGE_SIZE).map(toItem);
    pageContent = content;
  } catch (err) {
    console.error("[android/page] DB error:", err);
    dbError = true;
  }

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const baseUrl    = tag ? `/android?tag=${encodeURIComponent(tag)}` : "/android";

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: tag ? `Dark #${tag} Android Wallpapers | MR4K Walls` : "Dark Android Wallpapers HD | MR4K Walls",
    url: tag ? `${process.env.NEXT_PUBLIC_SITE_URL}/android?tag=${tag}` : `${process.env.NEXT_PUBLIC_SITE_URL}/android`,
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
        { label: "Android Wallpapers" },
      ]} />

      <section className="max-w-7xl mx-auto px-6 md:px-[60px] pt-10 pb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold leading-tight mb-6">
          {tag ? (
            <>Dark <span className="text-[#ffd23f] italic">#{tag}</span> Wallpapers for Android</>
          ) : pageContent?.title ? (
            <span dangerouslySetInnerHTML={{ __html: pageContent.title }} />
          ) : (
            <>Dark Android <span className="text-[#ffd23f] italic">Wallpapers</span></>
          )}
          {page > 1 && <span className="text-[#5c4a8a] text-2xl"> — Page {page}</span>}
        </h1>

        {!tag && !pageContent?.body && (
          <div className="device-page-intro">
            <p>
              All Android wallpapers here are portrait 9:16 format, sized for modern flagship
              screens including Samsung Galaxy, Google Pixel, OnePlus, and Xiaomi devices.
              AMOLED-optimised: near-black backgrounds let your OLED screen turn pixels completely
              off, extending battery life while looking dramatically better.
            </p>
            <p>
              Download is instant — tap any image, tap download, and it saves directly to your
              gallery, updated weekly.
            </p>
            <div className="device-page-guide-link">
              <span>Need help setting it up?</span>
              <a href="/blog/the-dark-aesthetic-a-complete-guide-to-customizing-your-devices">Read our wallpaper guide →</a>
            </div>
          </div>
        )}
      </section>

      {/* ── Screen + Style filters ── */}
      <div className="hw-tag-pills-wrap">
        <ScreenStyleFilters rootPath="/android" currentPath="/android" currentTag={tag} />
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
            hrefPrefix="/android"
            altSuffix="dark Android wallpaper HD"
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
              hrefPrefix="/android"
              altSuffix="dark Android wallpaper HD"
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

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      </LightboxProvider>
    </main>
  );
}