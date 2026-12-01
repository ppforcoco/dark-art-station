"use client";
// components/WallpaperLightbox.tsx
//
// The site-wide wallpaper popup. Clicking any wallpaper card on any page
// (home hubs, collections, search) opens this overlay instead of navigating
// to a per-image detail page — those pages were removed for SEO (thin
// content), so this modal IS the detail view now.
//
// It shows:
//   - the wallpaper inside a phone-frame mockup (mobile) or full-bleed (PC)
//   - the admin-written HTML description (sanitized server-side, full HTML
//     support: styles, images, tables, svg, blockquotes...)
//   - a direct download button (/api/download/image/{id})
//   - prev / next navigation across the grid the card belongs to

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export type LightboxImage = {
  id: string;
  slug: string;
  title: string;
  /** Display URL of the wallpaper (public R2 thumbnail/webp). */
  imageUrl: string;
  /** Server-sanitized admin HTML description (already safe). */
  descriptionHtml?: string | null;
  /** Download endpoint — null when the wallpaper has no downloadable file. */
  downloadHref?: string | null;
  altText?: string | null;
  deviceType?: string | null; // IPHONE | ANDROID | PC
  /** Square avatars render in natural mode (no phone/PC frame, never cropped). */
  isAvatar?: boolean;
  collectionTitle?: string | null;
  collectionSlug?: string | null;
};

type LightboxContextValue = {
  open: (image: LightboxImage, list?: LightboxImage[]) => void;
  close: () => void;
};

const LightboxContext = createContext<LightboxContextValue | null>(null);

export function useLightbox(): LightboxContextValue {
  const ctx = useContext(LightboxContext);
  // Fail-soft: if a card renders outside a provider (shouldn't happen),
  // do nothing instead of crashing the page.
  return (
    ctx ?? {
      open: () => undefined,
      close: () => undefined,
    }
  );
}

export default function LightboxProvider({
  children,
  fetchDescription,
}: {
  children: React.ReactNode;
  /** Optional lazy hydrator for grids that don't embed descriptions
   *  (infinite-scroll galleries): fetches sanitized admin HTML on open. */
  fetchDescription?: (slug: string) => Promise<string | null>;
}) {
  const [current, setCurrent] = useState<LightboxImage | null>(null);
  const [list, setList] = useState<LightboxImage[] | null>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false); // for CSS transition

  const fetchRef = useRef(fetchDescription);
  fetchRef.current = fetchDescription;
  const descCache = useRef<Map<string, string | null>>(new Map());

  // Lazy-hydrate the admin HTML description when a card was opened without
  // one. Cached per slug; also patches the sibling list so prev/next keep
  // descriptions as the user navigates.
  useEffect(() => {
    const img = current;
    if (!img || img.descriptionHtml || !fetchRef.current) return;
    if (descCache.current.has(img.slug)) {
      const html = descCache.current.get(img.slug) ?? null;
      setCurrent((prev) =>
        prev && prev.slug === img.slug ? { ...prev, descriptionHtml: html } : prev
      );
      return;
    }
    let alive = true;
    fetchRef.current(img.slug)
      .then((html) => {
        if (!alive) return;
        descCache.current.set(img.slug, html);
        setCurrent((prev) =>
          prev && prev.slug === img.slug ? { ...prev, descriptionHtml: html } : prev
        );
        setList((prev) =>
          prev
            ? prev.map((x) => (x.slug === img.slug ? { ...x, descriptionHtml: html } : x))
            : prev
        );
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [current]);

  const open = useCallback((image: LightboxImage, imageList?: LightboxImage[]) => {
    if (imageList && imageList.length > 0) {
      const idx = Math.max(0, imageList.findIndex((i) => i.id === image.id));
      setList(imageList);
      setIndex(idx === -1 ? 0 : idx);
      setCurrent(imageList[idx === -1 ? 0 : idx]);
    } else {
      setList(null);
      setIndex(0);
      setCurrent(image);
    }
    setVisible(true);
  }, []);

  const close = useCallback(() => {
    setVisible(false);
    // keep `current` mounted during the fade-out, clear after
    window.setTimeout(() => setCurrent(null), 220);
  }, []);

  const go = useCallback(
    (dir: 1 | -1) => {
      if (!list || list.length < 2) return;
      setIndex((prev) => {
        const next = (prev + dir + list.length) % list.length;
        setCurrent(list[next]);
        return next;
      });
    },
    [list]
  );

  // ESC to close + arrow-key navigation + scroll lock
  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [current, close, go]);

  const value = useMemo(() => ({ open, close }), [open, close]);

  return (
    <LightboxContext.Provider value={value}>
      {children}
      {current && (
        <div
          className={`lb-overlay${visible ? " lb-overlay--open" : ""}`}
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
        >
          <div className="lb-panel" onClick={(e) => e.stopPropagation()}>
            {/* ── Preview side ─────────────────────────────────────────── */}
            <div className="lb-media">
              <div className="lb-media-count">
                {list && list.length > 1 ? `${index + 1} / ${list.length}` : "4K"}
              </div>
              {current.isAvatar ? (
                /* Square PFPs: show the full image, never crop it into a frame. */
                <div className="lb-natural">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={current.imageUrl}
                    alt={current.altText ?? current.title}
                    className="lb-natural__img"
                    loading="eager"
                  />
                </div>
              ) : (
                <div
                  className={
                    current.deviceType === "PC" ? "lb-frame lb-frame--pc" : "lb-frame lb-frame--mobile"
                  }
                >
                  {current.deviceType !== "PC" && (
                    <div className="lb-frame-notch" aria-hidden="true" />
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={current.imageUrl}
                    alt={current.altText ?? current.title}
                    className="lb-frame-img"
                    loading="eager"
                  />
                  <div className="lb-frame-glass" aria-hidden="true" />
                </div>
              )}

              {list && list.length > 1 && (
                <>
                  <button
                    type="button"
                    className="lb-nav lb-nav--prev"
                    aria-label="Previous wallpaper"
                    onClick={() => go(-1)}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="lb-nav lb-nav--next"
                    aria-label="Next wallpaper"
                    onClick={() => go(1)}
                  >
                    ›
                  </button>
                </>
              )}
            </div>

            {/* ── Info side ────────────────────────────────────────────── */}
            <div className="lb-info">
              <button
                type="button"
                className="lb-close"
                aria-label="Close"
                onClick={close}
              >&times;</button>

              <p className="lb-eyebrow">
                {current.deviceType
                  ? current.deviceType === "PC"
                    ? "Desktop · 4K"
                    : current.deviceType === "IPHONE"
                      ? "iPhone · 4K"
                      : "Android · 4K"
                  : "Wallpaper · 4K"}
                {current.collectionTitle ? "  ·  " : ""}
                {current.collectionSlug && current.collectionTitle ? (
                  <a
                    href={`/collections/${current.collectionSlug}`}
                    className="lb-collection-link"
                  >
                    {current.collectionTitle}
                  </a>
                ) : null}
              </p>

              <h3 className="lb-title">{current.title}</h3>

              {current.descriptionHtml ? (
                <div
                  className="lb-desc"
                  dangerouslySetInnerHTML={{ __html: current.descriptionHtml }}
                />
              ) : (
                <p className="lb-desc lb-desc--empty">
                  Tap download and set it as your lock screen or home
                  screen background.
                </p>
              )}

              <div className="lb-actions">
                {current.downloadHref && (
                  <a
                    href={current.downloadHref}
                    download
                    className="lb-download-btn"
                  >
                    ↓ Download 4K
                  </a>
                )}
                {current.collectionSlug && (
                  <a
                    href={`/collections/${current.collectionSlug}`}
                    className="lb-collection-btn"
                  >
                    View collection →
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </LightboxContext.Provider>
  );
}
