// components/HomeCategoryRows.tsx — v6 homepage.
//
// One slider row per category — EVERY category gets its own strip of
// wallpapers. Clicking a wallpaper opens the site-wide viewer (rebuilt
// popup: full image, filmstrip slider, swipe). This component owns the
// LightboxProvider for the homepage and receives its data fully
// server-rendered (no client fetching).

"use client";

import LightboxCard from "@/components/LightboxCard";
import LightboxProvider, { type LightboxImage } from "@/components/WallpaperLightbox";
import type { JSX } from "react";

export interface HomeSection {
  key: string;
  name: string;
  href: string;
  count: number;
  items: LightboxImage[];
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

export default function HomeCategoryRows({
  sections,
}: {
  sections: HomeSection[];
}): JSX.Element {
  return (
    <LightboxProvider fetchDescription={fetchDescription}>
      {sections.map((sec) => (
        <section key={sec.key} className="mk-row">
          <div className="mk-row__head">
            <h2 className="mk-row__title">
              {sec.name}
              <span>{sec.count.toLocaleString("en-US")} walls</span>
            </h2>
            <a href={sec.href} className="mk-row__all">
              See all →
            </a>
          </div>
          <div className="mk-row__strip">
            {sec.items.map((im) => (
              <LightboxCard
                key={im.id}
                data={im}
                list={sec.items}
                className="mk-row__item"
                ariaLabel={`Open ${im.title}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={im.imageUrl}
                  alt={im.altText ?? im.title}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
                <span className="mk-row__cap">{im.title}</span>
              </LightboxCard>
            ))}
          </div>
        </section>
      ))}
    </LightboxProvider>
  );
}
