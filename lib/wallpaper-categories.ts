// lib/wallpaper-categories.ts
//
// The category system: navigation, /c/<slug> pages, gallery API filters.
//
// Ordering = what people actually search on Google (highest demand first),
// built from the site's Search Console data plus general wallpaper-search
// demand: dark, lock screen, AMOLED, anime, horror, brawl stars, funny...
//
// NO emojis anywhere — the brand is clean text: MR4K WALLS.

import { Prisma } from "@prisma/client";

export interface WgCategory {
  /** Stable key used by /api/gallery (?cat=). */
  key: string;
  /** URL slug under /c/. */
  slug: string;
  /** Display name — plain text, no emojis. */
  name: string;
  tags: string[];
  /** Images in these collections also count for this category. */
  collectionSlugs?: string[];
  /** Also match any image flagged as an avatar (pfp). */
  matchAvatars?: boolean;
  /** SEO block for the /c/<slug> page. */
  seo: {
    title: string;       // <title> tag
    metaDescription: string;
    h1: string;
    intro: string;       // paragraph under the H1
    ogImage: string;     // absolute og image URL (og-image.webp)
  };
}

const OG = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev/og-image.webp";

export const CATEGORIES: WgCategory[] = [
  {
    key: "dark",
    slug: "dark",
    name: "Dark",
    tags: ["dark", "dark-aesthetic", "gothic", "haunted", "midnight", "nocturnal", "shadow", "mystery", "dark-pfp", "dark-anime"],
    seo: {
      title: "Dark Wallpapers 4K — Free Downloads for Phone & Desktop | MR4K Walls",
      metaDescription:
        "Free dark wallpapers in 4K: moody phone backgrounds, dark desktop art, black AMOLED lock screens and gothic drops for iPhone, Android and PC. No watermark.",
      h1: "Dark wallpapers",
      intro:
        "Moody, high-contrast, made for OLED screens. Browse every dark wallpaper on MR4K Walls below — tap any image to see it big and download it free in 4K.",
      ogImage: OG,
    },
  },
  {
    key: "lock-screen",
    slug: "lock-screen",
    name: "Lock Screen",
    tags: ["lock-screen", "lock-screen-wallpaper", "home-screen-wallpaper", "iphone-15-pro", "galaxy-s24-ultra", "badge-new"],
    seo: {
      title: "Lock Screen Wallpapers 4K — iPhone & Android, Free | MR4K Walls",
      metaDescription:
        "Free lock screen wallpapers in 4K for iPhone and Android — dark, black AMOLED, aesthetic and funny backgrounds cut 9:16 for the perfect lock screen.",
      h1: "Lock screen wallpapers",
      intro:
        "Cut 9:16 and tuned for the lock screen — dark iPhone drops, black Android backgrounds and clean home-screen art. Tap any wallpaper for the full-size download.",
      ogImage: OG,
    },
  },
  {
    key: "amoled",
    slug: "amoled",
    name: "AMOLED & Black",
    tags: ["amoled", "amoled-dark", "black", "black-background", "black-pfp", "minimalist", "minimal", "high-contrast"],
    seo: {
      title: "AMOLED Black Wallpapers 4K — Battery-Friendly & Free | MR4K Walls",
      metaDescription:
        "True black AMOLED wallpapers in 4K for iPhone and Android — pure black backgrounds, minimalist dark art and battery-saving lock screens. Free download.",
      h1: "AMOLED & black wallpapers",
      intro:
        "Pure blacks and deep contrast that save battery on OLED screens and make every icon pop. Download any background free in 4K — no watermark.",
      ogImage: OG,
    },
  },
  {
    key: "anime",
    slug: "anime",
    name: "Anime",
    tags: ["anime", "anime-style", "dark-anime", "demon-slayer", "manga", "anime-scenery", "anime-pfp", "anime-girl-pfp"],
    seo: {
      title: "Anime Wallpapers 4K — Free Phone & Desktop Downloads | MR4K Walls",
      metaDescription:
        "Free anime wallpapers in 4K — dark anime backgrounds, anime scenery and anime PFPs for iPhone, Android and desktop. No watermark, instant download.",
      h1: "Anime wallpapers",
      intro:
        "Dark anime scenes, cinematic scenery and anime PFPs — every drop in crisp 4K. Tap any wallpaper to preview it big and download it free.",
      ogImage: OG,
    },
  },
  {
    key: "horror",
    slug: "horror",
    name: "Horror & Ghosts",
    tags: ["horror", "ghost", "creepy", "scary", "spooky", "halloween", "cursed", "grim-reaper"],
    seo: {
      title: "Horror & Ghost Wallpapers 4K — Free Scary Downloads | MR4K Walls",
      metaDescription:
        "Free horror wallpapers in 4K — ghost wallpapers, scary lock screens, cursed art and Halloween drops for iPhone, Android and desktop. Download free.",
      h1: "Horror & ghost wallpapers",
      intro:
        "Ghosts, grim reapers and cursed drops — the spooky side of MR4K Walls in 4K. Tap any wallpaper to open it big and save it free.",
      ogImage: OG,
    },
  },
  {
    key: "brawl-stars",
    slug: "brawl-stars",
    name: "Brawl Stars",
    tags: ["brawl-stars", "brawl", "sirius", "melodie", "kenji", "colt", "nita", "spike", "edgar", "leon", "bibi", "crow", "mortis"],
    collectionSlugs: [
      "nita-brawl-stars", "spike-brawl-stars", "edgar-brawl-stars", "leon-brawl-stars",
      "bibi-brawl-stars", "colt-brawl-stars", "kenji-brawl-stars", "sirius-brawl-stars",
      "melodie-brawl-stars", "brawl-stars-wallpaper",
    ],
    seo: {
      title: "Brawl Stars Wallpapers 4K — Sirius, Colt, Melodie & More | MR4K Walls",
      metaDescription:
        "Free Brawl Stars wallpapers in 4K — Sirius, Colt, Melodie, Kenji, Nita, Edgar and more brawler backgrounds for phone and desktop. No watermark.",
      h1: "Brawl Stars wallpapers",
      intro:
        "Every brawler drop in one place — Sirius, Colt, Melodie, Kenji, Nita and the rest, in crisp 4K for your phone. Tap any wallpaper to download it free.",
      ogImage: OG,
    },
  },
  {
    key: "funny",
    slug: "funny",
    name: "Funny & Memes",
    tags: ["funny-wallpapers", "funny-animals", "funny", "dark-humor", "cartoon", "cartoon-doodles", "meme", "sloth"],
    seo: {
      title: "Funny Wallpapers 4K — Meme Backgrounds for Phone & Desktop | MR4K Walls",
      metaDescription:
        "Free funny wallpapers in 4K — meme phone backgrounds, cartoon chaos, dark humor drops and silly desktop art. Download free, no watermark.",
      h1: "Funny & meme wallpapers",
      intro:
        "Wallpapers with a punchline — cartoon chaos, sarcastic animals and meme energy in crisp 4K. Tap any image to preview and download it free.",
      ogImage: OG,
    },
  },
  {
    key: "aesthetic",
    slug: "aesthetic",
    name: "Aesthetic",
    tags: ["aesthetic", "pastel", "kawaii", "cute", "dreamcore", "y2k", "cozy", "pink", "purple"],
    seo: {
      title: "Aesthetic Wallpapers 4K — Y2K, Pastel & Cute Backgrounds | MR4K Walls",
      metaDescription:
        "Free aesthetic wallpapers in 4K — y2k backgrounds, pastel drops, cute phone wallpapers and dreamy desktop art for iPhone, Android and PC.",
      h1: "Aesthetic wallpapers",
      intro:
        "Soft gradients, y2k nostalgia and dreamy color — aesthetic 4K drops for every screen. Tap any wallpaper to preview it big and download it free.",
      ogImage: OG,
    },
  },
  {
    key: "gaming",
    slug: "gaming",
    name: "Gaming",
    tags: ["gaming", "gamer", "gaming-pfp", "doom", "squid-game", "esports", "setup", "cyberpunk"],
    seo: {
      title: "Gaming Wallpapers 4K — Desktop & Phone Backgrounds | MR4K Walls",
      metaDescription:
        "Free gaming wallpapers in 4K — dark gaming setups, desktop backgrounds, cyberpunk cities and game-inspired phone drops. Free download, no watermark.",
      h1: "Gaming wallpapers",
      intro:
        "Built for setups: dark gaming desktops, cyberpunk skylines and game-inspired phone drops in 4K. Tap any wallpaper to download it free.",
      ogImage: OG,
    },
  },
  {
    key: "neon",
    slug: "neon",
    name: "Neon & Cyberpunk",
    tags: ["neon", "cyberpunk", "synthwave", "glitch", "vaporwave"],
    seo: {
      title: "Neon & Cyberpunk Wallpapers 4K — Free Downloads | MR4K Walls",
      metaDescription:
        "Free neon wallpapers in 4K — cyberpunk cityscapes, synthwave gradients and glitch art for iPhone, Android and desktop. No watermark.",
      h1: "Neon & cyberpunk wallpapers",
      intro:
        "Electric color on black — neon cityscapes, synthwave grids and glitch art in crisp 4K. Tap any wallpaper to open it big and download it free.",
      ogImage: OG,
    },
  },
  {
    key: "skulls",
    slug: "skulls",
    name: "Skulls & Gangster",
    tags: ["skull", "skeleton", "skeletons", "gangster", "hoodie", "streetwear", "grunge"],
    seo: {
      title: "Skull & Gangster Wallpapers 4K — Free Downloads | MR4K Walls",
      metaDescription:
        "Free skull wallpapers in 4K — gangster backgrounds, skeleton streetwear art and dark drops for iPhone, Android and desktop. Download free.",
      h1: "Skull & gangster wallpapers",
      intro:
        "Streetwear skulls, skeleton attitude and gangster-style drops in 4K. Tap any wallpaper to preview it big and download it free.",
      ogImage: OG,
    },
  },
  {
    key: "animals",
    slug: "animals",
    name: "Cute Animals",
    tags: ["cat", "kitten", "dog", "puppy", "animal", "animals", "panda", "giraffe", "duck", "frog", "bear", "penguin", "corgi"],
    seo: {
      title: "Cute Animal Wallpapers 4K — Cats, Dogs & More, Free | MR4K Walls",
      metaDescription:
        "Free cute animal wallpapers in 4K — cats, dogs, pandas and cartoon animals for iPhone, Android and desktop backgrounds. No watermark.",
      h1: "Cute animal wallpapers",
      intro:
        "Cats with attitude, dogs with jobs, and the rest of the animal kingdom — in 4K. Tap any wallpaper to preview it big and download it free.",
      ogImage: OG,
    },
  },
];

/** Header dropdown order (categories only; PFPs link to /avatars separately). */
export const CATEGORY_NAV = CATEGORIES.map(({ key, slug, name }) => ({ key, slug, name }));

export const ALL_KEY = "all";

/** PFP sub-categories used by the /avatars gallery chips. */
export const PFP_CATEGORIES: WgCategory[] = [
  { key: "cat-pfp",       slug: "cat-pfp",       name: "Cat PFPs",       tags: ["cat-pfp"],              seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
  { key: "dog-pfp",       slug: "dog-pfp",       name: "Dog PFPs",       tags: ["dog-pfp"],              seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
  { key: "animal-pfp",    slug: "animal-pfp",    name: "Animal PFPs",    tags: ["animal-pfp"],           seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
  { key: "anime-pfp",     slug: "anime-pfp",     name: "Anime PFPs",     tags: ["anime-pfp", "anime-girl-pfp"], seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
  { key: "discord-pfp",   slug: "discord-pfp",   name: "Discord PFPs",   tags: ["discord-pfp", "discord"], seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
  { key: "gaming-pfp",    slug: "gaming-pfp",    name: "Gaming PFPs",    tags: ["gaming-pfp"],           seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
  { key: "cool-pfp",      slug: "cool-pfp",      name: "Cool PFPs",      tags: ["cool-pfp"],             seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
  { key: "aesthetic-pfp", slug: "aesthetic-pfp", name: "Aesthetic PFPs", tags: ["aesthetic-pfp"],        seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
  { key: "black-pfp",     slug: "black-pfp",     name: "Black PFPs",     tags: ["black-pfp"],            seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
  { key: "y2k-pfp",       slug: "y2k-pfp",       name: "Y2K PFPs",       tags: ["y2k-pfp"],              seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
  { key: "school-pfp",    slug: "school-pfp",    name: "School PFPs",    tags: ["school-pfp"],           seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
  { key: "funny-pfp",     slug: "funny-pfp",     name: "Funny PFPs",     tags: ["funny-pfp"],            seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
];

/** Legacy shape kept for existing gallery components (chips: key + label). */
export const GALLERY_CATEGORIES = CATEGORIES.map(({ key, name, tags }) => ({ key, label: name, tags }));

export function getCategory(key: string | null | undefined): WgCategory | null {
  if (!key || key === ALL_KEY) return null;
  return (
    CATEGORIES.find((c) => c.key === key) ??
    PFP_CATEGORIES.find((c) => c.key === key) ??
    null
  );
}

export function getCategoryBySlug(slug: string): WgCategory | null {
  return CATEGORIES.find((c) => c.slug === slug) ?? null;
}

/** Build the Prisma where-clause for a category (used by /api/gallery). */
export function categoryWhere(cat: WgCategory): Prisma.ImageWhereInput {
  const or: Prisma.ImageWhereInput[] = [{ tags: { hasSome: cat.tags } }];
  if (cat.collectionSlugs?.length) {
    or.push({ collection: { isPublished: true, slug: { in: cat.collectionSlugs } } });
  }
  if (cat.matchAvatars) or.push({ isAvatar: true });
  return { OR: or };
}
