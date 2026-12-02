// lib/gallery-server.ts
//
// Server-side first-page fetch for the one-page gallery. Mirrors the filters
// of /api/gallery exactly so the SSR page and the client-side pagination
// never disagree about what's on page 1.

import { db } from "@/lib/db";
import { Prisma, DeviceType } from "@prisma/client";
import { getCategory, ALL_KEY, type WgCategory } from "@/lib/wallpaper-categories";
import { isSquare } from "@/lib/image-aspect";

export interface GalleryImageData {
  id: string;
  slug: string;
  title: string;
  r2Key: string;
  altText: string | null;
  deviceType: string | null;
  tags: string[];
  isAvatar: boolean;
}

const GALLERY_SELECT = {
  id: true, slug: true, title: true, r2Key: true, altText: true,
  deviceType: true, tags: true, isAvatar: true,
} as const;

/** Server-paged category query for the clean /<slug> URLs (no client fetching). */
export async function fetchCategoryPage(
  cat: WgCategory,
  page = 1,
  pageSize = 24
): Promise<{ images: GalleryImageData[]; total: number }> {
  const where: Prisma.ImageWhereInput = {
    isAdult: false,
    OR: [
      { tags: { hasSome: cat.tags } },
      ...(cat.collectionSlugs?.length
        ? [{ collection: { isPublished: true, slug: { in: cat.collectionSlugs } } }]
        : []),
      ...(cat.matchAvatars ? [{ isAvatar: true }] : []),
    ],
  };

  const [images, total] = await Promise.all([
    db.image.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: GALLERY_SELECT,
    }),
    db.image.count({ where }),
  ]);

  return { images, total };
}

/** Server-paged PFP query for /pfp and /pfp/page/N.
 *  STRICT 1:1: only true squares pass (dims from lib/image-dims.json).
 *  Fetches all avatars once and filters in JS — the set is small (~250). */
export async function fetchPfpPage(
  page = 1,
  pageSize = 24
): Promise<{ items: GalleryImageData[]; total: number }> {
  const all = await db.image.findMany({
    where: { isAvatar: true, isAdult: false },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    select: GALLERY_SELECT,
  });
  const squares = all.filter((im) => isSquare(im.slug));
  const start = (page - 1) * pageSize;
  return { items: squares.slice(start, start + pageSize), total: squares.length };
}

export async function fetchGalleryPage(
  opts: { device?: string; avatarOnly?: boolean; cat?: string; limit?: number } = {}
): Promise<{ images: GalleryImageData[]; total: number }> {
  const { device, avatarOnly = false, cat = ALL_KEY, limit = 48 } = opts;

  const where: Prisma.ImageWhereInput = { isAdult: false };

  if (avatarOnly) where.isAvatar = true;
  if (device && ["IPHONE", "ANDROID", "PC"].includes(device)) where.deviceType = device as DeviceType;

  const catDef = getCategory(cat);
  if (catDef) {
    const or: Prisma.ImageWhereInput[] = [{ tags: { hasSome: catDef.tags } }];
    if (catDef.collectionSlugs?.length) {
      or.push({ collection: { isPublished: true, slug: { in: catDef.collectionSlugs } } });
    }
    if (catDef.matchAvatars) or.push({ isAvatar: true });
    where.OR = or;
  } else if (!avatarOnly) {
    where.OR = [
      { collectionId: null },
      { collection: { isPublished: true } },
    ];
  }

  const [images, total] = await Promise.all([
    db.image.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: limit,
      select: {
        id: true, slug: true, title: true, r2Key: true, altText: true,
        deviceType: true, tags: true, isAvatar: true,
      },
    }),
    db.image.count({ where }),
  ]);

  return { images, total };
}
