import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  return new NextResponse(
    "<h1>410 Gone</h1><p>This page was retired. See <a href='/brawl-stars-wallpapers.html'>Brawl Stars Wallpapers</a>.</p>",
    { status: 410, headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" } }
  );
}

export const config = { matcher: ["/wallpaper/:path*", "/tag/:path*", "/category/:path*"] };
