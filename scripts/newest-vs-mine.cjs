// scripts/newest-vs-mine.cjs — what the homepage strip shows vs the user's drops
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

(async () => {
  const newest = await prisma.image.findMany({
    where: {
      isAdult: false, isAvatar: false,
      OR: [{ collectionId: null }, { collection: { isPublished: true } }],
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: 14,
    select: { slug: true, createdAt: true, collection: { select: { slug: true } } },
  });
  console.log("── newest 14 (homepage strip candidates) ──");
  for (const r of newest)
    console.log(`${r.createdAt.toISOString().slice(0, 10)} ${r.slug} ${r.collection ? `[${r.collection.slug}]` : ""}`);

  const mine = await prisma.image.findMany({
    where: {
      OR: [
        { collection: { slug: { in: ["smoking-wallpaper", "rebel-territory", "doom-the-dark-ages-wallpaper", "squid-game-wallpaper"] } } },
        { slug: { contains: "smok", mode: "insensitive" } },
        { slug: { contains: "doom", mode: "insensitive" } },
        { slug: { contains: "squid", mode: "insensitive" } },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 8,
    select: { slug: true, createdAt: true, collection: { select: { slug: true } } },
  });
  console.log("── newest of the user's drops ──");
  for (const r of mine)
    console.log(`${r.createdAt.toISOString().slice(0, 10)} ${r.slug} ${r.collection ? `[${r.collection.slug}]` : ""}`);

  await prisma.$disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
