import { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { CATEGORIES } from "@/lib/wallpaper-categories";

// ✅ CRITICAL: Prevents Next.js from calling the DB at build time.
// Without this, `next build` tries to query Postgres — if DATABASE_URL
// isn't available in the build environment, the entire build hangs/crashes.
export const dynamic = "force-dynamic";

// ── SEO POLICY ───────────────────────────────────────────────────────────────
// The sitemap lists MAIN pages only:
//   home, device hubs, lock/home-screen landers, collections (categories),
//   blog index + posts, search, tools, shop, matching, avatars, cool-wallpapers
//   and the legal/utility pages.
//
// Individual wallpaper URLs are deliberately NOT listed. Every wallpaper now
// lives on ONE page (its category page or device hub) and opens in a popup —
// the old per-image URLs return 410 via middleware / app/[slug]/route.ts so
// Google drops them from the index. This fixes the thin-content bloat where
// Google had indexed ~10k pages for ~2k wallpapers.

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mr4kwalls.com";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl,                                             lastModified: now, changeFrequency: "daily"   as const, priority: 1.0  },
    { url: `${siteUrl}/iphone`,                                 lastModified: now, changeFrequency: "daily"   as const, priority: 0.9  },
    { url: `${siteUrl}/android`,                                lastModified: now, changeFrequency: "daily"   as const, priority: 0.9  },
    { url: `${siteUrl}/pc`,                                     lastModified: now, changeFrequency: "daily"   as const, priority: 0.9  },
    { url: `${siteUrl}/iphone/lock-screen-wallpapers`,          lastModified: now, changeFrequency: "daily"   as const, priority: 0.85 },
    { url: `${siteUrl}/iphone/home-screen-wallpapers`,          lastModified: now, changeFrequency: "daily"   as const, priority: 0.85 },
    { url: `${siteUrl}/android/lock-screen-wallpapers`,         lastModified: now, changeFrequency: "daily"   as const, priority: 0.85 },
    { url: `${siteUrl}/android/home-screen-wallpapers`,         lastModified: now, changeFrequency: "daily"   as const, priority: 0.85 },
    // MR4K category pages — the primary navigation set
    ...CATEGORIES.map((c) => ({
      url: `${siteUrl}/c/${c.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
    { url: `${siteUrl}/collections`,                            lastModified: now, changeFrequency: "daily"   as const, priority: 0.8  },
    { url: `${siteUrl}/cool-wallpapers`,                        lastModified: now, changeFrequency: "weekly"  as const, priority: 0.7  },
    { url: `${siteUrl}/blog`,                                   lastModified: now, changeFrequency: "weekly"  as const, priority: 0.7  },
    { url: `${siteUrl}/search`,                                 lastModified: now, changeFrequency: "weekly"  as const, priority: 0.5  },
    { url: `${siteUrl}/matching-wallpapers`,                    lastModified: now, changeFrequency: "weekly"  as const, priority: 0.6  },
    { url: `${siteUrl}/avatars`,                                lastModified: now, changeFrequency: "weekly"  as const, priority: 0.6  },
    { url: `${siteUrl}/avatars/matching-pfp`,                   lastModified: now, changeFrequency: "weekly"  as const, priority: 0.6  },
    { url: `${siteUrl}/live-wallpapers`,                        lastModified: now, changeFrequency: "weekly"  as const, priority: 0.5  },
    { url: `${siteUrl}/shop`,                                   lastModified: now, changeFrequency: "weekly"  as const, priority: 0.6  },
    { url: `${siteUrl}/tools`,                                  lastModified: now, changeFrequency: "monthly" as const, priority: 0.6  },
    { url: `${siteUrl}/about`,                                  lastModified: now, changeFrequency: "monthly" as const, priority: 0.5  },
    { url: `${siteUrl}/faq`,                                    lastModified: now, changeFrequency: "monthly" as const, priority: 0.5  },
    { url: `${siteUrl}/contact`,                                lastModified: now, changeFrequency: "monthly" as const, priority: 0.4  },
    { url: `${siteUrl}/licensing`,                              lastModified: now, changeFrequency: "monthly" as const, priority: 0.4  },
    { url: `${siteUrl}/privacy`,                                lastModified: now, changeFrequency: "monthly" as const, priority: 0.3  },
    { url: `${siteUrl}/dmca`,                                   lastModified: now, changeFrequency: "yearly"  as const, priority: 0.3  },
    { url: `${siteUrl}/refund-policy`,                          lastModified: now, changeFrequency: "yearly"  as const, priority: 0.2  },
  ];

  // ✅ Wrap all DB calls in try/catch so a DB blip never breaks the sitemap response
  try {
    const [blogPosts, collections] = await Promise.all([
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
    ]);

    const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => ({
      url: `${siteUrl}/blog/${post.slug}`,
      lastModified: post.updatedAt ?? post.createdAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));

    // Every collection (category) has ONE canonical URL: /collections/{slug}.
    // Old root-level URLs (/{slug}) 301-redirect here via app/[slug]/route.ts.
    const collectionRoutes: MetadataRoute.Sitemap = collections.map((c) => ({
      url: `${siteUrl}/collections/${c.slug}`,
      lastModified: c.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

    return [...staticRoutes, ...collectionRoutes, ...blogRoutes];
  } catch (err) {
    // If DB is unreachable, still return static routes so sitemap never 500s
    console.error("[sitemap] DB query failed, returning static routes only:", err);
    return [...staticRoutes];
  }
}
