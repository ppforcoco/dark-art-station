// scripts/find-squid.cjs — squid game rows + collection membership check
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

(async () => {
  const squid = await prisma.image.findMany({
    where: {
      OR: [
        { title: { contains: "squid", mode: "insensitive" } },
        { slug: { contains: "squid", mode: "insensitive" } },
      ],
    },
    select: { slug: true, deviceType: true, isAdult: true, tags: true,
      collection: { select: { slug: true, isPublished: true } } },
    take: 12,
  });
  for (const r of squid) {
    console.log(
      [r.slug, `dev=${r.deviceType ?? "-"}`, `adult=${r.isAdult}`,
        r.collection ? `col=${r.collection.slug}(${r.collection.isPublished ? "pub" : "UNPUB"})` : "col=-",
        `tags=[${r.tags.slice(0, 4).join(",")}]`].join(" | ")
    );
  }
  console.log("squid total:", squid.length);

  // Which collections exist at all (published) + how many images each
  const cols = await prisma.collection.findMany({
    where: { isPublished: true },
    select: { slug: true, rootSlug: true, _count: { select: { images: true } } },
    orderBy: { slug: "asc" },
  });
  for (const c of cols) console.log(`col ${c.slug} root=${c.rootSlug ? "Y" : "N"} imgs=${c._count.images}`);

  await prisma.$disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
