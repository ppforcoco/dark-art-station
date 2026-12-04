// app/api/hw-admin/signups/route.ts
//
// Admin API for the "Signups" tab — lists newsletter subscribers and allows
// removing one. The table is self-bootstrapped by the public signup route;
// this route bootstraps too so the tab works even before the first signup.

import { NextRequest, NextResponse } from "next/server";
import { db as prisma } from "@/lib/db";

function checkAuth(req: NextRequest) {
  const pw = req.headers.get("x-admin-password");
  const correct = process.env.ADMIN_PASSWORD ?? "";
  return pw === correct;
}

async function ensureTable() {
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
}

export async function GET(req: NextRequest) {
  if (!checkAuth(req))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await ensureTable();
    const subscribers = await prisma.subscriber.findMany({
      orderBy: { createdAt: "desc" },
      take: 500,
    });
    const total = await prisma.subscriber.count();
    return NextResponse.json({ subscribers, total });
  } catch (err) {
    console.error("[signups GET]", err);
    return NextResponse.json({ error: "Could not load signups" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!checkAuth(req))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    await prisma.subscriber.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[signups DELETE]", err);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
