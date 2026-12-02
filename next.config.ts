import type { NextConfig } from "next";

// ─── Trusted Origins ─────────────────────────────────────────────────────────
const R2_CDN = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev";
const ASSETS = "https://assets.hauntedwallpapers.com";

// ─── Content Security Policy ─────────────────────────────────────────────────
const CSP = [
  `default-src 'self'`,
  `script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cloud.umami.is https://static.cloudflareinsights.com`,
  `script-src-elem 'self' 'unsafe-inline' https://cloud.umami.is https://static.cloudflareinsights.com`,
  // No Google Fonts — app uses system fonts only (Arial/system-ui)
  `style-src 'self' 'unsafe-inline'`,
  `style-src-elem 'self' 'unsafe-inline'`,
  // No gstatic — no web fonts loaded
  `font-src 'self' data:`,
  `img-src 'self' data: blob: ${R2_CDN} ${ASSETS} https://c.bing.com https://bat.bing.com`,
  `connect-src 'self' ${R2_CDN} ${ASSETS} https://cloud.umami.is https://gateway.umami.is https://api-gateway.umami.dev https://cloudflareinsights.com https://api.anthropic.com https://c.bing.com https://bat.bing.com`,
  `media-src 'self' ${R2_CDN} ${ASSETS}`,
  `frame-src 'self' blob:`,
  `worker-src 'self' blob:`,
  `frame-ancestors 'none'`,
  `object-src 'none'`,
  `base-uri 'self'`,
  `form-action 'self'`,
  `upgrade-insecure-requests`,
].join("; ");

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "no-referrer-when-downgrade" },
  {
    key: "Permissions-Policy",
    value: ["camera=()", "microphone=()", "geolocation=()", "interest-cohort=()", "payment=()", "usb=()"].join(", "),
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Cross-Origin-Resource-Policy", value: "cross-origin" },
];

const nextConfig: NextConfig = {
  eslint: { ignoreDuringBuilds: true },
  output: "standalone",
  compress: true,
  serverExternalPackages: ["@prisma/client"],

  experimental: {},

  async redirects() {
    return [
      { source: "/obsessions", destination: "/collections", permanent: true },
      { source: "/obsessions/:slug", destination: "/collections/:slug", permanent: true },
      { source: "/ads.txt", destination: "https://srv.adstxtmanager.com/19390/mr4kwalls.com", permanent: true },
      // v7: keyword category URLs (/dark → /dark-wallpapers). Keep rankings
      // consolidated on the new canonical URL.
      { source: "/dark", destination: "/dark-wallpapers", permanent: true },
      { source: "/dark/:path*", destination: "/dark-wallpapers/:path*", permanent: true },
      { source: "/lock-screen", destination: "/lock-screen-wallpapers", permanent: true },
      { source: "/lock-screen/:path*", destination: "/lock-screen-wallpapers/:path*", permanent: true },
      { source: "/amoled", destination: "/amoled-wallpapers", permanent: true },
      { source: "/amoled/:path*", destination: "/amoled-wallpapers/:path*", permanent: true },
      { source: "/anime", destination: "/anime-wallpapers", permanent: true },
      { source: "/anime/:path*", destination: "/anime-wallpapers/:path*", permanent: true },
      { source: "/horror", destination: "/horror-wallpapers", permanent: true },
      { source: "/horror/:path*", destination: "/horror-wallpapers/:path*", permanent: true },
      { source: "/brawl-stars", destination: "/brawl-stars-wallpapers", permanent: true },
      { source: "/brawl-stars/:path*", destination: "/brawl-stars-wallpapers/:path*", permanent: true },
      { source: "/funny", destination: "/funny-wallpapers", permanent: true },
      { source: "/funny/:path*", destination: "/funny-wallpapers/:path*", permanent: true },
      { source: "/aesthetic", destination: "/aesthetic-wallpapers", permanent: true },
      { source: "/aesthetic/:path*", destination: "/aesthetic-wallpapers/:path*", permanent: true },
      { source: "/gaming", destination: "/gaming-wallpapers", permanent: true },
      { source: "/gaming/:path*", destination: "/gaming-wallpapers/:path*", permanent: true },
      { source: "/neon", destination: "/neon-wallpapers", permanent: true },
      { source: "/neon/:path*", destination: "/neon-wallpapers/:path*", permanent: true },
      { source: "/skulls", destination: "/skulls-wallpapers", permanent: true },
      { source: "/skulls/:path*", destination: "/skulls-wallpapers/:path*", permanent: true },
      { source: "/animals", destination: "/animals-wallpapers", permanent: true },
      { source: "/animals/:path*", destination: "/animals-wallpapers/:path*", permanent: true },
      // v7: shop surface removed — the site is wallpapers only.
      { source: "/cart", destination: "/", permanent: true },
      { source: "/checkout", destination: "/", permanent: true },
      { source: "/shop", destination: "/", permanent: true },
      { source: "/shop/:path*", destination: "/", permanent: true },
      { source: "/refund-policy", destination: "/", permanent: true },
    ];
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      // Long-lived cache for hashed static assets
      {
        source: "/_next/static/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/_next/image",
        headers: [
          { key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" },
          { key: "Vary", value: "Accept" },
        ],
      },
    ];
  },

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "assets.hauntedwallpapers.com" },
      { protocol: "https", hostname: "pub-ba82ea76f3604402b8760527cc87149c.r2.dev" },
    ],
    minimumCacheTTL: 2592000,
    formats: ["image/avif", "image/webp"],
    deviceSizes: [390, 640, 828, 1080, 1920],
    imageSizes: [44, 48, 96, 256, 480],
  },

  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
};

export default nextConfig;