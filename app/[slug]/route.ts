// app/[slug]/route.ts
//
// Root-level slug catch-all (route handler, not a page — it never renders
// indexable content anymore).
//
// What this used to be: every rootSlug collection AND every one of its
// images got its own full HTML page at mr4kwalls.com/{slug}. That produced
// thousands of thin one-wallpaper pages that Google indexed (10k pages vs
// ~2k actual wallpapers), so per-image pages are now permanently retired:
//
//   /{image-slug}            → 410 Gone        (drop from Google index fast)
//   /{rootSlug-collection}   → 301 → /collections/{slug}  (keep rankings,
//                              consolidate onto the category page)
//   anything else            → 404
//
// Static routes (/about, /iphone, /collections, /sitemap.xml, /robots.txt…)
// are matched by Next.js BEFORE this catch-all, so they are never affected.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mr4kwalls.com";

const GONE_HTML =
  `<!DOCTYPE html><html><head><title>410 Gone — MR4K Walls</title>` +
  `<meta name="robots" content="noindex"><link rel="canonical" href="${SITE_URL}"></head>` +
  `<body style="font-family:system-ui,sans-serif;text-align:center;padding:80px 20px;background:#0d0616;color:#ede4ff;">` +
  `<h1 style="font-size:2rem;margin-bottom:8px;">410 — This wallpaper page retired</h1>` +
  `<p style="color:#af98cf;">All wallpapers now live on one page. Browse everything on ` +
  `<a href="/collections" style="color:#ff2e9e;">the collections page</a>.</p>` +
  `</body></html>`;

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  try {
    // 1) Published rootSlug collection → 301 onto the canonical
    //    /collections/{slug} category page (preserves brawl-stars rankings).
    const collection = await db.collection.findUnique({
      where: { slug },
      select: { rootSlug: true, isPublished: true },
    });
    if (collection?.rootSlug && collection.isPublished) {
      return NextResponse.redirect(`${SITE_URL}/collections/${slug}`, 301);
    }

    // 2) Old per-image URL → 410 Gone. 410 (not 404) tells Google the page
    //    was intentionally removed, which de-indexes thin content fastest.
    const image = await db.image.findFirst({
      where: { slug },
      select: { id: true },
    });
    if (image) {
      return new NextResponse(GONE_HTML, {
        status: 410,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }
  } catch (err) {
    console.error("[[slug]/route] DB error:", err);
    // fail closed as 404 — never render fake content
  }

  return new NextResponse(null, { status: 404 });
}
