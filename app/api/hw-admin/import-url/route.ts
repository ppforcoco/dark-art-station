// app/api/hw-admin/import-url/route.ts
//
// Bulk import wallpapers from public image URLs (e.g. the funnypfps R2
// bucket's pub-*.r2.dev links, or any other public URL).
//
// For every URL the server:
//   1. fetches the file
//   2. builds a compressed 800x1200 webp thumbnail  → thumbnails/{slug}/{slug}.webp
//   3. stores the original as the 4K download       → high-res/{slug}/{slug}-4k.{ext}
//   4. creates the Image row with EVERY required field filled:
//      slug (deduped), title, SEO altText, metaDescription and a full HTML
//      description in the standard MR4K style ({TITLE} placeholders replaced)
//   5. revalidates the affected category/homepage caches
//
// Auth: x-admin-password header (same as every hw-admin route).

import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";
import { r2, BUCKET } from "@/lib/r2";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

function checkAuth(req: NextRequest) {
  const pw = req.headers.get("x-admin-password");
  const correct = process.env.ADMIN_PASSWORD ?? "";
  return !!correct && pw === correct;
}

const MAX_URLS = 50;
const MAX_BYTES = 25 * 1024 * 1024;

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70) || "wallpaper";
}

function titleize(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function deviceLine(deviceType: string | null): string {
  switch (deviceType) {
    case "IPHONE":
      return "Tuned for the iPhone Super Retina XDR display — portrait 9:16 with a notch-safe crop.";
    case "ANDROID":
      return "AMOLED-optimised with deep, battery-saving blacks for Samsung, Pixel and OnePlus screens.";
    case "PC":
      return "Native 16:9 landscape — sized for 1080p, 1440p and 4K desktop monitors.";
    default:
      return "Cropped clean for portrait phone screens and desktop monitors alike.";
  }
}

function buildDescription(title: string, deviceType: string | null, template: string | null): string {
  if (template && template.trim().length > 0) {
    return template
      .replace(/\{TITLE\}/g, title)
      .replace(/\{DEVICE_LINE\}/g, deviceLine(deviceType))
      .replace(/\{DEVICE\}/g, deviceType ? titleize(deviceType.toLowerCase()) : "every screen");
  }
  return [
    `<h3>${title} — Free 4K Wallpaper Download</h3>`,
    `<p><span style="color:#ff2e9e;"><strong>${title}</strong></span> is a free 4K wallpaper from MR4K Walls — dark, high-contrast art built for crisp lock screens and home screens.</p>`,
    `<p>${deviceLine(deviceType)}</p>`,
    `<ul>`,
    `<li><strong>Resolution:</strong> 4K ultra HD — sharp on every display</li>`,
    `<li><strong>Best for:</strong> lock screen wallpaper, home screen wallpaper, AMOLED backgrounds</li>`,
    `<li><strong>Download:</strong> free, no watermark, no signup</li>`,
    `</ul>`,
    `<p>Tap the download button to save <em>${title}</em> in full quality, then set it as your lock screen or home screen background.</p>`,
  ].join("\n");
}

function defaultTags(deviceType: string | null): string[] {
  switch (deviceType) {
    case "IPHONE":  return ["dark", "iphone-wallpaper", "lock-screen-wallpaper"];
    case "ANDROID": return ["dark", "android-wallpaper", "lock-screen-wallpaper"];
    case "PC":      return ["dark", "pc-wallpaper", "desktop-wallpaper"];
    default:        return ["dark", "4k-wallpaper"];
  }
}

async function uniqueSlug(base: string): Promise<string> {
  let candidate = base;
  let n = 2;
  while (await db.image.findUnique({ where: { slug: candidate }, select: { id: true } })) {
    candidate = `${base}-${n}`;
    n += 1;
  }
  return candidate;
}

export async function POST(req: NextRequest) {
  if (!checkAuth(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const urls: string[] = Array.isArray(body?.urls) ? body.urls.filter((u: unknown) => typeof u === "string" && u.trim()) : [];
    const collectionId: string | null = body?.collectionId || null;
    const deviceType: "IPHONE" | "ANDROID" | "PC" | null = ["IPHONE", "ANDROID", "PC"].includes(body?.deviceType) ? body.deviceType : null;
    const extraTags: string[] = Array.isArray(body?.tags) ? body.tags.slice(0, 40) : [];
    const template: string | null = typeof body?.descriptionTemplate === "string" ? body.descriptionTemplate : null;

    if (urls.length === 0) {
      return NextResponse.json({ error: "Provide at least one image URL" }, { status: 400 });
    }
    if (urls.length > MAX_URLS) {
      return NextResponse.json({ error: `Max ${MAX_URLS} URLs per batch` }, { status: 400 });
    }

    // Resolve collection for revalidation + IndexNow ping
    let collectionSlugForPing: string | null = null;
    if (collectionId) {
      const col = await db.collection.findUnique({ where: { id: collectionId }, select: { slug: true } });
      collectionSlugForPing = col?.slug ?? null;
    }

    const imported: Array<{ url: string; slug: string; imageId: string; r2Key: string; highResKey: string }> = [];
    const failed: Array<{ url: string; error: string }> = [];

    for (const rawUrl of urls) {
      const url = rawUrl.trim();
      try {
        // ── Fetch the source file ──────────────────────────────────────────
        const res = await fetch(url, { signal: AbortSignal.timeout(45_000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const contentType = res.headers.get("content-type") ?? "";
        if (!contentType.startsWith("image/")) throw new Error(`Not an image (${contentType || "unknown type"})`);
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.byteLength === 0) throw new Error("Empty file");
        if (buf.byteLength > MAX_BYTES) throw new Error("File larger than 25MB");

        // ── Slug + title (from URL filename) ───────────────────────────────
        let filename = "wallpaper";
        try { filename = new URL(url).pathname.split("/").pop() || filename; } catch {}
        const baseSlug = slugify(decodeURIComponent(filename));
        const slug = await uniqueSlug(baseSlug);
        const title = titleize(baseSlug);

        // ── Thumbnail → webp ───────────────────────────────────────────────
        const thumbBuffer = await sharp(buf)
          .resize(800, 1200, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 82 })
          .toBuffer();
        const r2Key = `thumbnails/${slug}/${slug}.webp`;

        await r2.send(new PutObjectCommand({
          Bucket: BUCKET,
          Key: r2Key,
          Body: thumbBuffer,
          ContentType: "image/webp",
          CacheControl: "public, max-age=31536000, immutable",
        }));

        // ── Original file as the 4K download ──────────────────────────────
        const ext = (filename.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
        const highResKey = `high-res/${slug}/${slug}-4k.${ext}`;

        await r2.send(new PutObjectCommand({
          Bucket: BUCKET,
          Key: highResKey,
          Body: buf,
          ContentType: contentType || "image/jpeg",
          CacheControl: "private, max-age=0",
        }));

        // ── Required fields, all filled ────────────────────────────────────
        const descriptionHtml = buildDescription(title, deviceType, template);
        const altText = `${title} — free 4K dark wallpaper for iPhone, Android & PC lock screen and home screen`.slice(0, 150);
        const metaDescription = `${title} in 4K — free download. Dark lock screen & home screen wallpaper for iPhone, Android & PC. No watermark.`.slice(0, 155);
        const tags = Array.from(new Set([...defaultTags(deviceType), ...extraTags]));

        const image = await db.image.create({
          data: {
            slug,
            title,
            description: descriptionHtml,
            altText,
            metaDescription,
            r2Key,
            highResKey,
            deviceType,
            tags,
            collectionId,
            isAdult: false,
            commentsEnabled: false,
            isAvatar: false,
          },
        });

        imported.push({ url, slug: image.slug, imageId: image.id, r2Key, highResKey });

        // ── Refresh cached pages ───────────────────────────────────────────
        try {
          revalidatePath("/");
          if (collectionSlugForPing) revalidatePath(`/collections/${collectionSlugForPing}`);
          if (deviceType) revalidatePath(`/${deviceType.toLowerCase()}`);
        } catch {}
      } catch (err) {
        failed.push({ url, error: err instanceof Error ? err.message : "Unknown error" });
      }
    }

    return NextResponse.json({ ok: true, importedCount: imported.length, failedCount: failed.length, imported, failed });
  } catch (err) {
    console.error("[admin/import-url POST]", err);
    return NextResponse.json({ error: "Import failed" }, { status: 500 });
  }
}
