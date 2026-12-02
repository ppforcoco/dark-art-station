// scripts/dump-image-keys.cjs — dump (slug, r2Key) pairs for the dims build.
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

(async () => {
  const rows = await prisma.image.findMany({
    where: { isAdult: false },
    select: { slug: true, r2Key: true },
  });
  require("fs").writeFileSync("/tmp/img-keys.json", JSON.stringify(rows));
  console.log("dumped", rows.length, "keys");
  await prisma.$disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
