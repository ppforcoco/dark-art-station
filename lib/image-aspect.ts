// lib/image-aspect.ts
//
// Real pixel dimensions for every wallpaper, generated from the R2
// thumbnails (scripts: dump-image-keys.cjs + gen-image-dims.py). The DB has
// no width/height and deploy never runs migrations, so the dims ship as this
// generated data file instead.
//
// Filters:
//   · PFP pages        → 1:1 squares ONLY (isSquare)
//   · PC / laptop      → 16:9-style landscape only (isDesktopLandscape)
//   · iPhone / Android → portrait (isPortrait; unknown dims pass — that
//     filter is a safety net, deviceType does the real work there)

import dims from "./image-dims.json";

const MAP = dims as unknown as Record<string, [number, number]>;

/** [w, h] or null when the thumbnail wasn't measurable. */
export function dimsOf(slug: string): [number, number] | null {
  return MAP[slug] ?? null;
}

export function aspectRatio(slug: string): number | null {
  const d = MAP[slug];
  if (!d || !d[1]) return null;
  return d[0] / d[1];
}

/** True 1:1 square (PFPs). Unknown dims are excluded — strict by design. */
export function isSquare(slug: string): boolean {
  const r = aspectRatio(slug);
  return r !== null && r >= 0.95 && r <= 1.05;
}

/** Desktop-usable landscape (16:9, 16:10, ultrawide). Strict: known only. */
export function isDesktopLandscape(slug: string): boolean {
  const r = aspectRatio(slug);
  return r !== null && r >= 1.5 && r <= 2.4;
}

/** Portrait (phone). Unknown dims pass — deviceType already gates these pages. */
export function isPortrait(slug: string): boolean {
  const r = aspectRatio(slug);
  return r === null || r <= 0.95;
}
