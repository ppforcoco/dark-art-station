// app/random/route.ts
//
// GET /random — picks a random wallpaper and redirects to its category page
// with ?open=<slug>, which auto-opens the lightbox on that exact image.
// A plain link (no client JS) so the Random button works everywhere.

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { CATEGORIES } from "@/lib/wallpaper-categories";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// PFP tag → dedicated page (checked in order).
const PFP_ROUTES: { tags: string[]; href: string }[] = [
  { tags: ["discord", "discord-pfp"], href: "/pfp/discord-pfp" },
  { tags: ["gaming-pfp"], href: "/pfp/gaming-pfp" },
  { tags: ["anime-pfp", "anime-girl-pfp"], href: "/pfp/anime-pfp" },
  { tags: ["dark-pfp", "black-pfp"], href: "/pfp/dark-pfp" },
];

function targetFor(img: {
  slug: string;
  tags: string[];
  isAvatar: boolean;
  collectionSlug: string | null;
}): string {
  const open = `?open=${encodeURIComponent(img.slug)}`;

  // 1. Wallpaper category — first category whose tags or collections match.
  for (const cat of CATEGORIES) {
    const tagHit = cat.tags.some((t) => img.tags.includes(t));
    const colHit = !!cat.collectionSlugs?.length && !!img.collectionSlug &&
      cat.collectionSlugs.includes(img.collectionSlug);
    if (tagHit || colHit) return `/${cat.slug}${open}`;
  }

  // 2. Avatars — dedicated PFP tag page, else the /pfp grid.
  if (img.isAvatar) {
    for (const r of PFP_ROUTES) {
      if (img.tags.some((t) => r.tags.includes(t))) return `${r.href}${open}`;
    }
    return `/pfp${open}`;
  }

  // 3. Collection page (grid with lightbox).
  if (img.collectionSlug) return `/collections/${img.collectionSlug}`;

  // 4. Fallback.
  return `/dark${open}`;
}

export async function GET() {
  try {
    const rows = await db.image.findMany({
      where: { isAdult: false },
      select: { slug: true, tags: true, isAvatar: true, collection: { select: { slug: true } } },
    });

    if (rows.length === 0) {
      return NextResponse.redirect(new URL("/dark", process.env.NEXT_PUBLIC_SITE_URL ?? "https://mr4kwalls.com"), 302);
    }

    const pick = rows[Math.floor(Math.random() * rows.length)];
    const href = targetFor({
      slug: pick.slug,
      tags: pick.tags,
      isAvatar: pick.isAvatar,
      collectionSlug: pick.collection?.slug ?? null,
    });

    const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mr4kwalls.com";
    return NextResponse.redirect(new URL(href, base), 302);
  } catch (err) {
    console.error("[RANDOM]", err);
    const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mr4kwalls.com";
    return NextResponse.redirect(new URL("/dark", base), 302);
  }
}
