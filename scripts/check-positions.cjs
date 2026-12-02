// scripts/check-positions.cjs — where do doom/squid/smoking land in their category pages?
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const CATS = {
  gaming: {
    tags: ["gaming", "gaming-setup", "gaming-wallpaper", "videogame", "esports", "gaming-pfp"],
    collectionSlugs: ["doom-the-dark-ages-wallpaper", "squid-game-wallpaper"],
  },
  skulls: {
    tags: ["skull", "skeleton", "skull-art", "gangster", "biker", "grim-reaper"],
    collectionSlugs: ["smoking-wallpaper", "rebel-territory", "skeleton-wallpaper", "middle-finger-wallpaper"],
  },
};

(async () => {
  for (const [name, cat] of Object.entries(CATS)) {
    const where = {
      isAdult: false,
      OR: [
        { tags: { hasSome: cat.tags } },
        { collection: { isPublished: true, slug: { in: cat.collectionSlugs } } },
      ],
    };
    const total = await prisma.image.count({ where });
    const list = await prisma.image.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: { slug: true, sortOrder: true, createdAt: true },
    });
    console.log(`── ${name}: total ${total} ──`);
    const targets = ["doom-slayer-shield-wallpaper-4k", "squid-game-vip-masked-dark-4k",
      "young-hee-doll-red-light-green-light-4k", "smoking-skull-sunglasses-dark-wallpaper-4k",
      "mafia-smoking-wallpaper-cigar-lighter-suit-dark-4k"];
    for (const t of targets) {
      const pos = list.findIndex(x => x.slug === t);
      if (pos >= 0) console.log(`  page ${Math.floor(pos / 24) + 1} pos ${pos + 1}: ${t}`);
      else console.log(`  NOT in list: ${t}`);
    }
    console.log(`  page-1 newest: ${list.slice(0, 3).map(x => x.slug.slice(0, 30)).join(" | ")}`);
  }
  await prisma.$disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
