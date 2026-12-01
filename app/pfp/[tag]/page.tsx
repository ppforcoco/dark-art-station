// app/pfp/[tag]/page.tsx
//
// Dedicated long-tail PFP pages: /pfp/discord-pfp, /pfp/gaming-pfp,
// /pfp/anime-pfp, /pfp/dark-pfp. Filters avatars by tag match and renders
// the shared square-grid gallery (lightbox popup, server-paged, ?open support).

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site";
import PfpGallery, { type PfpItem } from "@/components/PfpGallery";
import Pager from "@/components/Pager";

export const revalidate = 300;

const PAGE_SIZE = 24;

const SITE_FALLBACK_OG = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev/og-image.webp";

interface TagConfig {
  slug: string;
  /** Substring (or exact) match against each image's tags, lowercased. */
  matchKeyword: string;
  exactMatch?: boolean;
  name: string;
  intro: string;
  metaTitle: string;
  metaDescription: string;
}

const TAG_CONFIGS: Record<string, TagConfig> = {
  "discord-pfp": {
    slug: "discord-pfp",
    matchKeyword: "discord",
    name: "Discord PFPs",
    intro:
      "Your Discord PFP is your first impression in every server. Sharp 1:1 avatars built to stand out in member lists, DMs and voice chats — tap any PFP to preview it big and save it.",
    metaTitle: "Discord PFPs — HD Profile Pictures in 4K | MR4K Walls",
    metaDescription:
      "Discord PFPs in HD — sharp 1:1 profile pictures sized for member lists and DMs. Dark, anime, gaming and aesthetic avatars, updated weekly.",
  },
  "gaming-pfp": {
    slug: "gaming-pfp",
    matchKeyword: "gaming-pfp",
    exactMatch: true,
    name: "Gaming PFPs",
    intro:
      "Spawn in with an avatar worth remembering. Gaming PFPs built for Discord, Steam, Twitch and Xbox lobbies — sharp 1:1 crops, no blur. Tap any PFP to save it.",
    metaTitle: "Gaming PFPs — HD Avatars for Discord, Steam & Twitch | MR4K Walls",
    metaDescription:
      "Gaming PFPs in HD — sharp 1:1 avatars for Discord, Steam, Twitch and Xbox. Dark, aggressive, impossible to scroll past. Updated weekly.",
  },
  "anime-pfp": {
    slug: "anime-pfp",
    matchKeyword: "anime-pfp",
    exactMatch: true,
    name: "Anime PFPs",
    intro:
      "Shadow-heavy, moody anime avatars — the opposite of the bright cartoon look everyone else runs. Crisp 1:1 crops ready for Discord, Instagram and Twitter. Tap any PFP to save it.",
    metaTitle: "Anime PFPs — Dark & Aesthetic Anime Profile Pictures | MR4K Walls",
    metaDescription:
      "Anime PFPs in HD — dark, moody, aesthetic anime avatars for Discord, Instagram and Twitter. Crisp 1:1 profile pictures, updated weekly.",
  },
  "dark-pfp": {
    slug: "dark-pfp",
    matchKeyword: "dark-pfp",
    exactMatch: true,
    name: "Dark PFPs",
    intro:
      "No pastel, no neon — dark, atmospheric profile pictures for people who prefer restraint over volume. Crisp 1:1 crops ready for Discord, WhatsApp and Instagram. Tap any PFP to save it.",
    metaTitle: "Dark PFPs — Aesthetic Dark Profile Pictures HD | MR4K Walls",
    metaDescription:
      "Dark PFPs in HD — moody, shadow-heavy profile pictures for Discord, WhatsApp and Instagram. Aesthetic 1:1 avatars, updated weekly.",
  },
};

interface PageProps {
  params: Promise<{ tag: string }>;
  searchParams: Promise<{ open?: string }>;
}

function matchTag(tags: string[], cfg: TagConfig): boolean {
  return cfg.exactMatch
    ? tags.some((t) => t.toLowerCase() === cfg.matchKeyword)
    : tags.some((t) => t.toLowerCase().includes(cfg.matchKeyword));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { tag } = await params;
  const config = TAG_CONFIGS[tag];
  if (!config) return {};

  let ogImage = SITE_FALLBACK_OG;
  try {
    const raw = await db.image.findMany({
      where: { isAvatar: true, isAdult: false },
      orderBy: { createdAt: "desc" },
      select: { r2Key: true, tags: true },
      take: 200,
    });
    const match = raw.find((img) => matchTag(img.tags, config));
    if (match) ogImage = `https://assets.hauntedwallpapers.com/${match.r2Key}`;
  } catch {
    // fall back to the generic og image
  }

  return {
    title: config.metaTitle,
    description: config.metaDescription,
    keywords: [config.name.toLowerCase(), `${config.matchKeyword} pfp`, `${config.matchKeyword} avatar`, "hd profile picture"],
    openGraph: {
      title: config.metaTitle,
      description: config.metaDescription,
      url: `${SITE_URL}/pfp/${config.slug}`,
      siteName: "MR4K Walls",
      type: "website",
      images: [{ url: ogImage, width: 1200, height: 1200, alt: config.metaTitle }],
    },
    twitter: { card: "summary_large_image", title: config.metaTitle, description: config.metaDescription, images: [ogImage] },
    alternates: { canonical: `${SITE_URL}/pfp/${config.slug}` },
  };
}

export function generateStaticParams() {
  return Object.keys(TAG_CONFIGS).map((tag) => ({ tag }));
}

export default async function PfpTagPage({ params, searchParams }: PageProps) {
  const { tag } = await params;
  const { open } = await searchParams;
  const config = TAG_CONFIGS[tag];
  if (!config) notFound();

  let items: PfpItem[] = [];
  let total = 0;
  try {
    const raw = await db.image.findMany({
      where: { isAvatar: true, isAdult: false },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: { id: true, slug: true, title: true, r2Key: true, deviceType: true, tags: true },
    });
    const matched = raw.filter((img) => matchTag(img.tags, config));
    total = matched.length;
    items = matched.slice(0, PAGE_SIZE).map(({ tags: _tags, ...rest }) => rest);
  } catch (err) {
    console.error(`[pfp/${tag}] DB error:`, err);
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="mk-page">
      <section className="mk-cat-head">
        <div className="mk-container">
          <nav className="mk-crumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/pfp">PFPs</Link>
            <span aria-hidden="true">/</span>
            <span>{config.name}</span>
          </nav>
          <h1>{config.name}</h1>
          <p>{config.intro}</p>
          <p className="wg-count" style={{ marginTop: 14 }}>
            {total.toLocaleString("en-US")} profile pictures · updated weekly
          </p>
          <div className="mk-more" style={{ marginTop: 18 }}>
            {Object.values(TAG_CONFIGS)
              .filter((c) => c.slug !== config.slug)
              .map((c) => (
                <Link key={c.slug} href={`/pfp/${c.slug}`}>{c.name}</Link>
              ))}
            <Link href="/pfp/matching-pfp">Matching PFPs</Link>
            <Link href="/pfp">All PFPs</Link>
          </div>
        </div>
      </section>

      <section style={{ paddingBottom: "clamp(40px, 7vw, 72px)" }}>
        <div className="mk-container">
          {items.length === 0 ? (
            <p className="wg-empty">New {config.name.toLowerCase()} are being added — check back shortly.</p>
          ) : (
            <PfpGallery items={items} openSlug={open} />
          )}
        </div>
      </section>

      <Pager base={`/pfp/${config.slug}`} currentPage={1} totalPages={totalPages} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: config.name,
            url: `${SITE_URL}/pfp/${config.slug}`,
            description: config.metaDescription,
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: total,
              itemListElement: items.slice(0, 24).map((im, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: im.title,
                image: `https://assets.hauntedwallpapers.com/${im.r2Key}`,
              })),
            },
          }),
        }}
      />
    </div>
  );
}
