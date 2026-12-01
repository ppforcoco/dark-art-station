"use client";
// components/IphoneImageGrid.tsx
//
// Renders a grid of wallpaper cards for iPhone / Android pages.
// Clicking a card opens the site-wide wallpaper LIGHTBOX (popup with the
// full HTML description + 4K download) — per-image detail pages were
// removed for SEO, so the popup is the detail view now.
//
// When isLockedGlobal=true, cards tagged "badge-premium" show a vault
// placeholder with a LIVE countdown instead of the real image.
// When isLockedGlobal=false, premium cards show normally with the badge + "GONE IN" countdown.

import Image from "next/image";
import { CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { useLightbox, type LightboxImage } from "./WallpaperLightbox";

// ─── Inline favorites helpers (no import to avoid circular deps) ──────────────
const FAV_KEY = "hw-favorites";
type FavItem = { slug: string; title: string; thumb: string; href: string; device?: string };
function getFavs(): FavItem[] {
  try { const r = localStorage.getItem(FAV_KEY); return r ? JSON.parse(r) : []; } catch { return []; }
}
function isFaved(slug: string) { return getFavs().some(f => f.slug === slug); }
function toggleFav(item: FavItem): boolean {
  const existing = getFavs();
  const idx = existing.findIndex(f => f.slug === item.slug);
  const updated = idx !== -1 ? existing.filter(f => f.slug !== item.slug) : [item, ...existing].slice(0, 200);
  try { localStorage.setItem(FAV_KEY, JSON.stringify(updated)); } catch {}
  window.dispatchEvent(new CustomEvent("hw-favorites-change", { detail: updated }));
  return idx === -1;
}



// ─── Heart button — self-contained, reads/writes localStorage ─────────────────
function HeartBtn({ slug, title, thumb, href, device }: FavItem) {
  const [saved, setSaved] = useState(false);
  const [pop, setPop] = useState(false);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    setSaved(isFaved(slug));
    const h = (e: Event) => {
      const list = (e as CustomEvent<FavItem[]>).detail;
      setSaved(list.some(f => f.slug === slug));
    };
    window.addEventListener("hw-favorites-change", h);
    return () => window.removeEventListener("hw-favorites-change", h);
  }, [slug]);

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const nowSaved = toggleFav({ slug, title, thumb, href, device });
    setSaved(nowSaved);
    if (nowSaved) { setPop(true); setTimeout(() => setPop(false), 300); }
  }, [slug, title, thumb, href, device]);

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={saved ? "Remove from favorites" : "Save to favorites"}
      style={{
        position: "absolute",
        top: 8,
        right: 8,
        zIndex: 20,
        width: 30,
        height: 30,
        borderRadius: "50%",
        border: saved ? "1px solid rgba(255,30,50,0.6)" : "1px solid rgba(255,255,255,0.18)",
        background: saved ? "rgba(255,46,158,0.85)" : "rgba(16,8,34,0.72)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        padding: 0,
        transform: pop ? "scale(1.3)" : "scale(1)",
        transition: "transform 0.15s ease, background 0.15s ease, border-color 0.15s ease",
        WebkitTapHighlightColor: "transparent",
        touchAction: "manipulation",
      }}
    >
      <svg
        viewBox="0 0 24 24"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={saved ? 0 : 1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ width: 14, height: 14, color: saved ? "#fff" : "rgba(255,255,255,0.8)", display: "block" }}
        aria-hidden="true"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </button>
  );
}

interface ImageItem {
  id: string;
  slug: string;
  title: string;
  src: string;
  viewCount?: number;
  tags: string[];
  isAdult?: boolean;
  /** Server-sanitized HTML description for the lightbox popup. */
  descHtml?: string | null;
  altText?: string | null;
  collectionSlug?: string | null;
  collectionTitle?: string | null;
}

interface IphoneImageGridProps {
  images: ImageItem[];
  hrefPrefix: string;
  altSuffix?: string;
  gridClassName?: string;
  gridStyle?: CSSProperties;
  priority?: boolean;
  priorityCount?: number;
  aspectRatio?: string;
  sizes?: string;
  insertAfter?: number;
  /** When true, premium cards show vault placeholder + "BACK IN" countdown */
  isLockedGlobal?: boolean;
  /** How many cards to show immediately without scrolling (default 6 on mobile) */
  initialCount?: number;
  /** How many cards to add per scroll batch (default 6) */
  batchSize?: number;
}

/* ── Sentinel — triggers next batch when it enters viewport ────────────── */
function LoadMoreSentinel({ onVisible }: { onVisible: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { onVisible(); obs.disconnect(); } },
      { rootMargin: "300px 0px", threshold: 0 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [onVisible]);
  return <div ref={ref} style={{ height: 1, gridColumn: "1/-1" }} />;
}

export default function IphoneImageGrid({
  images,
  hrefPrefix,
  altSuffix = "",
  gridClassName,
  gridStyle,
  priority = false,
  priorityCount = 6,
  aspectRatio = "9/16",
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw",
  insertAfter,
  isLockedGlobal = false,
  initialCount = 6,
  batchSize = 6,
}: IphoneImageGridProps) {
  const defaultGridClass = "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3";
  const { open } = useLightbox();

  // Default to false (desktop) — SSR has no screen size, so we assume desktop.
  // The useEffect immediately corrects to true on actual mobile devices after hydration.
  // This ensures PC always renders all images on first paint without waiting for an effect.
  const [isMobile, setIsMobile] = useState(false);
  const [visibleCount, setVisibleCount] = useState(initialCount);

  // On mobile, cap priority images to 2 max to avoid preload warnings and
  // too many eager network requests on slow connections.
  const effectivePriorityCount = isMobile ? Math.min(priorityCount, 2) : priorityCount;
  // Never use next/image priority (which injects <link rel="preload">) —
  // instead rely on loading="eager" for above-fold images only.
  const effectivePriority = false;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    setIsMobile(mq.matches);
    const h = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);

  const loadMore = useCallback(() => {
    setVisibleCount(c => Math.min(c + batchSize, images.length));
  }, [batchSize, images.length]);

  // How many to actually render — progressive on mobile, all on desktop
  const renderCount = isMobile ? visibleCount : images.length;

  const visibleImages = images.slice(0, renderCount);
  const hasMore = isMobile && renderCount < images.length;

  // Build the lightbox payload for a card, carrying the whole visible list
  // so the popup gets prev/next navigation across the grid.
  const openLightbox = useCallback(
    (img: ImageItem) => {
      const toLb = (i: ImageItem): LightboxImage => ({
        id: i.id,
        slug: i.slug,
        title: i.title,
        imageUrl: i.src,
        descriptionHtml: i.descHtml ?? null,
        downloadHref: `/api/download/image/${i.id}`,
        altText: i.altText ?? i.title,
        deviceType: hrefPrefix === "/pc"
          ? "PC"
          : hrefPrefix === "/android"
            ? "ANDROID"
            : "IPHONE",
        collectionSlug: i.collectionSlug ?? null,
        collectionTitle: i.collectionTitle ?? null,
      });
      open(toLb(img), visibleImages.map(toLb));
    },
    [open, visibleImages, hrefPrefix]
  );

  return (
    <div className={gridClassName ?? defaultGridClass} style={gridStyle}>
      {visibleImages.map((img, idx) => {
        const isPremium = img.tags.includes("badge-premium");
        const showVault = false;

        const cardStyle: CSSProperties = {
          position: "relative",
          display: "block",
          overflow: "hidden",
          borderRadius: "28px",
          backgroundColor: "#140a28",
          border: "1.5px solid rgba(224,224,224,0.10)",
          aspectRatio: "9/16",
          boxShadow: "0 20px 60px rgba(0,0,0,0.90), 0 0 28px rgba(224,224,224,0.07)",
          cursor: "pointer",
        };

        return (
            <div
              key={img.id}
              onClick={() => openLightbox(img)}
              role="button"
              tabIndex={0}
              aria-label={`View ${img.title} wallpaper`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openLightbox(img);
                }
              }}
              style={cardStyle}
            >
              {/* Dynamic Island notch — first 12 cards only */}
              {(
                <div style={{
                  position: "absolute",
                  top: "8px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: "35%",
                  height: "10px",
                  background: "#000",
                  borderRadius: "6px",
                  zIndex: 10,
                  pointerEvents: "none",
                }} />
              )}
              {/* Side buttons — first 12 cards only */}
              {(
                <>
                  <div style={{ position: "absolute", left: "-3px", top: "24%", width: "3px", height: "20px", background: "#222", borderRadius: "2px 0 0 2px", zIndex: 10, pointerEvents: "none" }} />
                  <div style={{ position: "absolute", left: "-3px", top: "37%", width: "3px", height: "20px", background: "#222", borderRadius: "2px 0 0 2px", zIndex: 10, pointerEvents: "none" }} />
                  <div style={{ position: "absolute", right: "-3px", top: "29%", width: "3px", height: "28px", background: "#222", borderRadius: "0 2px 2px 0", zIndex: 10, pointerEvents: "none" }} />
                </>
              )}
              {/* Glass gloss — first 12 cards only */}
              {(
                <div style={{
                  position: "absolute", inset: 0,
                  background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 50%)",
                  pointerEvents: "none",
                  zIndex: 8,
                  borderRadius: "28px",
                }} />
              )}
              {/* Home indicator — first 12 cards only */}
              {(
                <div style={{
                  position: "absolute", bottom: "6px", left: "50%",
                  transform: "translateX(-50%)",
                  width: "38px", height: "3px",
                  background: "rgba(255,255,255,0.28)",
                  borderRadius: "2px",
                  zIndex: 10,
                  pointerEvents: "none",
                }} />
              )}
              <Image
                src={img.src}
                alt={`${img.title}${altSuffix ? " — " + altSuffix : ""}`}
                fill
                className="object-cover"
                sizes={sizes}
                priority={effectivePriority}
                loading={idx < effectivePriorityCount ? "eager" : "lazy"}
              />

              {/* ── HEART / FAVORITE button — always visible top-right ── */}
              {!showVault && (
                <HeartBtn
                  slug={img.slug}
                  title={img.title}
                  thumb={img.src}
                  href={hrefPrefix}
                  device={hrefPrefix.replace("/", "")}
                />
              )}

              {/* ── PREMIUM badge ── */}
              {isPremium && (
                <span style={{
                  position: "absolute", top: 7, left: 7,
                  fontFamily: "var(--font-space, monospace)",
                  fontSize: "0.52rem", fontWeight: 700,
                  letterSpacing: "0.12em", textTransform: "uppercase",
                  color: "#190c30", background: "#ffd23f",
                  padding: "2px 6px", borderRadius: "2px",
                  zIndex: 10, pointerEvents: "none",
                }}>
                  PREMIUM
                </span>
              )}

            </div>
        );
      })}

      {/* ── Load-more sentinel — fires when user scrolls near bottom of loaded cards ── */}
      {hasMore && (
        <>
          <LoadMoreSentinel key={visibleCount} onVisible={loadMore} />
          {/* Ghost skeleton cards so the page doesn't jump */}
          {Array.from({ length: Math.min(batchSize, images.length - renderCount) }).map((_, i) => (
            <div
              key={`skel-${i}`}
              style={{
                aspectRatio,
                borderRadius: 8,
                background: "#0e0d1a",
                border: "1px solid rgba(255,255,255,0.04)",
                overflow: "hidden",
              }}
            >
              <div style={{
                width: "100%",
                height: "100%",
                background: "linear-gradient(90deg, #0c0a18 0px, rgba(255,255,255,0.03) 50%, #0c0a18 100%)",
                backgroundSize: "200% 100%",
              }} />
            </div>
          ))}
        </>
      )}
    </div>
  );
}