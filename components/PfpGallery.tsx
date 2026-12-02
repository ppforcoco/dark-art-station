// components/PfpGallery.tsx
//
// Square-card PFP grid used by /pfp and /pfp/<tag>. Server-fed (the page
// renders exactly one page of items), lightbox popup on click,
// Images render object-fit: contain inside a 1:1 card — never cropped.

"use client";

import LightboxCard from "@/components/LightboxCard";
import LightboxProvider, { type LightboxImage } from "@/components/WallpaperLightbox";

export interface PfpItem {
  id: string;
  slug: string;
  title: string;
  r2Key: string;
  deviceType: string | null;
}

const CDN = "https://assets.hauntedwallpapers.com";
const CDN_FALLBACK = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev";

function toLightbox(im: PfpItem): LightboxImage {
  return {
    id: im.id,
    slug: im.slug,
    title: im.title,
    imageUrl: `${CDN}/${im.r2Key}`,
    downloadHref: `/api/download/image/${im.id}`,
    altText: im.title,
    deviceType: im.deviceType,
    isAvatar: true,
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

export default function PfpGallery({
  items,
}: {
  items: PfpItem[];
}) {
  const list = items.map(toLightbox);

  return (
    <LightboxProvider fetchDescription={fetchDescription}>
      <div className="pf-grid">
        {items.map((im) => (
          <LightboxCard
            key={im.id}
            data={toLightbox(im)}
            list={list}
            className="pf-card"
            ariaLabel={`Open ${im.title}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="pf-img"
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
            <span className="pf-cap">{im.title}</span>
          </LightboxCard>
        ))}
      </div>
    </LightboxProvider>
  );
}
