// scripts/find-whereabouts.cjs — locate specific images and diagnose visibility
const { PrismaClient } = require("@prisma/client");
const dims = require("../lib/image-dims.json");

const prisma = new PrismaClient();

const ratio = (slug) => {
  const d = dims[slug];
  return d ? (d[0] / d[1]).toFixed(2) : "??";
};

(async () => {
  const rows = await prisma.image.findMany({
    where: {
      OR: [
        { title: { contains: "smok", mode: "insensitive" } },
        { slug: { contains: "smok", mode: "insensitive" } },
        { title: { contains: "doom", mode: "insensitive" } },
        { slug: { contains: "doom", mode: "insensitive" } },
        { title: { contains: "slayer", mode: "insensitive" } },
        { slug: { contains: "slayer", mode: "insensitive" } },
        { title: { contains: "squid", mode: "insensitive" } },
        { slug: { contains: "squid", mode: "insensitive" } },
        { title: { contains: "cigar", mode: "insensitive" } },
        { slug: { contains: "cigar", mode: "insensitive" } },
      ],
    },
    select: {
      slug: true, title: true, deviceType: true, isAdult: true,
      isAvatar: true, tags: true, sortOrder: true,
      collection: { select: { slug: true, isPublished: true } },
    },
    take: 40,
  });

  for (const r of rows) {
    console.log(
      [
        r.slug,
        `dev=${r.deviceType ?? "-"}`,
        `adult=${r.isAdult}`,
        `avatar=${r.isAvatar}`,
        `ratio=${ratio(r.slug)}`,
        `sort=${r.sortOrder}`,
        r.collection ? `col=${r.collection.slug}(${r.collection.isPublished ? "pub" : "UNPUB"})` : "col=-",
        `tags=[${r.tags.slice(0, 4).join(",")}]`,
      ].join(" | ")
    );
  }
  console.log("total:", rows.length);
  await prisma.$disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
