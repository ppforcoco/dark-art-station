// lib/site.ts
//
// Single source of truth for the public site URL and name.

export const SITE_URL = "https://mr4kwalls.com";
export const SITE_NAME = "MR4K Walls";

// Public R2/CDN asset host (bucket hostname, not the site domain).
// Renaming would break every existing image URL unless the R2 bucket's
// custom domain is migrated too — so this stays as-is on purpose.
export const CDN_URL = "https://assets.hauntedwallpapers.com";
export const CDN_FALLBACK = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev";
