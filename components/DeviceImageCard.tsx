// components/DeviceImageCard.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useLightbox, type LightboxImage } from "./WallpaperLightbox";
import { IphoneIcon } from "@/components/icons/DeviceIcons";

interface DeviceImageCardProps {
  /** Kept for backwards-compat — ignored when `lb` is provided. */
  href: string;
  src: string;
  alt: string;
  title: string;
  tags: string[];
  isAdult?: boolean;
  priority?: boolean;
  aspectRatio?: "9/16" | "16/9";
  sizes?: string;
  /** Optional offset (0-9) so adjacent cards don't start on the same color */
  glowOffset?: number;
  /** Whether this premium wallpaper is currently in its locked (vault) period */
  isLocked?: boolean;
  /** When provided, clicking the card opens the site-wide lightbox popup
   *  (image + HTML description + 4K download) instead of navigating. */
  lb?: LightboxImage;
  /** The full grid list — enables prev/next inside the popup. */
  lbList?: LightboxImage[];
}

function glowDelay(seed: string, offset = 0): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const seconds = ((hash % 80) / 10 + offset * 0.7) % 8;
  return `-${seconds.toFixed(1)}s`;
}

export default function DeviceImageCard({
  href,
  src,
  alt,
  title,
  tags,
  isAdult = false,
  priority = false,
  aspectRatio = "9/16",
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw",
  glowOffset = 0,
  isLocked = false,
  lb,
  lbList,
}: DeviceImageCardProps) {
  const [revealed,    setRevealed]    = useState(false);
  const [flipping,    setFlipping]    = useState(false);
  const [hovered,     setHovered]     = useState(false);
  const { open } = useLightbox();

  const delay = glowDelay(src, glowOffset);

  const glowStyle: React.CSSProperties = {
    animationName: "cardGlowRotate",
    animationDuration: hovered ? "4s" : "8s",
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
    animationDelay: delay,
    transition: "animation-duration 0.3s ease",
  };

  function handleReveal(e: React.MouseEvent) {
    e.preventDefault();
    setFlipping(true);
    setTimeout(() => {
      setRevealed(true);
      setFlipping(false);
    }, 320);
  }

  function handlePreview(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (lb) open(lb, lbList);
  }

  // ── Adult unrevealed ──────────────────────────────────────────────────────
  if (isAdult && !revealed) {
    return (
      <>
        <div
          className="dic-wrap"
          style={{
            aspectRatio: aspectRatio.replace("/", " / "),
            position: "relative",
            overflow: "hidden",
            backgroundColor: "#140a28",
            cursor: "pointer",
            ...glowStyle,
          }}
          onClick={handleReveal}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          role="button"
          aria-label="Tap to reveal mature content"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ")
              handleReveal(e as unknown as React.MouseEvent);
          }}
        >
          <Image
            src={src}
            alt=""
            fill
            loading="lazy"
            className="object-cover"
            style={{
              filter: "blur(20px) brightness(0.18)",
              transform: flipping ? "scale(1.2) rotateY(90deg)" : "scale(1.1)",
              transition: "transform 0.32s ease, filter 0.32s ease",
            }}
            sizes={sizes}
            aria-hidden="true"
          />
          <div
            style={{
              position: "absolute", inset: 0, zIndex: 5,
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              gap: "12px",
              opacity: flipping ? 0 : 1,
              transition: "opacity 0.18s ease",
            }}
          >
            <div style={{
              width: "50px", height: "50px",
              border: "2.5px solid currentColor",
              borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "var(--blood, #c81e8c)",
              animation: "adultPulse 2s ease-in-out infinite",
            }}>
              <span style={{
                fontFamily: "var(--font-space), monospace",
                fontWeight: 900, fontSize: "1rem",
              }}>16+</span>
            </div>
            <span style={{
              fontFamily: "var(--font-space), monospace",
              fontSize: "0.48rem",
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "#f6ecff",
              opacity: 0.8,
            }}>
              Tap to Reveal
            </span>
          </div>
        </div>
      </>
    );
  }


  // ── Normal card ───────────────────────────────────────────────────────────
  // When `lb` data is provided the card opens the lightbox popup (the
  // per-image detail pages no longer exist). Otherwise it stays a plain link.
  if (lb) {
    return (
      <div
        className="dic-wrap"
        style={{
          aspectRatio: aspectRatio.replace("/", " / "),
          display: "block",
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#140a28",
          cursor: "pointer",
          ...glowStyle,
        }}
        onClick={() => open(lb, lbList)}
        role="button"
        tabIndex={0}
        aria-label={`View ${title} wallpaper`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            open(lb, lbList);
          }
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <CardInner
          src={src} alt={alt} title={title} tags={tags}
          priority={priority} sizes={sizes} hovered={hovered}
          onPreview={handlePreview}
        />
      </div>
    );
  }

  return (
    <Link prefetch={false}
      href={href}
      className="dic-wrap"
      style={{
        aspectRatio: aspectRatio.replace("/", " / "),
        display: "block",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#140a28",
        ...glowStyle,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <CardInner
        src={src} alt={alt} title={title} tags={tags}
        priority={priority} sizes={sizes} hovered={hovered}
        onPreview={handlePreview}
      />
    </Link>
  );
}

// ── Shared card visuals (image + badges + hover overlay) ────────────────────
function CardInner({
  src,
  alt,
  title,
  tags,
  priority,
  sizes,
  hovered,
  onPreview,
}: {
  src: string;
  alt: string;
  title: string;
  tags: string[];
  priority: boolean;
  sizes: string;
  hovered: boolean;
  onPreview: (e: React.MouseEvent) => void;
}) {
  return (
    <>
      <Image
        src={src}
        alt={alt}
        fill
        loading={priority ? "eager" : "lazy"}
        priority={false}
        className="object-cover"
        sizes={sizes}
      />

      {/* ── Badge chips — derived from tags, no emojis ── */}
      {(() => {
        const BADGE_MAP: Record<string, { label: string; color: string; bg: string }> = {
          "badge-premium":   { label: "PREMIUM",   color: "#ffd23f", bg: "rgba(255,210,63,0.15)"  },
          "badge-trending":  { label: "TRENDING",  color: "#ff8c42", bg: "rgba(255,140,66,0.15)"  },
          "badge-hot":       { label: "HOT",       color: "#ff2e9e", bg: "rgba(255,46,158,0.15)"    },
          "badge-exclusive": { label: "EXCLUSIVE", color: "#9b59b6", bg: "rgba(155,89,182,0.15)"  },
          "badge-limited":   { label: "LIMITED",   color: "#e67e22", bg: "rgba(230,126,34,0.15)"  },
        };
        const found = tags.find(t => BADGE_MAP[t]);
        if (!found) return null;
        const { label, color, bg } = BADGE_MAP[found];
        return (
          <div style={{
            position: "absolute", top: "10px", left: "8px", zIndex: 10,
            background: bg,
            border: `1px solid ${color}`,
            color,
            fontSize: "0.42rem",
            fontFamily: "var(--font-space, monospace)",
            fontWeight: 700,
            padding: "2px 7px",
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            borderRadius: "2px",
            backdropFilter: "blur(4px)",
            pointerEvents: "none",
          }}>
            {label}
          </div>
        );
      })()}

      {/* Preview button — top-left on hover; opens the lightbox popup */}
      <button
        className="dic-preview-btn"
        onClick={onPreview}
        aria-label="Preview wallpaper"
        tabIndex={-1}
      >
        <IphoneIcon size={13} /> Preview
      </button>

      {/* Title overlay — bottom on hover */}
      <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(to top, rgba(5,5,5,0.92), transparent)",
          opacity: hovered ? 1 : 0,
          transition: "opacity 0.3s ease",
          display: "flex", alignItems: "flex-end",
          padding: "12px",
        }}>
          <p style={{ fontStyle: "italic", fontSize: "0.85rem", color: "#fff", lineHeight: 1.3, margin: 0 }}>{title}</p>
        </div>
    </>
  );
}