// middleware.ts
//
// Thin-content SEO cleanup: every "one wallpaper per URL" route was removed
// from the codebase. Deleting route folders alone would make Next.js serve a
// plain 404 — but 404 tells Google "might come back, keep checking", while
// 410 Gone tells it "intentionally and permanently gone, drop it from the
// index NOW". 410 is the correct signal and clears Search Console fastest.
//
// 410 rules here (exact / prefix patterns, no DB needed):
//   /collections/{collection}/{image}   → old per-image URLs
//   /iphone/{image}, /android/{image}   → old per-image URLs
//     (EXCEPT the four lock-screen / home-screen SEO landing pages — those
//      are main pages and stay live)
//   /pc/{image}                         → old per-image URLs
//   /characters, /residents, /sets (+/*)→ old haunted-brand niche pages
//   /all, /mood, /world/*, /top-100-*   → already removed earlier
//
// Root-level legacy image URLs (/{image-slug}) are handled by
// app/[slug]/route.ts (410 for images, 301 for rootSlug collections).

import { NextRequest, NextResponse } from "next/server";

const GONE_EXACT = new Set([
  "/all",
  "/mood",
  "/characters",
  "/residents",
  "/sets",
  "/top-100-amoled-wallpapers",
  "/top-100-horror-wallpapers",
  "/top-100-dark-fantasy-wallpapers",
]);

const GONE_PREFIXES = ["/world/", "/characters/", "/residents/", "/sets/"];

// Device landing pages that must SURVIVE the /{device}/{slug} 410 sweep —
// these are main category pages targeting the highest-volume queries.
const DEVICE_LANDING_KEEP = new Set([
  "lock-screen-wallpapers",
  "home-screen-wallpapers",
]);

function goneResponse(pathname: string): NextResponse {
  return new NextResponse(
    "<!DOCTYPE html><html><head><title>410 Gone</title></head>" +
      "<body style=\"font-family:sans-serif;text-align:center;padding:80px 20px;background:#f6f7f9;color:#10141c;\">" +
      "<h1 style=\"font-size:2rem;margin-bottom:8px;\">410 — This page is gone</h1>" +
      "<p style=\"color:#5d6472;\">This section was removed and won&rsquo;t be coming back. " +
      "<a href=\"/\" style=\"color:#2563eb;\">Head back to the homepage</a>.</p>" +
      "</body></html>",
    {
      status: 410,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    }
  );
}

// Clean URL migration: the old /c/<slug> category prefix and /avatars are gone.
const CATEGORY_SLUGS = new Set([
  "dark", "lock-screen", "amoled", "anime", "horror", "brawl-stars",
  "funny", "aesthetic", "gaming", "neon", "skulls", "animals",
]);

function movedResponse(req: NextRequest, location: string): NextResponse {
  return NextResponse.redirect(new URL(location, req.url), 301);
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // /c/<slug> → /<slug> (301 — the clean URLs rank now)
  if (pathname === "/c" || pathname.startsWith("/c/")) {
    const slug = pathname.slice(3).replace(/\/+$/, "");
    if (slug && CATEGORY_SLUGS.has(slug)) return movedResponse(req, `/${slug}`);
    return movedResponse(req, "/");
  }

  // /avatars → /pfp (301 — cleaner, matches "pfp" searches)
  if (pathname === "/avatars" || pathname.startsWith("/avatars/")) {
    const rest = pathname.slice("/avatars".length); // "" or "/discord-pfp"
    return movedResponse(req, `/pfp${rest}`);
  }

  // Random feature removed — send the old URLs home (301).
  if (pathname === "/random" || pathname === "/api/random-wallpaper") {
    return movedResponse(req, "/");
  }

  if (GONE_EXACT.has(pathname)) return goneResponse(pathname);

  const isGonePrefix =
    GONE_PREFIXES.some((p) => pathname.startsWith(p)) || pathname === "/world";
  if (isGonePrefix) return goneResponse(pathname);

  // /collections/{collection}/{image} → 410 (depth 3+)
  if (pathname === "/collections" || pathname.startsWith("/collections/")) {
    const depth = pathname.split("/").filter(Boolean).length;
    if (depth >= 3) return goneResponse(pathname);
    return NextResponse.next();
  }

  // /iphone|android|pc/{slug} → 410, except the lock/home-screen landers
  const deviceMatch = /^\/(iphone|android|pc)(\/|$)/.exec(pathname);
  if (deviceMatch) {
    const device = deviceMatch[1];
    const rest = pathname.slice(device.length + 2); // after "/{device}/"
    if (rest.length > 0) {
      const sub = rest.split("/")[0];
      if (
        (device === "iphone" || device === "android") &&
        DEVICE_LANDING_KEEP.has(sub)
      ) {
        return NextResponse.next();
      }
      return goneResponse(pathname);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/c",
    "/c/:path*",
    "/random",
    "/api/random-wallpaper",
    "/avatars",
    "/avatars/:path*",
    "/all",
    "/mood",
    "/world",
    "/world/:path*",
    "/top-100-amoled-wallpapers",
    "/top-100-horror-wallpapers",
    "/top-100-dark-fantasy-wallpapers",
    "/characters",
    "/characters/:path*",
    "/residents",
    "/residents/:path*",
    "/sets",
    "/sets/:path*",
    "/collections/:path*",
    "/iphone/:path*",
    "/android/:path*",
    "/pc/:path*",
  ],
};
