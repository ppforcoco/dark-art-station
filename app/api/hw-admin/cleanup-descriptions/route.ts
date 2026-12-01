// app/api/hw-admin/cleanup-descriptions/route.ts
//
// POST /api/hw-admin/cleanup-descriptions  (x-admin-password header)
//
// One-off maintenance pass: strips the "no watermark / free download /
// no signup / no account" marketing phrases from every stored Image
// description / metaDescription / altText and Collection description.
// Idempotent — running it again changes nothing.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || process.env.HW_ADMIN_PASSWORD || "";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Ordered longest-first so nested phrases don't leave fragments behind.
const PHRASES = [
  "No watermarks, no limits.",
  "No watermarks.",
  "No watermark.",
  "No watermark, no sign-up.",
  "No watermark, no signup.",
  "No watermark. Free download.",
  "downloadable without a watermark",
  "watermark-free",
  "no watermark",
  "No watermark",
  "No account required.",
  "no account required",
  "No account needed.",
  "no signup needed",
  "no sign-up required",
  "no sign-up",
  "no signup",
  "Free download.",
  "Free download — ",
  "free download",
  "Download free.",
  "Free to download.",
  "free to download",
];

function clean(text: string): { text: string; changed: boolean } {
  let out = text;
  let changed = false;
  for (const p of PHRASES) {
    if (out.toLowerCase().includes(p.toLowerCase())) {
      // case-sensitive replace for exact matches, plus a lowercase sweep
      const parts = out.split(p);
      out = parts.join("");
      changed = true;
    }
  }
  // lowercase variants
  const lowerPass = out.replace(/no watermark|free download|no signup|no sign-up|no account/gi, (m) => {
    changed = true;
    return "";
  });
  out = lowerPass;
  // tidy punctuation left behind
  const tidy = out
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,!?])/g, "$1")
    .replace(/([.,!?])\s*([.,!?])/g, "$1")
    .replace(/>\s+([.,!?])/g, "$1");
  if (tidy !== out) changed = true;
  return { text: tidy, changed };
}

export async function POST(req: NextRequest) {
  if (!ADMIN_PASSWORD || req.headers.get("x-admin-password") !== ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const images = await db.image.findMany({
      select: { id: true, description: true, metaDescription: true, altText: true },
    });
    const collections = await db.collection.findMany({
      select: { id: true, description: true },
    });

    let imgFixed = 0;
    for (const img of images) {
      const d = img.description ? clean(img.description) : null;
      const m = img.metaDescription ? clean(img.metaDescription) : null;
      const a = img.altText ? clean(img.altText) : null;
      if (d?.changed || m?.changed || a?.changed) {
        await db.image.update({
          where: { id: img.id },
          data: {
            ...(d?.changed ? { description: d.text } : {}),
            ...(m?.changed ? { metaDescription: m.text } : {}),
            ...(a?.changed ? { altText: a.text } : {}),
          },
        });
        imgFixed++;
      }
    }

    let colFixed = 0;
    for (const col of collections) {
      if (!col.description) continue;
      const d = clean(col.description);
      if (d.changed) {
        await db.collection.update({ where: { id: col.id }, data: { description: d.text } });
        colFixed++;
      }
    }

    return NextResponse.json({
      ok: true,
      imagesScanned: images.length,
      imagesFixed: imgFixed,
      collectionsScanned: collections.length,
      collectionsFixed: colFixed,
    });
  } catch (err) {
    console.error("[CLEANUP_DESCRIPTIONS]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
