// components/OnePageGallery.tsx
//
// The one-page wallpaper gallery: SSR first page + client-side category
// chips + infinite scroll. Cards open the site-wide WallpaperLightbox
// (phone mockup + admin HTML description + 4K download) — the popup IS the
// detail view; there are no per-image pages to navigate to.
//
// Descriptions are NOT embedded per card (too heavy for 1.6k+ images).
// LightboxProvider's fetchDescription hydrates them on open via
// /api/image-detail (server-sanitized).

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import LightboxCard from "@/components/LightboxCard";
import LightboxProvider, { type LightboxImage } from "@/components/WallpaperLightbox";
import { PFP_CATEGORIES, GALLERY_CATEGORIES } from "@/lib/wallpaper-categories";

export interface GalleryImageData {
  id: string;
  slug: string;
  title: string;
  r2Key: string;
  deviceType: string | null;
  tags: string[];
  isAvatar: boolean;
}

interface Props {
  initialImages: GalleryImageData[];
  initialTotal: number;
  variant?: "gallery" | "pfp";
  device?: string;
  avatarOnly?: boolean;
  pageSize?: number;
}

const CDN = "https://assets.hauntedwallpapers.com";
const FALLBACK_CDN = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev";

function toLightbox(im: GalleryImageData): LightboxImage {
  return {
    id: im.id,
    slug: im.slug,
    title: im.title,
    imageUrl: `${CDN}/${im.r2Key}`,
    downloadHref: `/api/download/image/${im.id}`,
    altText: im.title,
    deviceType: im.deviceType,
  };
}

async function fetchDescription(slug: string): Promise<string | null> {
  try {
    const res = await fetch(`/api/image-detail?slug=${encodeURIComponent(slug)}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data?.image?.descriptionHtml ?? null;
  } catch {
    return null;
  }
}

export default function OnePageGallery({
  initialImages,
  initialTotal,
  variant = "gallery",
  device,
  avatarOnly = false,
  pageSize = 48,
}: Props) {
  const chipDefs = variant === "pfp" ? PFP_CATEGORIES : GALLERY_CATEGORIES;

  const [images, setImages] = useState<GalleryImageData[]>(initialImages);
  const [total, setTotal]   = useState(initialTotal);
  const [page, setPage]     = useState(1);
  const [cat, setCat]       = useState<string>("all");
  const [collection, setCollection] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [done, setDone]     = useState(initialImages.length >= initialTotal);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // ── Deep links: /?w=<slug> pre-open nothing (popup opens via card click);
  // /?collection=<slug> filters the gallery to that collection. ────────────────
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const pfp = sp.get("pfp");
    if (pfp && chipDefs.some((c) => c.key === pfp)) setCat(pfp);
    const coll = sp.get("collection");
    if (coll && /^[a-z0-9-]+$/.test(coll)) setCollection(coll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadPage = useCallback(
    async (pageNo: number, catKey: string, replace: boolean, collKey = "") => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page: String(pageNo), limit: String(pageSize) });
        if (catKey && catKey !== "all") params.set("cat", catKey);
        if (device) params.set("device", device);
        if (avatarOnly) params.set("avatar", "1");
        if (collKey) params.set("collection", collKey);
        const res = await fetch(`/api/gallery?${params.toString()}`);
        if (!res.ok) throw new Error("bad response");
        const data = await res.json();
        const batch: GalleryImageData[] = data.images ?? [];
        setImages((prev) => (replace ? batch : [...prev, ...batch]));
        setTotal(data.total ?? 0);
        setDone(batch.length < pageSize);
        setPage(pageNo);
      } catch {
        setDone(true);
      } finally {
        setLoading(false);
      }
    },
    [device, avatarOnly, pageSize]
  );

  const onChip = useCallback(
    (key: string) => {
      setCat(key);
      setCollection("");
      setDone(false);
      loadPage(1, key, true);
    },
    [loadPage]
  );

  const loadMore = useCallback(() => {
    if (loading || done) return;
    loadPage(page + 1, cat, false, collection);
  }, [loading, done, page, cat, collection, loadPage]);

  // Collection deep link (old /collections/<slug> URLs land here).
  useEffect(() => {
    if (collection) loadPage(1, "all", true, collection);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collection]);

  // ── Infinite scroll ─────────────────────────────────────────────────────────
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: "1200px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore]);

  const lightboxList = images.map(toLightbox);

  return (
    <LightboxProvider fetchDescription={fetchDescription}>
      <div className="wg">
        <div className="wg-chips" role="tablist" aria-label="Wallpaper categories">
          {chipDefs.map((c) => (
            <button
              key={c.key}
              role="tab"
              aria-selected={cat === c.key}
              className={`wg-chip${cat === c.key ? " wg-chip--active" : ""}`}
              onClick={() => onChip(c.key)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <p className="wg-count" aria-live="polite">
          {total.toLocaleString("en-US")} {avatarOnly ? "PFPs" : "wallpapers"}
          {loading ? " · loading…" : ""}
        </p>

        {images.length === 0 && !loading ? (
          <p className="wg-empty">Nothing here yet — new drops land every week.</p>
        ) : (
          <div className="wg-grid">
            {images.map((im) => (
              <LightboxCard
                key={im.id}
                data={toLightbox(im)}
                list={lightboxList}
                className="wg-card"
                ariaLabel={`Open ${im.title}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="wg-img"
                  src={`${CDN}/${im.r2Key}`}
                  onError={(e) => {
                    const el = e.currentTarget;
                    if (!el.dataset.fallback) {
                      el.dataset.fallback = "1";
                      el.src = `${FALLBACK_CDN}/${im.r2Key}`;
                    }
                  }}
                  alt={im.title}
                  loading="lazy"
                  decoding="async"
                />
                <span className="wg-cap">{im.title}</span>
              </LightboxCard>
            ))}
          </div>
        )}

        <div ref={sentinelRef} className="wg-sentinel" aria-hidden="true" />
        {loading && <p className="wg-loading">Loading more…</p>}
        {done && images.length > 0 && (
          <p className="wg-end">That&apos;s every drop — check back soon ✦</p>
        )}
      </div>
    </LightboxProvider>
  );
}
