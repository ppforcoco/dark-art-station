// app/api/gallery/route.ts
//
// Public API for the one-page wallpaper gallery (homepage + /avatars pfp
// gallery). Returns every non-adult image — standalone wallpapers AND
// images from published collections — paginated, with optional device,
// category-chip, collection and avatar filters.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Prisma, DeviceType } from "@prisma/client";
import { getCategory, ALL_KEY } from "@/lib/wallpaper-categories";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page       = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const limit      = Math.min(Math.max(1, parseInt(searchParams.get("limit") ?? "48", 10) || 48), 60);
  const device     = searchParams.get("device") ?? "";
  const catKey     = searchParams.get("cat") ?? ALL_KEY;
  const avatar     = searchParams.get("avatar") === "1";
  const collection = searchParams.get("collection") ?? "";

  const where: Prisma.ImageWhereInput = { isAdult: false };

  if (avatar) {
    where.isAvatar = true;
  }

  // Collection browsing (also fed by old /collections/<slug> deep links).
  if (collection && /^[a-z0-9-]+$/.test(collection)) {
    where.collection = { isPublished: true, slug: collection };
  }

  if (device && ["IPHONE", "ANDROID", "PC"].includes(device)) {
    where.deviceType = device as DeviceType;
  }

  const cat = getCategory(catKey);
  if (cat) {
    const or: Prisma.ImageWhereInput[] = [{ tags: { hasSome: cat.tags } }];
    if (cat.collectionSlugs?.length) {
      or.push({
        collection: { isPublished: true, slug: { in: cat.collectionSlugs } },
      });
    }
    if (cat.matchAvatars) {
      or.push({ isAvatar: true });
    }
    where.OR = or;
  } else if (!avatar) {
    // No category selected → everything public: standalone images plus
    // images from published collections (unpublished collections stay hidden).
    where.OR = [
      { collectionId: null },
      { collection: { isPublished: true } },
    ];
  }

  const skip = (page - 1) * limit;

  const [images, total] = await Promise.all([
    db.image.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      skip,
      take: limit,
      select: {
        id: true, slug: true, title: true, r2Key: true,
        deviceType: true, tags: true, isAvatar: true,
      },
    }),
    db.image.count({ where }),
  ]);

  return NextResponse.json(
    { images, total, page, pages: Math.ceil(total / limit) },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
      },
    }
  );
}
