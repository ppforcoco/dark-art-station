// app/pfp/page.tsx
//
// PFP hub — the clean /pfp URL (moved from /avatars). Server-paged square
// grid of every avatar, chips into the dedicated tag pages (Discord PFP,
// Gaming PFP, ...), lightbox popup with the admin HTML descriptions.

import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site";
import { fetchPfpPage } from "@/lib/gallery-server";
import PfpGallery, { type PfpItem } from "@/components/PfpGallery";
import Pager from "@/components/Pager";

export const revalidate = 300;

const PAGE_SIZE = 24;

const PFP_TAGS = [
  { href: "/pfp/discord-pfp", label: "Discord PFPs" },
  { href: "/pfp/gaming-pfp", label: "Gaming PFPs" },
  { href: "/pfp/anime-pfp", label: "Anime PFPs" },
  { href: "/pfp/dark-pfp", label: "Dark PFPs" },
  { href: "/pfp/matching-pfp", label: "Matching PFPs" },
];

export async function generateMetadata(): Promise<Metadata> {
  const title = "PFPs — Discord, Gaming & Anime Profile Pictures | MR4K Walls";
  const desc =
    "Profile pictures in HD: Discord PFPs, gaming PFPs, anime PFPs, dark PFPs and matching PFPs. Square avatars sized for Discord, Steam, Twitch and WhatsApp.";
  let ogImage = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev/og-image.webp";
  try {
    const latest = await db.image.findFirst({
      where: { isAvatar: true, isAdult: false },
      orderBy: { createdAt: "desc" },
      select: { r2Key: true },
    });
    if (latest) ogImage = `https://assets.hauntedwallpapers.com/${latest.r2Key}`;
  } catch {
    // generic og image fallback
  }
  return {
    title,
    description: desc,
    alternates: { canonical: `${SITE_URL}/pfp` },
    openGraph: {
      title, description: desc, url: `${SITE_URL}/pfp`, siteName: "MR4K Walls", type: "website",
      images: [{ url: ogImage, width: 1200, height: 1200, alt: "MR4K Walls PFPs" }],
    },
    twitter: { card: "summary_large_image", title, description: desc, images: [ogImage] },
  };
}

export default async function PfpPage({
  searchParams,
}: {
  searchParams: Promise<{ open?: string }>;
}) {
  const { open } = await searchParams;
  let items: PfpItem[] = [];
  let total = 0;
  try {
    ({ items, total } = await fetchPfpPage(1, PAGE_SIZE));
  } catch (err) {
    console.error("[pfp] DB error:", err);
  }
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="mk-page">
      <section className="mk-cat-head">
        <div className="mk-container">
          <nav className="mk-crumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>PFPs</span>
          </nav>
          <h1>Profile pictures &amp; PFPs</h1>
          <p>
            Sharp square avatars for every platform — Discord PFPs, gaming PFPs,
            anime PFPs, dark PFPs and matching pairs. Every image renders at
            full 1:1, sized for member lists and DMs. Tap any PFP to preview it
            big and save it.
          </p>
          <p className="wg-count" style={{ marginTop: 14 }}>
            {total.toLocaleString("en-US")} profile pictures · updated weekly
          </p>
          <div className="mk-more" style={{ marginTop: 18 }}>
            {PFP_TAGS.map((t) => (
              <Link key={t.href} href={t.href}>{t.label}</Link>
            ))}
          </div>
        </div>
      </section>

      <section style={{ paddingBottom: "clamp(40px, 7vw, 72px)" }}>
        <div className="mk-container">
          <PfpGallery items={items} openSlug={open} />
        </div>
      </section>

      <Pager base="/pfp" currentPage={1} totalPages={totalPages} />

      <section className="mk-section" style={{ paddingTop: 0 }}>
        <div className="mk-container">
          <div className="mk-section__head">
            <p className="mk-section__eyebrow">Keep browsing</p>
            <h2 className="mk-section__title">Wallpaper categories</h2>
          </div>
          <div className="mk-more">
            {["dark", "anime", "gaming", "aesthetic", "horror", "funny"].map((s) => (
              <Link key={s} href={`/${s}`}>{s.charAt(0).toUpperCase() + s.slice(1)}</Link>
            ))}
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Profile pictures & PFPs",
            url: `${SITE_URL}/pfp`,
            description: "Discord, gaming, anime, dark and matching PFPs in HD.",
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: total,
              itemListElement: items.slice(0, 24).map((im, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: im.title,
                url: `${SITE_URL}/search?q=${encodeURIComponent(im.title)}`,
              })),
            },
          }),
        }}
      />
    </div>
  );
}
