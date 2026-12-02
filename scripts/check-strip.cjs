// scripts/check-strip.cjs — why do July uploads miss the homepage strip?
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

(async () => {
  const row = await prisma.image.findUnique({
    where: { slug: "smoking-skull-sunglasses-dark-wallpaper-4k" },
    select: { slug: true, sortOrder: true, createdAt: true, isAdult: true, isAvatar: true, collectionId: true, deviceType: true, updatedAt: true },
  });
  console.log("smoking-skull row:", row);

  const dist = await prisma.image.groupBy({
    by: ["sortOrder"], _count: { _all: true },
    where: { isAdult: false, isAvatar: false },
    orderBy: { sortOrder: "asc" },
  });
  console.log("sortOrder distribution:", dist.map(d => `${d.sortOrder}:${d._count._all}`).join(" | "));

  const strip = await prisma.image.findMany({
    where: {
      isAdult: false, isAvatar: false,
      OR: [{ collectionId: null }, { collection: { isPublished: true } }],
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: 8,
    select: { slug: true, sortOrder: true, createdAt: true },
  });
  console.log("── strip (take 8) ──");
  for (const r of strip) console.log(`sort=${r.sortOrder} ${r.createdAt.toISOString().slice(0, 10)} ${r.slug}`);

  await prisma.$disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
