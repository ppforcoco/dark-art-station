"use client";
// components/LightboxCard.tsx
//
// Client wrapper used by server-rendered grids (collection pages, search
// results) to turn a static card into a lightbox opener. Replaces the old
// <Link> to the per-image detail page — those pages are gone (410), the
// popup IS the detail view now.

import { useLightbox, type LightboxImage } from "./WallpaperLightbox";

interface LightboxCardProps {
  data: LightboxImage;
  className?: string;
  style?: React.CSSProperties;
  /** Rendered card content (phone mockup, image, label...) */
  children: React.ReactNode;
  ariaLabel?: string;
  /** Sibling images — enables prev/next navigation inside the popup. */
  list?: LightboxImage[];
}

export default function LightboxCard({
  data,
  className,
  style,
  children,
  ariaLabel,
  list,
}: LightboxCardProps) {
  const { open } = useLightbox();
  return (
    <div
      className={className}
      style={style}
      onClick={() => open(data, list)}
      role="button"
      tabIndex={0}
      aria-label={ariaLabel ?? `View ${data.title} wallpaper`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open(data);
        }
      }}
    >
      {children}
    </div>
  );
}
