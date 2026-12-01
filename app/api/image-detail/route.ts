// app/api/image-detail/route.ts
//
// Public detail endpoint for lazy lightbox hydration. Given an image slug
// it returns the image plus its admin-written HTML description, sanitized
// with the same rules used everywhere admin HTML is rendered (script tags,
// inline event handlers and javascript:/data: URLs stripped — every other
// kind of HTML is allowed: <style>, <svg>, tables, grids, animations...).
//
// Used by galleries that load images in pages (infinite scroll) where the
// full description HTML is too heavy to embed for every card up-front.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sanitizeAdminHtml } from "@/lib/sanitize-html";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const slug = new URL(req.url).searchParams.get("slug") ?? "";
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
  }

  const image = await db.image.findUnique({
    where: { slug },
    select: {
      id: true, slug: true, title: true, description: true,
      altText: true, metaDescription: true, r2Key: true, highResKey: true,
      deviceType: true, tags: true, isAvatar: true, viewCount: true,
      collection: { select: { slug: true, title: true } },
    },
  });

  if (!image) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(
    {
      image: {
        id: image.id,
        slug: image.slug,
        title: image.title,
        altText: image.altText ?? image.title,
        metaDescription: image.metaDescription,
        deviceType: image.deviceType,
        tags: image.tags,
        isAvatar: image.isAvatar,
        r2Key: image.r2Key,
        highResKey: image.highResKey,
        collectionSlug: image.collection?.slug ?? null,
        collectionTitle: image.collection?.title ?? null,
        // Admin HTML, sanitised server-side — supports all safe HTML.
        descriptionHtml: sanitizeAdminHtml(image.description ?? ""),
        downloadUrl: `/api/download/image/${image.id}`,
      },
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    }
  );
}
