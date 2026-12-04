"use client";
// components/WallpaperLightbox.tsx — REBUILT FROM SCRATCH (v6).
//
// The site-wide wallpaper viewer. Same provider API as before (LightboxProvider
// / useLightbox / LightboxImage), so every gallery on the site keeps working
// — but the popup itself is brand new:
//
//   · the image is ALWAYS shown in full with object-fit: contain — nothing is
//     ever cropped, squeezed or forced into a phone/desktop frame
//   · a filmstrip slider along the bottom: every image in the current list,
//     natural aspect ratios, click to jump, active thumb highlighted and
//     auto-scrolled into view
//   · prev / next arrows, touch swipe, arrow keys, counter "n / total"
//   · admin HTML description (lazy-hydrated), Download 4K, collection link
//   · dark "viewing room" in BOTH themes (images pop on near-black), glass
//     accents that follow the active theme
//
// Old per-image detail pages stay removed for SEO.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import BirthdayComments from "./BirthdayComments";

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
  /** Square avatars render in natural mode (never cropped). */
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
  // Fail-soft: a card rendered outside a provider must not crash the page.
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
  /** Lazy hydrator for grids that don't embed descriptions. */
  fetchDescription?: (slug: string) => Promise<string | null>;
}) {
  const [current, setCurrent] = useState<LightboxImage | null>(null);
  const [list, setList] = useState<LightboxImage[] | null>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false); // CSS transition

  const fetchRef = useRef(fetchDescription);
  fetchRef.current = fetchDescription;
  const descCache = useRef<Map<string, string | null>>(new Map());

  // Lazy-hydrate the admin HTML description when a card was opened without
  // one. Cached per slug; also patches the sibling list so the filmstrip
  // keeps descriptions as the user slides through.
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
    // keep the image mounted during the fade-out, clear after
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

  const jumpTo = useCallback(
    (i: number) => {
      if (!list || i < 0 || i >= list.length) return;
      setIndex(i);
      setCurrent(list[i]);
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

  // Preload the neighbours so sliding feels instant.
  useEffect(() => {
    if (!list || !current) return;
    [1, -1].forEach((d) => {
      const n = list[(index + d + list.length) % list.length];
      if (n) {
        const im = new Image();
        im.src = n.imageUrl;
      }
    });
  }, [list, index, current]);

  // Touch swipe on the stage.
  const touchX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? 0) - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 42) go(dx < 0 ? 1 : -1);
  };

  // Keep the active filmstrip thumb in view.
  const stripRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!stripRef.current || !list) return;
    const el = stripRef.current.querySelector<HTMLElement>(`[data-wv-idx="${index}"]`);
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [index, list]);

  const deviceLabel = current
    ? current.deviceType === "PC"
      ? "Desktop · 4K"
      : current.deviceType === "IPHONE"
        ? "iPhone · 4K"
        : current.deviceType === "ANDROID"
          ? "Android · 4K"
          : "Wallpaper · 4K"
    : "";

  const value = useMemo(() => ({ open, close }), [open, close]);

  return (
    <LightboxContext.Provider value={value}>
      {children}
      {current && (
        <div
          className={`wv-overlay${visible ? " wv-overlay--open" : ""}`}
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
        >
          <div className="wv-panel" onClick={(e) => e.stopPropagation()}>

            {/* ── Stage: the wallpaper, full image, never cropped ── */}
            <div className="wv-stage-wrap">
              <div
                className="wv-stage"
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
              >
                <span className="wv-count">
                  {list && list.length > 1 ? `${index + 1} / ${list.length}` : "4K"}
                </span>
                <button
                  type="button"
                  className="wv-close"
                  aria-label="Close viewer"
                  onClick={close}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>

                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={current.slug}
                  src={current.imageUrl}
                  alt={current.altText ?? current.title}
                  className="wv-img"
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />

                {list && list.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="wv-arrow wv-arrow--prev"
                      aria-label="Previous wallpaper"
                      onClick={() => go(-1)}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m15 18-6-6 6-6" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className="wv-arrow wv-arrow--next"
                      aria-label="Next wallpaper"
                      onClick={() => go(1)}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </button>
                  </>
                )}
              </div>

              {/* ── Filmstrip slider: natural aspect thumbs, snap scroll ── */}
              {list && list.length > 1 && (
                <div className="wv-strip" ref={stripRef} aria-label="All wallpapers in this gallery">
                  {list.map((im, i) => (
                    <button
                      key={im.id}
                      type="button"
                      data-wv-idx={i}
                      className={`wv-thumb${i === index ? " wv-thumb--on" : ""}`}
                      aria-label={`View ${im.title}`}
                      aria-current={i === index ? "true" : undefined}
                      onClick={() => jumpTo(i)}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={im.imageUrl} alt="" loading="lazy" decoding="async" draggable={false} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ── Info side ── */}
            <div className="wv-info">
              <p className="wv-eyebrow">
                {deviceLabel}
                {current.collectionSlug && current.collectionTitle ? "  ·  " : ""}
                {current.collectionSlug && current.collectionTitle ? (
                  <a href={`/collections/${current.collectionSlug}`} className="wv-collection-link">
                    {current.collectionTitle}
                  </a>
                ) : null}
              </p>

              <h3 className="wv-title">{current.title}</h3>

              {current.descriptionHtml ? (
                <div
                  className="wv-desc"
                  dangerouslySetInnerHTML={{ __html: current.descriptionHtml }}
                />
              ) : (
                <p className="wv-desc wv-desc--empty">
                  Tap download and set it as your lock screen or home screen
                  background.
                </p>
              )}

              <div className="wv-actions">
                {current.downloadHref && (
                  <a href={current.downloadHref} download className="wv-download">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                    </svg>
                    Download 4K
                  </a>
                )}
                {current.collectionSlug && (
                  <a href={`/collections/${current.collectionSlug}`} className="wv-view-collection">
                    View collection →
                  </a>
                )}
              </div>

              {/* Comment section — per-image opt-in; renders nothing when the
                  wallpaper has comments disabled (checked via the API). */}
              <BirthdayComments
                key={current.id}
                imageId={current.id}
                imageTitle={current.title}
              />
            </div>

          </div>
        </div>
      )}
    </LightboxContext.Provider>
  );
}
