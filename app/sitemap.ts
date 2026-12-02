import { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { CATEGORIES, categoryWhere } from "@/lib/wallpaper-categories";

// CRITICAL: Prevents Next.js from calling the DB at build time.
export const dynamic = "force-dynamic";

const MAX_PAGES_PER_CATEGORY = 12;

// ── SEO POLICY ───────────────────────────────────────────────────────────────
// Clean top-level category URLs (/dark, /anime, ... plus /dark/page/N pagination),
// /pfp for profile pictures, device hubs and landers, collections, blog, search,
// tools and legal pages. Individual wallpaper URLs stay out of the map — every
// wallpaper opens in the category page's lightbox popup.

const CATEGORY_PAGE_SIZE = 24;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mr4kwalls.com";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl,                                        lastModified: now, changeFrequency: "daily"   as const, priority: 1.0 },
    { url: `${siteUrl}/pfp`,                               lastModified: now, changeFrequency: "daily"   as const, priority: 0.9 },
    { url: `${siteUrl}/pfp/discord-pfp`,                   lastModified: now, changeFrequency: "daily"   as const, priority: 0.85 },
    { url: `${siteUrl}/pfp/gaming-pfp`,                    lastModified: now, changeFrequency: "daily"   as const, priority: 0.85 },
    { url: `${siteUrl}/pfp/anime-pfp`,                     lastModified: now, changeFrequency: "daily"   as const, priority: 0.85 },
    { url: `${siteUrl}/pfp/dark-pfp`,                      lastModified: now, changeFrequency: "daily"   as const, priority: 0.85 },
    { url: `${siteUrl}/pfp/matching-pfp`,                  lastModified: now, changeFrequency: "weekly"  as const, priority: 0.6 },
    { url: `${siteUrl}/pfp/cool-pfp`,                      lastModified: now, changeFrequency: "weekly"  as const, priority: 0.6 },
    { url: `${siteUrl}/pfp/aesthetic-pfp`,                 lastModified: now, changeFrequency: "weekly"  as const, priority: 0.6 },
    { url: `${siteUrl}/iphone`,                            lastModified: now, changeFrequency: "daily"   as const, priority: 0.9 },
    { url: `${siteUrl}/android`,                           lastModified: now, changeFrequency: "daily"   as const, priority: 0.9 },
    { url: `${siteUrl}/pc`,                                lastModified: now, changeFrequency: "daily"   as const, priority: 0.9 },
    { url: `${siteUrl}/iphone/lock-screen-wallpapers`,     lastModified: now, changeFrequency: "daily"   as const, priority: 0.85 },
    { url: `${siteUrl}/iphone/home-screen-wallpapers`,     lastModified: now, changeFrequency: "daily"   as const, priority: 0.85 },
    { url: `${siteUrl}/android/lock-screen-wallpapers`,    lastModified: now, changeFrequency: "daily"   as const, priority: 0.85 },
    { url: `${siteUrl}/android/home-screen-wallpapers`,    lastModified: now, changeFrequency: "daily"   as const, priority: 0.85 },
    { url: `${siteUrl}/collections`,                       lastModified: now, changeFrequency: "daily"   as const, priority: 0.8 },
    { url: `${siteUrl}/cool-wallpapers`,                   lastModified: now, changeFrequency: "weekly"  as const, priority: 0.7 },
    { url: `${siteUrl}/blog`,                              lastModified: now, changeFrequency: "weekly"  as const, priority: 0.7 },
    { url: `${siteUrl}/search`,                            lastModified: now, changeFrequency: "weekly"  as const, priority: 0.5 },
    { url: `${siteUrl}/matching-wallpapers`,               lastModified: now, changeFrequency: "weekly"  as const, priority: 0.6 },
    { url: `${siteUrl}/live-wallpapers`,                   lastModified: now, changeFrequency: "weekly"  as const, priority: 0.5 },
    { url: `${siteUrl}/tools`,                             lastModified: now, changeFrequency: "monthly" as const, priority: 0.6 },
    { url: `${siteUrl}/about`,                             lastModified: now, changeFrequency: "monthly" as const, priority: 0.5 },
    { url: `${siteUrl}/faq`,                               lastModified: now, changeFrequency: "monthly" as const, priority: 0.5 },
    { url: `${siteUrl}/contact`,                           lastModified: now, changeFrequency: "monthly" as const, priority: 0.4 },
    { url: `${siteUrl}/licensing`,                         lastModified: now, changeFrequency: "monthly" as const, priority: 0.4 },
    { url: `${siteUrl}/privacy`,                           lastModified: now, changeFrequency: "monthly" as const, priority: 0.3 },
    { url: `${siteUrl}/dmca`,                              lastModified: now, changeFrequency: "yearly"  as const, priority: 0.3 },
  ];

  try {
    const [blogPosts, collections, catCounts] = await Promise.all([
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
      // Per-category counts so the paginated URLs (/dark/page/N) get listed.
      Promise.all(
        CATEGORIES.map((cat) =>
          db.image
            .count({ where: { isAdult: false, AND: [categoryWhere(cat)] } })
            .then((total) => ({ slug: cat.slug, total }))
            .catch(() => ({ slug: cat.slug, total: 0 }))
        )
      ),
    ]);

    const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => ({
      url: `${siteUrl}/blog/${post.slug}`,
      lastModified: post.updatedAt ?? post.createdAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));

    const collectionRoutes: MetadataRoute.Sitemap = collections.map((c) => ({
      url: `${siteUrl}/collections/${c.slug}`,
      lastModified: c.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

    // Category pages + their paginated children (/dark, /dark/page/2, ...).
    const catRoutes: MetadataRoute.Sitemap = [];
    for (const { slug, total } of catCounts) {
      catRoutes.push({
        url: `${siteUrl}/${slug}`,
        lastModified: now,
        changeFrequency: "daily" as const,
        priority: 0.9,
      });
      const totalPages = Math.min(
        MAX_PAGES_PER_CATEGORY,
        Math.ceil(total / CATEGORY_PAGE_SIZE)
      );
      for (let p = 2; p <= totalPages; p++) {
        catRoutes.push({
          url: `${siteUrl}/${slug}/page/${p}`,
          lastModified: now,
          changeFrequency: "daily" as const,
          priority: 0.7,
        });
      }
    }

    return [...staticRoutes, ...catRoutes, ...collectionRoutes, ...blogRoutes];
  } catch (err) {
    // If DB is unreachable, still return static routes so sitemap never 500s
    console.error("[sitemap] DB query failed, returning static routes only:", err);
    return [...staticRoutes];
  }
}
