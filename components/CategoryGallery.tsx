// components/CategoryGallery.tsx
//
// The grid on the clean category pages (/dark, /anime, ...). Fully
// server-fed: the page renders exactly PAGE_SIZE items — no client fetching,
// no infinite scroll. Clicking a card opens the site-wide lightbox popup.
//
// `openSlug` (from /random → /<slug>?open=...) auto-opens that image's
// lightbox on mount so the visitor actually lands on their random wallpaper.

"use client";

import { useEffect, useRef } from "react";
import LightboxCard from "@/components/LightboxCard";
import LightboxProvider, { type LightboxImage } from "@/components/WallpaperLightbox";
import type { GalleryImageData } from "@/lib/gallery-server";

const CDN = "https://assets.hauntedwallpapers.com";
const CDN_FALLBACK = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev";

function toLightbox(im: GalleryImageData): LightboxImage {
  return {
    id: im.id,
    slug: im.slug,
    title: im.title,
    imageUrl: `${CDN}/${im.r2Key}`,
    downloadHref: `/api/download/image/${im.id}`,
    altText: im.title,
    deviceType: im.deviceType,
    isAvatar: im.isAvatar,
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

export default function CategoryGallery({
  images,
  openSlug,
}: {
  images: GalleryImageData[];
  openSlug?: string;
}) {
  // Auto-open the ?open= image once after mount.
  const openedRef = useRef(false);
  useEffect(() => {
    if (openedRef.current || !openSlug) return;
    const el = document.querySelector<HTMLElement>(`[data-lb-slug="${CSS.escape(openSlug)}"]`);
    if (el) {
      openedRef.current = true;
      el.click();
    }
  }, [openSlug, images]);

  const lightboxList = images.map(toLightbox);

  return (
    <LightboxProvider fetchDescription={fetchDescription}>
      <div className="wg">
        {images.length === 0 ? (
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
                <span data-lb-slug={im.slug} style={{ display: "contents" }} aria-hidden="true" />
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
      </div>
    </LightboxProvider>
  );
}
