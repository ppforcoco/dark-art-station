// app/api/newsletter/route.ts
//
// Newsletter signup endpoint — powers the "Sign up" button in the footer /
// homepage NewsletterForm. Made functional in v16: the form previously did
// onSubmit={e => e.preventDefault()} and stored nothing.
//
// The Subscriber table self-bootstraps on first use (CREATE TABLE IF NOT
// EXISTS) so the deployment pipeline never needs a manual migration step.
// The Prisma model in schema.prisma matches this SQL exactly.

import { NextRequest, NextResponse } from "next/server";
import { db as prisma } from "@/lib/db";
import crypto from "crypto";

let tableReady: Promise<void> | null = null;

function ensureTable(): Promise<void> {
  if (!tableReady) {
    tableReady = (async () => {
      await prisma.$executeRaw`
        CREATE TABLE IF NOT EXISTS "Subscriber" (
          "id" TEXT NOT NULL,
          "email" TEXT NOT NULL,
          "source" TEXT NOT NULL DEFAULT 'footer',
          "isActive" BOOLEAN NOT NULL DEFAULT true,
          "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT "Subscriber_pkey" PRIMARY KEY ("id")
        )`;
      await prisma.$executeRaw`
        CREATE UNIQUE INDEX IF NOT EXISTS "Subscriber_email_key"
        ON "Subscriber"("email")`;
    })().catch((err) => {
      tableReady = null; // allow a retry on the next request
      throw err;
    });
  }
  return tableReady;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Light in-memory flood guard (per server instance): max 8 signups per IP per 10 min
const hits = new Map<string, number[]>();

function tooManyRequests(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - 10 * 60 * 1000;
  const list = (hits.get(ip) ?? []).filter((t) => t > windowStart);
  if (list.length >= 8) return true;
  list.push(now);
  hits.set(ip, list);
  // occasional cleanup so the map never grows unbounded
  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (!v.some((t) => t > windowStart)) hits.delete(k);
    }
  }
  return false;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body?.email ?? "").trim().toLowerCase();
    const source = String(body?.source ?? "footer").slice(0, 32) || "footer";

    if (!EMAIL_RE.test(email) || email.length > 254) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    if (tooManyRequests(ip)) {
      return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
    }

    await ensureTable();

    const subscriber = await prisma.subscriber.upsert({
      where: { email },
      update: { isActive: true },
      create: { id: crypto.randomUUID(), email, source },
    });

    // "already" = this email existed before this request (signed up earlier)
    const already = Date.now() - subscriber.createdAt.getTime() > 5000;
    return NextResponse.json({ ok: true, already });
  } catch (err) {
    console.error("[newsletter]", err);
    return NextResponse.json({ error: "Could not sign you up right now. Try again." }, { status: 500 });
  }
}
