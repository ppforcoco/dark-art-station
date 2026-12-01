// lib/wallpaper-categories.ts
//
// Category chips for the one-page gallery (homepage) and the /avatars PFP
// gallery. A category matches an image when ANY of the image's tags is in
// `tags`, or — for `collectionSlugs` — when the image belongs to one of
// those collections.
//
// Chip tag sets are derived from the Search Console query data (what people
// actually search: dark wallpapers 4k, iphone lock screen dark wallpaper 4k,
// black android lock screen wallpaper, ghost wallpaper, gangster skull
// wallpaper 4k, brawl stars wallpapers, funny pfps...) mapped onto the real
// tags editors use in the admin panel.

export interface WgCategory {
  key: string;
  label: string;
  tags: string[];
  /** Images in these collections also count for this category. */
  collectionSlugs?: string[];
  /** Also match any image flagged as an avatar (pfp). */
  matchAvatars?: boolean;
}

export const GALLERY_CATEGORIES: WgCategory[] = [
  {
    key: "lock-screen",
    label: "🔒 Lock Screen",
    tags: ["lock-screen", "lock-screen-wallpaper", "home-screen-wallpaper", "iphone-15-pro", "galaxy-s24-ultra"],
  },
  {
    key: "dark-gothic",
    label: "🖤 Dark & Gothic",
    tags: ["dark", "gothic", "dark-aesthetic", "haunted", "midnight", "nocturnal", "shadow", "mystery", "dark-pfp"],
  },
  {
    key: "amoled-black",
    label: "⬛ AMOLED & Black",
    tags: ["amoled", "amoled-dark", "black", "black-background", "black-pfp", "minimalist", "minimal", "high-contrast"],
  },
  {
    key: "horror-ghost",
    label: "👻 Horror & Ghosts",
    tags: ["horror", "ghost", "creepy", "scary", "spooky", "halloween", "cursed", "grim-reaper"],
  },
  {
    key: "skull-gangster",
    label: "💀 Skulls & Gangster",
    tags: ["skull", "skeleton", "skeletons", "gangster", "hoodie", "streetwear", "grunge"],
  },
  {
    key: "brawl-stars",
    label: "⭐ Brawl Stars",
    tags: ["brawl-stars", "brawl", "sirius", "melodie", "kenji", "colt", "nita", "spike", "edgar", "leon", "bibi", "crow", "mortis"],
    collectionSlugs: [
      "nita-brawl-stars", "spike-brawl-stars", "edgar-brawl-stars", "leon-brawl-stars",
      "bibi-brawl-stars", "colt-brawl-stars", "kenji-brawl-stars", "sirius-brawl-stars",
      "melodie-brawl-stars", "brawl-stars-wallpaper",
    ],
  },
  {
    key: "anime",
    label: "🗡️ Anime",
    tags: ["anime", "anime-style", "dark-anime", "demon-slayer", "manga", "anime-scenery", "anime-pfp", "anime-girl-pfp"],
  },
  {
    key: "funny",
    label: "🤪 Funny & Memes",
    tags: ["funny-wallpapers", "funny-animals", "funny", "dark-humor", "cartoon", "cartoon-doodles", "meme", "sloth"],
  },
  {
    key: "funny-pfps",
    label: "😂 Funny PFPs",
    tags: [
      "funny-pfp", "cat-pfp", "dog-pfp", "animal-pfp", "discord-pfp", "cool-pfp",
      "y2k-pfp", "aesthetic-pfp", "school-pfp", "gaming-pfp", "cartoon-pfp",
    ],
    matchAvatars: true,
  },
  {
    key: "neon-cyberpunk",
    label: "🌆 Neon & Cyberpunk",
    tags: ["neon", "cyberpunk", "synthwave", "glitch", "vaporwave"],
  },
  {
    key: "gaming",
    label: "🎮 Gaming",
    tags: ["gaming", "gamer", "gaming-pfp", "doom", "squid-game", "esports", "setup"],
  },
  {
    key: "animals",
    label: "🐼 Cute Animals",
    tags: ["cat", "kitten", "dog", "puppy", "animal", "animals", "panda", "giraffe", "duck", "frog", "bear", "penguin", "corgi"],
  },
  {
    key: "aesthetic",
    label: "✨ Aesthetic",
    tags: ["aesthetic", "pastel", "kawaii", "cute", "dreamcore", "y2k", "cozy"],
  },
];

export const ALL_KEY = "all";

/** Chips for the /avatars pfp gallery — subsets of the avatar tag vocabulary. */
export const PFP_CATEGORIES: WgCategory[] = [
  { key: "cat-pfp",        label: "🐱 Cat PFPs",        tags: ["cat-pfp"] },
  { key: "dog-pfp",        label: "🐶 Dog PFPs",        tags: ["dog-pfp"] },
  { key: "animal-pfp",     label: "🦊 Animal PFPs",     tags: ["animal-pfp"] },
  { key: "anime-pfp",      label: "🗡️ Anime PFPs",      tags: ["anime-pfp", "anime-girl-pfp"] },
  { key: "discord-pfp",    label: "💬 Discord PFPs",    tags: ["discord-pfp", "discord"] },
  { key: "gaming-pfp",     label: "🎮 Gaming PFPs",     tags: ["gaming-pfp"] },
  { key: "cool-pfp",       label: "😎 Cool PFPs",       tags: ["cool-pfp"] },
  { key: "aesthetic-pfp",  label: "✨ Aesthetic PFPs",  tags: ["aesthetic-pfp"] },
  { key: "black-pfp",      label: "⬛ Black PFPs",       tags: ["black-pfp"] },
  { key: "y2k-pfp",        label: "💿 Y2K PFPs",        tags: ["y2k-pfp"] },
  { key: "school-pfp",     label: "🎒 School PFPs",     tags: ["school-pfp"] },
  { key: "funny-pfp",      label: "🤪 Funny PFPs",      tags: ["funny-pfp"] },
];

export function getCategory(key: string | null | undefined): WgCategory | null {
  if (!key || key === ALL_KEY) return null;
  return (
    GALLERY_CATEGORIES.find((c) => c.key === key) ??
    PFP_CATEGORIES.find((c) => c.key === key) ??
    null
  );
}
