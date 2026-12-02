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
 title: string; // <title> tag
 metaDescription: string;
 h1: string;
 intro: string; // paragraph under the H1
 ogImage: string; // absolute og image URL (og-image.webp)
 };
}

const OG = "https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev/og-image.webp";

export const CATEGORIES: WgCategory[] = [
 {
 key: "dark",
 slug: "dark-wallpapers",
 name: "Dark",
 tags: ["dark", "dark-aesthetic", "gothic", "haunted", "midnight", "nocturnal", "shadow", "mystery", "dark-pfp", "dark-anime"],
 collectionSlugs: ["dark-creatures-world", "the-defiant-manifesto"],
 seo: {
 title: "Dark Wallpapers 4K — Phone & Desktop Backgrounds | MR4K Walls",
 metaDescription:
 "Dark wallpapers in 4K: moody phone backgrounds, black AMOLED lock screens and gothic desktop art for iPhone, Android and PC.",
 h1: "Dark wallpapers",
 intro:
 "Moody, high-contrast, made for OLED screens. Browse every dark wallpaper below — tap any image to view it full-size and download it in 4K.",
 ogImage: OG,
 },
 },
 {
 key: "lock-screen",
 slug: "lock-screen-wallpapers",
 name: "Lock Screen",
 tags: ["lock-screen", "lock-screen-wallpaper", "home-screen-wallpaper", "iphone-15-pro", "galaxy-s24-ultra", "badge-new"],
 seo: {
 title: "Lock Screen Wallpapers 4K — iPhone & Android Backgrounds | MR4K Walls",
 metaDescription:
 "Lock screen wallpapers in 4K for iPhone and Android — dark, AMOLED black, aesthetic and funny backgrounds cut 9:16 for a perfect fit.",
 h1: "Lock screen wallpapers",
 intro:
 "Cut 9:16 and tuned for the lock screen — dark iPhone drops, black Android backgrounds and clean home-screen art.",
 ogImage: OG,
 },
 },
 {
 key: "amoled",
 slug: "amoled-wallpapers",
 name: "AMOLED & Black",
 tags: ["amoled", "amoled-dark", "black", "black-background", "black-pfp", "minimalist", "minimal", "high-contrast"],
 seo: {
 title: "AMOLED Black Wallpapers 4K — Battery-Friendly Blacks | MR4K Walls",
 metaDescription:
 "AMOLED black wallpapers in 4K — pure black backgrounds, minimalist dark art and battery-saving lock screens for OLED phones.",
 h1: "AMOLED & black wallpapers",
 intro:
 "Pure blacks and deep contrast that save battery on OLED screens and make every icon pop. Every background is 4K",
 ogImage: OG,
 },
 },
 {
 key: "anime",
 slug: "anime-wallpapers",
 name: "Anime",
 tags: ["anime", "anime-style", "dark-anime", "demon-slayer", "manga", "anime-scenery", "anime-pfp", "anime-girl-pfp"],
 collectionSlugs: ["demon-slayer-wallpaper", "anime-wallpaper-iphone"],
 seo: {
 title: "Anime Wallpapers 4K — Phone & Desktop Backgrounds | MR4K Walls",
 metaDescription:
 "Anime wallpapers in 4K — dark anime backgrounds, cinematic scenery and anime PFPs for iPhone, Android and desktop.",
 h1: "Anime wallpapers",
 intro:
 "Dark anime scenes, cinematic scenery and anime PFPs — every drop in crisp 4K.",
 ogImage: OG,
 },
 },
 {
 key: "horror",
 slug: "horror-wallpapers",
 name: "Horror & Ghosts",
 tags: ["horror", "ghost", "creepy", "scary", "spooky", "halloween", "cursed", "grim-reaper"],
 seo: {
 title: "Horror & Ghost Wallpapers 4K — Scary Backgrounds | MR4K Walls",
 metaDescription:
 "Horror wallpapers in 4K — ghost backgrounds, scary lock screens, cursed art and Halloween drops for iPhone, Android and desktop.",
 h1: "Horror & ghost wallpapers",
 intro:
 "Ghosts, grim reapers and cursed drops — the spooky side of MR4K Walls in 4K.",
 ogImage: OG,
 },
 },
 {
 key: "brawl-stars",
 slug: "brawl-stars-wallpapers",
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
 "Brawl Stars wallpapers in 4K — Sirius, Colt, Melodie, Kenji, Nita, Edgar and more brawler backgrounds for phone and desktop.",
 h1: "Brawl Stars wallpapers",
 intro:
 "Every brawler drop in one place — Sirius, Colt, Melodie, Kenji, Nita and the rest, in crisp 4K for your phone.",
 ogImage: OG,
 },
 },
 {
 key: "funny",
 slug: "funny-wallpapers",
 name: "Funny & Memes",
 tags: ["funny-wallpapers", "funny-animals", "funny", "dark-humor", "cartoon", "cartoon-doodles", "meme", "sloth"],
 collectionSlugs: ["dont-touch-my-phone-wallpaper"],
 seo: {
 title: "Funny Wallpapers 4K — Meme Backgrounds for Phone & Desktop | MR4K Walls",
 metaDescription:
 "Funny wallpapers in 4K — meme phone backgrounds, cartoon chaos, dark humor drops and silly desktop art for iPhone, Android and PC.",
 h1: "Funny & meme wallpapers",
 intro:
 "Wallpapers with a punchline — cartoon chaos, sarcastic animals and meme energy in crisp 4K.",
 ogImage: OG,
 },
 },
 {
 key: "aesthetic",
 slug: "aesthetic-wallpapers",
 name: "Aesthetic",
 tags: ["aesthetic", "pastel", "kawaii", "cute", "dreamcore", "y2k", "cozy", "pink", "purple"],
 collectionSlugs: ["black-and-white-wallpaper"],
 seo: {
 title: "Aesthetic Wallpapers 4K — Y2K, Pastel & Cute Backgrounds | MR4K Walls",
 metaDescription:
 "Aesthetic wallpapers in 4K — Y2K backgrounds, pastel drops, cute phone wallpapers and dreamy desktop art for iPhone, Android and PC.",
 h1: "Aesthetic wallpapers",
 intro:
 "Soft gradients, y2k nostalgia and dreamy color — aesthetic 4K drops for every screen.",
 ogImage: OG,
 },
 },
 {
 key: "gaming",
 slug: "gaming-wallpapers",
 name: "Gaming",
 tags: ["gaming", "gamer", "gaming-pfp", "doom", "squid-game", "esports", "setup", "cyberpunk"],
 collectionSlugs: ["doom-the-dark-ages-wallpaper", "squid-game-wallpaper"],
 seo: {
 title: "Gaming Wallpapers 4K — Desktop & Phone Backgrounds | MR4K Walls",
 metaDescription:
 "Gaming wallpapers in 4K — dark gaming setups, cyberpunk cities, esports art and game-inspired phone backgrounds.",
 h1: "Gaming wallpapers",
 intro:
 "Built for setups: dark gaming desktops, cyberpunk skylines and game-inspired phone drops in 4K.",
 ogImage: OG,
 },
 },
 {
 key: "neon",
 slug: "neon-wallpapers",
 name: "Neon & Cyberpunk",
 tags: ["neon", "cyberpunk", "synthwave", "glitch", "vaporwave"],
 seo: {
 title: "Neon & Cyberpunk Wallpapers 4K — Phone & Desktop Backgrounds | MR4K Walls",
 metaDescription:
 "Neon wallpapers in 4K — cyberpunk cityscapes, synthwave gradients and glitch art for iPhone, Android and desktop.",
 h1: "Neon & cyberpunk wallpapers",
 intro:
 "Electric color on black — neon cityscapes, synthwave grids and glitch art in crisp 4K.",
 ogImage: OG,
 },
 },
 {
 key: "skulls",
 slug: "skulls-wallpapers",
 name: "Skulls & Gangster",
 tags: ["skull", "skeleton", "skeletons", "gangster", "hoodie", "streetwear", "grunge"],
 collectionSlugs: ["smoking-wallpaper", "rebel-territory", "skeleton-wallpaper", "middle-finger-wallpaper"],
 seo: {
 title: "Skull & Gangster Wallpapers 4K — Phone & Desktop Backgrounds | MR4K Walls",
 metaDescription:
 "Skull wallpapers in 4K — gangster backgrounds, skeleton streetwear art and grunge drops for iPhone, Android and desktop.",
 h1: "Skull & gangster wallpapers",
 intro:
 "Streetwear skulls, skeleton attitude and gangster-style drops in 4K.",
 ogImage: OG,
 },
 },
 {
 key: "animals",
 slug: "animals-wallpapers",
 name: "Cute Animals",
 tags: ["cat", "kitten", "dog", "puppy", "animal", "animals", "panda", "giraffe", "duck", "frog", "bear", "penguin", "corgi"],
 seo: {
 title: "Cute Animal Wallpapers 4K — Cats, Dogs & More | MR4K Walls",
 metaDescription:
 "cute animal wallpapers in 4K — cats, dogs, pandas and cartoon animals for iPhone, Android and desktop backgrounds.",
 h1: "Cute animal wallpapers",
 intro:
 "Cats with attitude, dogs with jobs, and the rest of the animal kingdom — in 4K.",
 ogImage: OG,
 },
 },
];

/** Header dropdown order (categories only; PFPs link to /avatars separately). */
export const CATEGORY_NAV = CATEGORIES.map(({ key, slug, name }) => ({ key, slug, name }));

export const ALL_KEY = "all";

/** PFP sub-categories used by the /avatars gallery chips. */
export const PFP_CATEGORIES: WgCategory[] = [
 { key: "cat-pfp", slug: "cat-pfp", name: "Cat PFPs", tags: ["cat-pfp"], seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
 { key: "dog-pfp", slug: "dog-pfp", name: "Dog PFPs", tags: ["dog-pfp"], seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
 { key: "animal-pfp", slug: "animal-pfp", name: "Animal PFPs", tags: ["animal-pfp"], seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
 { key: "anime-pfp", slug: "anime-pfp", name: "Anime PFPs", tags: ["anime-pfp", "anime-girl-pfp"], seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
 { key: "discord-pfp", slug: "discord-pfp", name: "Discord PFPs", tags: ["discord-pfp", "discord"], seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
 { key: "gaming-pfp", slug: "gaming-pfp", name: "Gaming PFPs", tags: ["gaming-pfp"], seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
 { key: "cool-pfp", slug: "cool-pfp", name: "Cool PFPs", tags: ["cool-pfp"], seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
 { key: "aesthetic-pfp", slug: "aesthetic-pfp", name: "Aesthetic PFPs", tags: ["aesthetic-pfp"], seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
 { key: "black-pfp", slug: "black-pfp", name: "Black PFPs", tags: ["black-pfp"], seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
 { key: "y2k-pfp", slug: "y2k-pfp", name: "Y2K PFPs", tags: ["y2k-pfp"], seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
 { key: "school-pfp", slug: "school-pfp", name: "School PFPs", tags: ["school-pfp"], seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
 { key: "funny-pfp", slug: "funny-pfp", name: "Funny PFPs", tags: ["funny-pfp"], seo: { title: "", metaDescription: "", h1: "", intro: "", ogImage: "" } },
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
