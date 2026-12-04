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
 "Moody, high-contrast, made for OLED screens. This page pulls together every dark wallpaper on the site — gothic characters, shadowy creatures, midnight scenes, cursed card art and near-black minimal drops — so you never have to dig for the moody stuff. Tap any wallpaper to view it full-size and download it in 4K.",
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
 "Cut 9:16 and tuned for the lock screen — dark iPhone drops, black Android backgrounds and clean home-screen art. Everything on this page fits the lock screen first: spooky characters, moody scenes and AMOLED blacks that look right under the clock. Grab the high-res download and set it in seconds.",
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
 "Pure blacks and deep contrast that save battery on OLED screens and make every icon pop. This page collects the black-background drops: minimal skeleton line art, peeking characters, neon-on-black designs and pure AMOLED blanks. Every background is 4K and kind to your battery.",
 ogImage: OG,
 },
 },
 {
 key: "backgrounds",
 slug: "background-wallpapers",
 name: "Backgrounds",
 tags: ["background", "clean"],
 seo: {
 title: "Wallpaper Backgrounds 4K — Clean & Minimal Phone Backgrounds | MR4K Walls",
 metaDescription:
 "Wallpaper backgrounds in 4K — clean minimal backgrounds, cute icons, aurora skies and simple phone backgrounds for iPhone, Android and desktop.",
 h1: "Wallpaper backgrounds",
 intro:
 "Simple backgrounds that let your icons breathe: clean cartoon moons, smiling suns, fluffy clouds, aurora night skies and other no-clutter drops in crisp 4K. Everything here is cut for phone screens and downloads free — pick a background, set it, done.",
 ogImage: OG,
 },
 },
 {
 key: "anime",
 slug: "anime-wallpapers",
 name: "Anime",
 tags: ["anime", "anime-style", "manga", "anime-scenery", "anime-pfp", "anime-girl-pfp"],
 seo: {
 title: "Anime Wallpapers 4K — Phone & Desktop Backgrounds | MR4K Walls",
 metaDescription:
 "Anime wallpapers in 4K — dark anime backgrounds, cinematic scenery and anime PFPs for iPhone, Android and desktop.",
 h1: "Anime wallpapers",
 intro:
 "Anime scenes, cinematic scenery and anime PFPs — every drop in crisp 4K. Expect moody manga-style art, masked swordsmen and character close-ups, all cut for phone screens and desktop setups. Hunting specifically for the shadowy side of anime? The dark anime page keeps those drops together.",
 ogImage: OG,
 },
 },
 {
 key: "dark-anime",
 slug: "dark-anime-wallpapers",
 name: "Dark Anime",
 tags: ["dark-anime", "demon-slayer"],
 collectionSlugs: ["anime-wallpaper-iphone", "demon-slayer-wallpaper"],
 seo: {
 title: "Dark Anime Wallpapers 4K — Gothic Anime & Demon Slayer Backgrounds | MR4K Walls",
 metaDescription:
 "Dark anime wallpapers in 4K — gothic anime characters, demon-slayer art, shadowy anime boys and girls for iPhone, Android and desktop.",
 h1: "Dark anime wallpapers",
 intro:
 "The shadowy side of anime in crisp 4K: hooded anime boys with glowing eyes, gothic maids, fox-masked sorcerers and Demon Slayer legends like Akaza, Muzan and Nezuko. Every background is cut for phone lock screens and desktop setups — tap any drop to view it full-size and grab the free 4K download.",
 ogImage: OG,
 },
 },
 {
 key: "horror",
 slug: "horror-wallpapers",
 name: "Horror & Ghosts",
 tags: ["horror", "ghost", "creepy", "scary", "spooky", "halloween", "cursed", "grim-reaper"],
 collectionSlugs: ["cute-ghost-wallpaper"],
 seo: {
 title: "Horror & Ghost Wallpapers 4K — Scary Backgrounds | MR4K Walls",
 metaDescription:
 "Horror wallpapers in 4K — ghost backgrounds, scary lock screens, cursed art and Halloween drops for iPhone, Android and desktop.",
 h1: "Horror & ghost wallpapers",
 intro:
 "Ghosts, grim reapers and cursed drops — the spooky side of MR4K Walls in 4K. This page holds every kind of spooky: little cartoon ghosts, creepy marionette dolls, haunted houses, skull chimes and full haunted-card art. Cute-spooky and properly-scary both live here — pick your poison.",
 ogImage: OG,
 },
 },
 {
 key: "gothic",
 slug: "gothic-wallpapers",
 name: "Gothic",
 tags: ["gothic", "goth", "gothic-girl"],
 seo: {
 title: "Gothic Wallpapers 4K — Dark Gothic Art & Goth Aesthetic | MR4K Walls",
 metaDescription:
 "Gothic wallpapers in 4K — gothic dolls, queens and cathedrals, moody goth aesthetic backgrounds for iPhone, Android and desktop.",
 h1: "Gothic wallpapers",
 intro:
 "Lace, shadow and candlelight — the goth aesthetic in crisp 4K. This page gathers the gothic drops: pale gothic dolls with glowing eyes, skeleton queens in crowns, haunted cathedrals and romantic dark art that looks killer under a lock-screen clock. If it would hang in a Victorian drawing room after midnight, it lives here.",
 ogImage: OG,
 },
 },
 {
 key: "brawl-stars",
 slug: "brawl-stars-wallpapers",
 name: "Brawl Stars",
 tags: ["brawl-stars", "brawl", "sirius", "melodie", "kenji", "colt", "nita", "spike", "edgar", "leon", "bibi", "crow", "mortis", "fang", "bull", "dynamike", "el-primo", "barley", "poco", "rico"],
 collectionSlugs: [
 "nita-brawl-stars", "spike-brawl-stars", "edgar-brawl-stars", "leon-brawl-stars",
 "bibi-brawl-stars", "colt-brawl-stars", "kenji-brawl-stars", "sirius-brawl-stars",
 "melodie-brawl-stars", "brawl-stars-wallpaper",
 ],
 seo: {
 title: "Brawl Stars Wallpapers 4K — Sirius, Spike, Colt, Fang, Edgar, Mortis & More | MR4K Walls",
 metaDescription:
 "Brawl Stars wallpapers in 4K for every brawler main — Sirius, Spike, Colt, Fang, Edgar, Mortis, Melodie, Kenji, Nita, Leon, Bibi and Crow backgrounds for phone and desktop.",
 h1: "Brawl Stars wallpapers",
 intro:
 "Every brawler main is here: Sirius, Spike, Colt, Fang, Edgar, Mortis, Melodie, Kenji, Nita, Leon, Bibi, Crow and the rest of the roster — character art, pastel brawler scenes and phone-perfect drops. Tap your main to view it full-size, then set it as your lock screen before the next match loads.",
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
 "Wallpapers with a punchline — cartoon chaos, sarcastic animals and meme energy in crisp 4K. This page is the joke drawer: goofy skeletons, dramatic cats, pumpkins with attitude and characters that talk back every time you unlock your phone.",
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
 "Soft gradients, y2k nostalgia and dreamy color — aesthetic 4K drops for every screen. Look here for purple night skies, pastel spooky-cute characters, moon-and-cat scenes and cozy vibes that make your home screen feel like a mood board.",
 ogImage: OG,
 },
 },
 {
 key: "girls",
 slug: "girl-wallpapers",
 name: "Girls",
 tags: ["girl", "anime-girl", "goth-girl", "female"],
 seo: {
 title: "Girl Wallpapers 4K — Anime Girls, Goth Girls & Girly Backgrounds | MR4K Walls",
 metaDescription:
 "Girl wallpapers in 4K — anime girls, goth girls, girly aesthetic backgrounds and cute character art for iPhone, Android and desktop.",
 h1: "Girl wallpapers",
 intro:
 "Girl character art and girly-aesthetic drops in crisp 4K: winking anime girls with glasses, gothic dolls, skeleton queens and soft pastel scenes made for home screens and lock screens. Cute, moody or full goth-girl energy — every background downloads free in 4K, no account needed.",
 ogImage: OG,
 },
 },
 {
 key: "purple",
 slug: "purple-wallpapers",
 name: "Purple",
 tags: ["purple"],
 seo: {
 title: "Purple Wallpapers 4K — Violet & Neon Purple Backgrounds | MR4K Walls",
 metaDescription:
 "Purple wallpapers in 4K — purple moon skies, violet neon characters and lavender-dark backgrounds for iPhone, Android and desktop.",
 h1: "Purple wallpapers",
 intro:
 "Purple everything — moonlit violet skies, neon purple skeletons, lavender-dark anime scenes and royal purple character art in crisp 4K. Purple reads midnight-royal on AMOLED screens, which makes it the easiest color to build a lock screen around. Tap any drop for the full-size view and free download.",
 ogImage: OG,
 },
 },
 {
 key: "patterns",
 slug: "pattern-wallpapers",
 name: "Patterns",
 tags: ["pattern", "patterns"],
 seo: {
 title: "Pattern Wallpapers 4K — Cute Repeating Backgrounds | MR4K Walls",
 metaDescription:
 "Pattern wallpapers in 4K — pink bows, clouds, diamonds and floral repeating patterns for iPhone, Android and desktop backgrounds.",
 h1: "Pattern wallpapers",
 intro:
 "Repeating patterns made for screens: coquette pink bows, soft clouds, black-and-gold diamonds and ditsy florals — all in crisp 4K. Patterns hide smudges, look tidy behind app grids and never fight with your icons. Grab a pattern, set it as your lock screen and enjoy the order.",
 ogImage: OG,
 },
 },
 {
 key: "textures",
 slug: "texture-wallpapers",
 name: "Textures",
 tags: ["texture"],
 seo: {
 title: "Texture Wallpapers 4K — Grunge & Textured Backgrounds | MR4K Walls",
 metaDescription:
 "Texture wallpapers in 4K — grunge textures, argyle gem patterns, splatter art and weathered surfaces for iPhone, Android and desktop.",
 h1: "Texture wallpapers",
 intro:
 "Wallpapers with feel to them — grunge splatter, weathered wood, argyle gem textures and gritty surfaces in crisp 4K. Textured backgrounds add depth without noise: they read almost solid at lock-screen distance but reward a closer look. Pick a texture, set it, and let the surface do the talking.",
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
 "Built for setups: dark gaming desktops, cyberpunk skylines and game-inspired phone drops in 4K. This page stacks DOOM-inspired art, Squid Game scenes, hacker-mask neon and battle-ready characters — everything your lock screen needs before the next round.",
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
 "Electric color on black — neon cityscapes, synthwave grids and glitch art in crisp 4K. This page glows: neon hooded figures, glowing playing cards, hacker masks and cyberpunk characters that pop hardest on AMOLED screens.",
 ogImage: OG,
 },
 },
 {
 key: "villain",
 slug: "villain-wallpapers",
 name: "Villains",
 tags: ["villain"],
 seo: {
 title: "Villain Wallpapers 4K — Joker, Evil Smile & Dark Villain Aesthetic | MR4K Walls",
 metaDescription:
 "Villain wallpapers in 4K — joker card art, evil-smile anime boys, hooded villains and dark aesthetic backgrounds for iPhone, Android and desktop.",
 h1: "Villain wallpapers",
 intro:
 "For everyone who roots for the bad guy: hooded figures with glowing red eyes, joker card art, evil-smile anime villains and neon gamblers in crisp 4K. Dark villain energy for your lock screen — tap any character to view it full-size and download it free.",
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
 "Streetwear skulls, skeleton attitude and gangster-style drops in 4K. This page is the whole bone closet: flag-faced USA skulls, punk mohawks with guitars, smoking skulls, leather-jacket bikers and middle-finger duos — all cut for phone and desktop.",
 ogImage: OG,
 },
 },
 {
 key: "animals",
 slug: "animals-wallpapers",
 name: "Cute Animals",
 tags: ["cat", "kitten", "dog", "puppy", "animal", "animals", "panda", "giraffe", "duck", "frog", "bear", "penguin", "corgi", "bunny", "rabbit"],
 seo: {
 title: "Cute Animal Wallpapers 4K — Cats, Dogs & More | MR4K Walls",
 metaDescription:
 "cute animal wallpapers in 4K — cats, dogs, pandas and cartoon animals for iPhone, Android and desktop backgrounds.",
 h1: "Cute animal wallpapers",
 intro:
 "Cats with attitude, dogs with jobs, and the rest of the animal kingdom — in 4K. Expect black cats with glowing eyes, sleepy headphone bats, fluffy spiders, owls on pumpkins and every other animal that deserves your lock screen.",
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
