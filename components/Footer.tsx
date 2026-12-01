// components/Footer.tsx — MR4K Walls footer.
// Clean text links: top categories, more sections, legal. No shop link,
// no emojis.

"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import type { JSX } from "react";
import { CATEGORY_NAV } from "@/lib/wallpaper-categories";

export default function Footer(): JSX.Element {
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => { setYear(new Date().getFullYear()); }, []);

  const half = Math.ceil(CATEGORY_NAV.length / 2);
  const catsA = CATEGORY_NAV.slice(0, half);
  const catsB = CATEGORY_NAV.slice(half);

  return (
    <footer className="mk-footer">
      <div className="mk-footer__grid">
        <div>
          <Link href="/" className="mk-logo">
            MR4K<span>WALLS</span>
          </Link>
          <p className="mk-footer__blurb">
            Free 4K wallpapers for every screen — dark, anime, gaming, aesthetic,
            funny and more. Original art, no watermark, no sign-up.
          </p>
        </div>

        <div>
          <h3 className="mk-footer__title">Categories</h3>
          <ul className="mk-footer__list">
            {catsA.map(c => (
              <li key={c.key}><Link href={`/c/${c.slug}`}>{c.name}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mk-footer__title">&nbsp;</h3>
          <ul className="mk-footer__list">
            {catsB.map(c => (
              <li key={c.key}><Link href={`/c/${c.slug}`}>{c.name}</Link></li>
            ))}
            <li><Link href="/avatars">PFPs</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mk-footer__title">MR4K Walls</h3>
          <ul className="mk-footer__list">
            <li><Link href="/about">About</Link></li>
            <li><Link href="/favorites">Your stash</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            <li><Link href="/faq">FAQ</Link></li>
            <li><Link href="/privacy">Privacy policy</Link></li>
            <li><Link href="/dmca">DMCA &amp; copyright</Link></li>
            <li><Link href="/licensing">Licensing &amp; usage</Link></li>
            <li><Link href="/refund-policy">Refund policy</Link></li>
          </ul>
        </div>
      </div>

      <div className="mk-footer__bottom">
        <span>© {year ?? ""} MR4K Walls. All art is original.</span>
        <span>
          <Link href="/sitemap.xml">Sitemap</Link>
        </span>
      </div>
    </footer>
  );
}
