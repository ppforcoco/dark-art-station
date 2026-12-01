import { NextResponse } from "next/server";

// Legacy random endpoint — the Random feature was removed. Redirect home.

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mr4kwalls.com";
  return NextResponse.redirect(new URL("/", base), 302);
}
