// app/sitemap.xml/route.ts
// Custom image sitemap with <image:title> + <image:caption> for every image —
// Next's built-in MetadataRoute only emits <image:loc>, which wastes the two
// strongest Google Images relevance signals (title + caption). Same URL set and
// ordering as the old app/sitemap.ts, plus per-image title/caption from the DB.
import { db } from "@/lib/db";
import { CATEGORIES, categoryWhere } from "@/lib/wallpaper-categories";
import { CDN_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

const MAX_PAGES_PER_CATEGORY = 12;
const CATEGORY_PAGE_SIZE = 24;

function esc(s: string | null | undefined): string {
  if (!s) return "";
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function imgXml(url: string, title: string, caption: string): string {
  let block = "<image:image>\n<image:loc>" + esc(url) + "</image:loc>\n";
  if (title) block += "<image:title>" + esc(title) + "</image:title>\n";
  if (caption) block += "<image:caption>" + esc(caption) + "</image:caption>\n";
  block += "</image:image>\n";
  return block;
}

// Trim helper: caption should read like a sentence, not a keyword dump.
function cap(s: string | null | undefined, max = 180): string {
  const t = (s ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")) + "…";
}

interface ImgRow { r2Key: string; title: string; altText: string | null; metaDescription: string | null }

function imgBlocks(rows: ImgRow[]): string {
  return rows
    .map((r) => imgXml(`${CDN_URL}/${r.r2Key}`, cap(r.title, 120), cap(r.altText || r.metaDescription)))
    .join("");
}

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mr4kwalls.com";
  const now = new Date();
  const iso = now.toISOString();

  type Entry = { url: string; lastmod?: string; changefreq: string; priority: string; images?: string };
  const out: Entry[] = [];

  const push = (url: string, changefreq: string, priority: string, lastmod?: string, images?: string) =>
    out.push({ url, changefreq, priority, lastmod, images });

  push(`${siteUrl}`, "daily", "1.0", iso);
  for (const u of [
    "/pfp", "/pfp/discord-pfp", "/pfp/gaming-pfp", "/pfp/anime-pfp", "/pfp/dark-pfp",
    "/pfp/matching-pfp", "/pfp/cool-pfp", "/pfp/aesthetic-pfp",
    "/iphone", "/android", "/pc",
    "/iphone/lock-screen-wallpapers", "/iphone/home-screen-wallpapers",
    "/android/lock-screen-wallpapers", "/android/home-screen-wallpapers",
    "/collections", "/cool-wallpapers", "/blog", "/search",
    "/matching-wallpapers", "/live-wallpapers", "/tools",
    "/about", "/faq", "/contact", "/licensing", "/privacy", "/dmca",
  ]) {
    const prio = u === "/pfp" || u.startsWith("/iphone") || u.startsWith("/android") ? "0.9"
      : u === "/collections" || u === "/matching-wallpapers" || u.includes("pfp/") ? "0.85"
      : u === "/cool-wallpapers" || u === "/blog" ? "0.7"
      : u === "/search" || u === "/live-wallpapers" || u === "/tools" ? "0.5"
      : "0.4";
    const freq = u === "/pfp" || u.startsWith("/iphone") || u.startsWith("/android") ? "daily" : "weekly";
    push(`${siteUrl}${u}`, freq, prio, iso);
  }

  try {
    const [blogPosts, collections, catCounts, catImages, freshImgs, pfpImgs, colRows] = await Promise.all([
      db.blogPost.findMany({
        where: { published: true },
        select: { slug: true, createdAt: true, updatedAt: true },
        orderBy: { createdAt: "desc" },
      }),
      db.collection.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
      Promise.all(
        CATEGORIES.map((cat) =>
          db.image
            .count({ where: { isAdult: false, AND: [categoryWhere(cat)] } })
            .then((total) => ({ slug: cat.slug, total }))
            .catch(() => ({ slug: cat.slug, total: 0 }))
        )
      ),
      Promise.all(
        CATEGORIES.map((cat) =>
          db.image
            .findMany({
              where: { isAdult: false, AND: [categoryWhere(cat)] },
              orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
              take: MAX_PAGES_PER_CATEGORY * CATEGORY_PAGE_SIZE,
              select: { r2Key: true, title: true, altText: true, metaDescription: true },
            })
            .then((rows) => ({ slug: cat.slug, rows: rows as ImgRow[] }))
            .catch(() => ({ slug: cat.slug, rows: [] as ImgRow[] }))
        )
      ),
      db.image
        .findMany({
          where: {
            isAdult: false, isAvatar: false,
            OR: [{ collectionId: null }, { collection: { isPublished: true } }],
          },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
          take: 12,
          select: { r2Key: true, title: true, altText: true, metaDescription: true },
        })
        .then((rows) => rows as ImgRow[])
        .catch(() => [] as ImgRow[]),
      db.image
        .findMany({
          where: { isAdult: false, isAvatar: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
          take: 24,
          select: { r2Key: true, title: true, altText: true, metaDescription: true },
        })
        .then((rows) => rows as ImgRow[])
        .catch(() => [] as ImgRow[]),
      db.image
        .findMany({
          where: { isAdult: false, collection: { isPublished: true } },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
          take: 1200,
          select: { r2Key: true, title: true, altText: true, metaDescription: true, collection: { select: { slug: true } } },
        })
        .catch(() => [] as (ImgRow & { collection: { slug: string } })[]),
    ]);

    const colImgMap = new Map<string, ImgRow[]>();
    for (const row of colRows) {
      if (!row.collection) continue;
      const list = colImgMap.get(row.collection.slug) ?? [];
      if (list.length < CATEGORY_PAGE_SIZE) list.push(row);
      colImgMap.set(row.collection.slug, list);
    }
    const catImgMap = new Map(catImages.map((c) => [c.slug, c.rows]));

    // homepage fresh strip + /pfp avatars
    if (freshImgs.length) out[0].images = imgBlocks(freshImgs);
    const pfpEntry = out.find((e) => e.url === `${siteUrl}/pfp`);
    if (pfpEntry && pfpImgs.length) pfpEntry.images = imgBlocks(pfpImgs);

    for (const { slug, total } of catCounts) {
      const rows = catImgMap.get(slug) ?? [];
      push(`${siteUrl}/${slug}`, "daily", "0.9", iso, imgBlocks(rows.slice(0, CATEGORY_PAGE_SIZE)));
      const totalPages = Math.min(MAX_PAGES_PER_CATEGORY, Math.ceil(total / CATEGORY_PAGE_SIZE));
      for (let p = 2; p <= totalPages; p++) {
        push(
          `${siteUrl}/${slug}/page/${p}`, "daily", "0.7", iso,
          imgBlocks(rows.slice((p - 1) * CATEGORY_PAGE_SIZE, p * CATEGORY_PAGE_SIZE))
        );
      }
    }

    for (const c of collections) {
      const rows = colImgMap.get(c.slug) ?? [];
      push(`${siteUrl}/collections/${c.slug}`, "weekly", "0.8", (c.updatedAt ?? now).toISOString(), imgBlocks(rows));
    }

    for (const post of blogPosts) {
      push(`${siteUrl}/blog/${post.slug}`, "monthly", "0.6", (post.updatedAt ?? post.createdAt).toISOString());
    }
  } catch (err) {
    console.error("[sitemap.xml] DB query failed, returning static routes only:", err);
  }

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n';
  for (const e of out) {
    xml += "<url>\n<loc>" + esc(e.url) + "</loc>\n";
    if (e.images) xml += e.images;
    if (e.lastmod) xml += "<lastmod>" + e.lastmod + "</lastmod>\n";
    xml += "<changefreq>" + e.changefreq + "</changefreq>\n";
    xml += "<priority>" + e.priority + "</priority>\n";
    xml += "</url>\n";
  }
  xml += "</urlset>\n";

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
