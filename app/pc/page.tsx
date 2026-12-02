// app/pc/page.tsx
import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { db, getPageContent } from "@/lib/db";
import { getPublicUrl } from "@/lib/r2";
import { sanitizeAdminHtml } from "@/lib/sanitize-html";
import Pagination from "@/components/Pagination";
import DeviceImageCard from "@/components/DeviceImageCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import AdminHtmlBlock from "@/components/AdminHtmlBlock";
import ProgressiveGrid from "@/components/ProgressiveGrid";
import LightboxProvider, { type LightboxImage } from "@/components/WallpaperLightbox";
import { isDesktopLandscape } from "@/lib/image-aspect";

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
    ? `Dark #${tag} Desktop Wallpapers 4K for PC (Free HD)${pageLabel} | MR4K WALLS`
    : `Dark Fantasy Wallpapers 4K for PC — Free HD Downloads | MR4K WALLS`;

  const description = tag
    ? `Dark desktop wallpapers tagged #${tag} in 4K. Dark fantasy PC backgrounds for 1080p, 1440p & 4K monitors.`
    : "Dark fantasy wallpapers for PC in 4K. Gothic, cyberpunk, cursed & cosmic horror desktop backgrounds — native 16:9 for 1080p to 4K monitors.";

  const canonical = `${siteUrl}/pc`;
  // Param URLs (?tag=, ?page=) must never be indexed — canonical to the clean URL.
  const noindex = Boolean(tag) || page > 1;

  // Pull a real, recent PC wallpaper to use as the social preview image —
  // without this, /pc had no og:image at all, so Google/Discord/Facebook
  // previews showed no thumbnail whatsoever.
  const DEFAULT_OG_IMAGE = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev/og-image.webp";
  let ogImage: string = DEFAULT_OG_IMAGE;
  try {
    const latest = await db.image.findFirst({
      where: { deviceType: "PC", isAdult: false },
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
      "dark fantasy wallpaper for pc", "desktop wallpaper 4k dark",
      "dark fantasy pc wallpaper", "cursed desktop wallpaper",
      "dark desktop backgrounds hd", "gothic wallpaper pc",
      "cyberpunk wallpaper 4k pc", "streetwear wallpaper pc",
      tag ?? "dark wallpapers",
    ].filter(Boolean),
    openGraph: {
      title, description, url: canonical, siteName: "MR4K WALLS", type: "website",
      images: [{ url: ogImage, width: 1920, height: 1080, alt: "Dark Desktop Wallpapers" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
    alternates: { canonical },
  };
}

export default async function PcPage({ searchParams }: PageProps) {
  const { tag, page: rawPage } = await searchParams;
  const page = Math.max(1, parseInt(rawPage ?? "1", 10) || 1);
  const skip = (page - 1) * PAGE_SIZE;

  const where = {
    collectionId: null,
    isAvatar: false,
    isAdult: false,
    deviceType: "PC" as const,
    ...(tag ? { tags: { has: tag } } : {}),
  };

  let images: Array<{ id: string; slug: string; title: string; r2Key: string; viewCount: number; tags: string[]; isAdult: boolean; description: string | null; altText: string | null }> = [];
  let total = 0;
  let pageContent = null;
  let dbError = false;
  let topTags: string[] = [];

  try {
    const allPc = await db.image.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: { id: true, slug: true, title: true, r2Key: true, viewCount: true, tags: true, isAdult: true, description: true, altText: true },
    });
    const content = await getPageContent("pc");

    // STRICT 16:9-style landscape only (dims from lib/image-dims.json) —
    // a portrait mislabel never lands on the desktop page.
    const landscape = allPc.filter((img) => isDesktopLandscape(img.slug));
    total = landscape.length;
    pageContent = content;
    images = landscape.slice(skip, skip + PAGE_SIZE);

    topTags = ["skeletons","minimal","dark-humor","gaming","cyberpunk","lofi","anime","dark-fantasy","gothic"];

  } catch (err) {
    console.error("[pc/page] DB error:", err);
    dbError = true;
  }

  // Lightbox payloads — the popup is the detail view now (per-image pages are 410).
  const lbList: LightboxImage[] = images.map((img) => ({
    id: img.id,
    slug: img.slug,
    title: img.title,
    imageUrl: getPublicUrl(img.r2Key),
    descriptionHtml: img.description ? sanitizeAdminHtml(img.description) : null,
    downloadHref: `/api/download/image/${img.id}`,
    altText: img.altText ?? img.title,
    deviceType: "PC",
    collectionSlug: null,
    collectionTitle: null,
  }));

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const baseUrl    = tag ? `/pc?tag=${encodeURIComponent(tag)}` : "/pc";

  return (
    <main className="min-h-screen" style={{ backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}>
      <LightboxProvider>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "PC Wallpapers" }]} />

      <section className="max-w-7xl mx-auto px-6 md:px-[60px] pt-10 pb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold leading-tight mb-6">
          {tag ? (
            <>Dark <span className="text-[#ffd23f] italic">#{tag}</span> Desktop Wallpapers for PC</>
          ) : (
            <>Dark PC <span className="text-[#ffd23f] italic">Wallpapers</span></>
          )}
          {page > 1 && <span className="text-[#5c4a8a] text-2xl"> — Page {page}</span>}
        </h1>

        {!tag && !pageContent?.body && !dbError && (
          <div className="device-page-intro">
            <p>
              Every wallpaper in this collection is built for desktop and widescreen monitors —
              native 16:9 landscape format, sized for 1080p, 1440p, and 4K displays without
              cropping or distortion. Images are generated at high resolution and downsampled
              cleanly, so edges stay sharp and shadows stay deep no matter how large your screen is.
            </p>
            <p>
              Dark desktop wallpapers hit differently on a large monitor. These are not phone
              wallpapers stretched to fill a screen — they are built wide, with composition and
              atmosphere designed for the horizontal canvas. Gothic architecture, cosmic horror,
              cyberpunk decay, dark fantasy — every piece is made to own your workspace.
            </p>
            <p>
              Every wallpaper downloads in full resolution. Right-click any image
              and save, or use the download button for the full-resolution file. Works on Windows,
              Mac, and Linux. New collections added regularly.
            </p>
            <div className="device-page-guide-link">
              <span>Need help setting it up?</span>
              <a href="/blog/the-dark-aesthetic-a-complete-guide-to-customizing-your-devices">Read our wallpaper guide →</a>
            </div>
          </div>
        )}

        {dbError && (
          <div style={{ padding: "20px", border: "1px solid rgba(255,46,158,0.3)", background: "rgba(255,46,158,0.05)", marginTop: "12px" }}>
            <p style={{ fontFamily: "var(--font-space, monospace)", fontSize: "0.7rem", color: "#ff2e9e", letterSpacing: "0.1em" }}>
 Could not load wallpapers — please try again in a moment.
            </p>
          </div>
        )}
      </section>

      {!tag && pageContent?.body && (
        <div className="w-full px-6 md:px-16 pb-8">
          <AdminHtmlBlock html={pageContent.body} />
        </div>
      )}

      {/* ── Category filter pills ── */}
      <div className="pc-tag-pills-wrap">
        <div className="pc-tag-pills">
          <Link href="/pc" className={`pc-tag-pill ${!tag ? "pc-tag-pill--active" : ""}`}>All</Link>
          {(() => {
            const visible = topTags;
            return visible.map((t) => (
              <Link key={t} href={`/pc?tag=${encodeURIComponent(t)}`}
                className={`pc-tag-pill ${tag === t ? "pc-tag-pill--active" : ""}`}>
                {t.charAt(0).toUpperCase() + t.slice(1).replace(/-/g, " ")}
              </Link>
            ));
          })()}
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-6 md:px-[60px] py-10">
        {!dbError && images.length === 0 ? (
          <div className="hw-coming-soon">
 <div className="hw-coming-soon__sigil"> </div>
            <div className="hw-coming-soon__bar" />
            <h2 className="hw-coming-soon__title">Coming Soon</h2>
            <p className="hw-coming-soon__sub">
              {tag ? `New wallpapers tagged #${tag} are on their way.` : "Dark art is brewing. Upload images from the admin panel to fill this page."}
            </p>
          </div>
        ) : !dbError ? (
          <>
            <p className="font-mono text-[0.6rem] tracking-[0.2em] uppercase text-[#5c4a8a] mb-6">
              — {total} wallpapers · page {page} of {totalPages}
            </p>
            <ProgressiveGrid
              gridClassName="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
              initialCount={4}
              batchSize={4}
              skeletonAspect="16/9"
            >
              {images.map((img, idx) => (
                <React.Fragment key={img.id}>
                  <DeviceImageCard
                    href={`/pc`}
                    lb={lbList[idx]}
                    lbList={lbList}
                    src={getPublicUrl(img.r2Key)}
                    alt={`${img.title} — dark PC desktop wallpaper`}
                    title={img.title}
                    tags={img.tags}
                    isAdult={img.isAdult}
                    priority={idx < 4}
                    aspectRatio="16/9"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  {idx === 3 && (
                    <div className="col-span-1 sm:col-span-2 lg:col-span-3 my-2" />
                  )}
                </React.Fragment>
              ))}
            </ProgressiveGrid>
            <Pagination currentPage={page} totalPages={totalPages} baseUrl={baseUrl} />
          </>
        ) : null}
      </section>

      <style>{`
        .hw-crosslink-btn {
          font-family: var(--font-space, monospace); font-size: 0.72rem; letter-spacing: 0.14em;
          text-transform: uppercase; color: #f3e8ff; text-decoration: none;
          border: 1px solid rgba(255,46,158,0.4); padding: 13px 26px;
          background: rgba(255,46,158,0.06); transition: all 0.25s ease;
          display: inline-flex; align-items: center; gap: 8px;
        }
        .hw-crosslink-btn:hover {
          border-color: rgba(255,46,158,0.8); background: rgba(255,46,158,0.13);
          color: #ffffff; box-shadow: 0 0 22px rgba(255,46,158,0.22);
        }
        .pc-tag-pills-wrap {
          background-color: var(--bg-primary, #190c30);
          padding: 0 clamp(24px, 5vw, 60px) 28px;
          max-width: 1280px;
          margin: 0 auto;
        }
        .pc-tag-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .pc-tag-pill {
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
        .pc-tag-pill:hover {
          border-color: rgba(255,46,158,0.6);
          color: #fff;
          background: rgba(255,46,158,0.08);
        }
        .pc-tag-pill--active {
          border-color: rgba(255,46,158,0.7);
          color: #fff;
          background: rgba(255,46,158,0.12);
          box-shadow: 0 0 14px rgba(255,46,158,0.15);
        }
      `}</style>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: tag ? `Dark #${tag} PC Wallpapers | MR4K Walls` : "Dark Desktop Wallpapers HD | MR4K Walls",
            url: tag ? `${process.env.NEXT_PUBLIC_SITE_URL}/pc?tag=${tag}` : `${process.env.NEXT_PUBLIC_SITE_URL}/pc`,
            numberOfItems: total,
            itemListElement: images.map((img, i) => ({
              "@type": "ListItem",
              position: skip + i + 1,
              name: img.title,
              image: getPublicUrl(img.r2Key),
            })),
          }),
        }}
      />
      </LightboxProvider>
    </main>
  );
}