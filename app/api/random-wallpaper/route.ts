import { NextResponse } from "next/server";

// Legacy random endpoint — now a thin redirect to /random, which 302s to the
// picked image's category page with ?open=<slug> (auto-opens the lightbox).

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mr4kwalls.com";
  return NextResponse.redirect(new URL("/random", base), 302);
}
