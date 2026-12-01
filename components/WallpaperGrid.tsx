// components/WallpaperGrid.tsx
//
// The gallery used by /c/<slug> category pages: server-rendered first page
// + device filter chips + infinite scroll + the site-wide lightbox popup
// (phone mockup, admin HTML description, 4K download, prev/next).
//
// Descriptions hydrate lazily via /api/image-detail so pages stay light.

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import LightboxCard from "@/components/LightboxCard";
import LightboxProvider, { type LightboxImage } from "@/components/WallpaperLightbox";

export interface GridImage {
  id: string;
  slug: string;
  title: string;
  r2Key: string;
  deviceType: string | null;
}

interface Props {
  initialImages: GridImage[];
  initialTotal: number;
  cat: string;          // category key for /api/gallery
  initialDevice?: string;
  pageSize?: number;
}

const CDN = "https://assets.hauntedwallpapers.com";
const CDN_FALLBACK = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev";

const DEVICE_CHIPS = [
  { key: "", label: "All" },
  { key: "IPHONE", label: "iPhone" },
  { key: "ANDROID", label: "Android" },
  { key: "PC", label: "PC" },
];

function toLightbox(im: GridImage): LightboxImage {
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

export default function WallpaperGrid({
  initialImages,
  initialTotal,
  cat,
  initialDevice = "",
  pageSize = 48,
}: Props) {
  const [images, setImages] = useState<GridImage[]>(initialImages);
  const [total, setTotal]   = useState(initialTotal);
  const [page, setPage]     = useState(1);
  const [device, setDevice] = useState(initialDevice);
  const [loading, setLoading] = useState(false);
  const [done, setDone]     = useState(initialImages.length >= initialTotal);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const loadPage = useCallback(
    async (pageNo: number, dev: string, replace: boolean) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page: String(pageNo), limit: String(pageSize), cat });
        if (dev) params.set("device", dev);
        const res = await fetch(`/api/gallery?${params.toString()}`);
        if (!res.ok) throw new Error("bad response");
        const data = await res.json();
        const batch: GridImage[] = data.images ?? [];
        setImages(prev => (replace ? batch : [...prev, ...batch]));
        setTotal(data.total ?? 0);
        setDone(batch.length < pageSize);
        setPage(pageNo);
      } catch {
        setDone(true);
      } finally {
        setLoading(false);
      }
    },
    [cat, pageSize]
  );

  const onChip = useCallback(
    (key: string) => {
      setDevice(key);
      setDone(false);
      loadPage(1, key, true);
    },
    [loadPage]
  );

  const loadMore = useCallback(() => {
    if (loading || done) return;
    loadPage(page + 1, device, false);
  }, [loading, done, page, device, loadPage]);

  // Infinite scroll
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      entries => { if (entries[0]?.isIntersecting) loadMore(); },
      { rootMargin: "1200px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore]);

  const lightboxList = images.map(toLightbox);

  return (
    <LightboxProvider fetchDescription={fetchDescription}>
      <div className="wg">
        <div className="mk-devchips" role="tablist" aria-label="Filter by device">
          {DEVICE_CHIPS.map(d => (
            <button
              key={d.key}
              role="tab"
              aria-selected={device === d.key}
              className={`mk-devchip${device === d.key ? " mk-devchip--active" : ""}`}
              onClick={() => onChip(d.key)}
            >
              {d.label}
            </button>
          ))}
        </div>

        <p className="wg-count" aria-live="polite">
          {total.toLocaleString("en-US")} wallpapers{loading ? " · loading…" : ""}
        </p>

        {images.length === 0 && !loading ? (
          <p className="wg-empty">Nothing here yet — new drops land every week.</p>
        ) : (
          <div className="wg-grid">
            {images.map(im => (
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
                      el.src = `${CDN_FALLBACK}/${im.r2Key}`;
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
        {loading && <p className="wg-loading">Loading more wallpapers…</p>}
        {done && images.length > 0 && <p className="wg-end">That&apos;s every drop — check back soon.</p>}
      </div>
    </LightboxProvider>
  );
}
