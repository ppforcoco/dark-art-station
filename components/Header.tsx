// components/Header.tsx — MR4K Walls chrome.
// Categories dropdown with every category URL (wallpapers, PFPs, devices,
// landers), live search, theme toggle. No cart, no shop — wallpapers only.

"use client";

import Link from "next/link";
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Menu, X, Search, ChevronDown, Sun, Moon } from "lucide-react";
import { CATEGORY_NAV } from "@/lib/wallpaper-categories";

export default function Header() {
  const router = useRouter();
  // ── Dark / light theme toggle ("midnight" ⇄ "aurora") ──
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);
  useEffect(() => {
    setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
  }, []);
  const toggleTheme = useCallback(() => {
    const next = (document.documentElement.getAttribute("data-theme") === "dark") ? "light" : "dark";
    if (next === "dark") document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
    document.documentElement.style.backgroundColor = next === "dark" ? "#060608" : "#f7f9ff";
    document.documentElement.style.color = next === "dark" ? "#ffffff" : "#0f172a";
    try { localStorage.setItem("mk-theme", next); } catch {}
    setTheme(next);
  }, []);
  const [dropOpen, setDropOpen]     = useState(false);
  const [menuOpen, setMenuOpen]     = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery]           = useState("");
  const overlayInputRef             = useRef<HTMLInputElement>(null);
  const [liveResults, setLiveResults] = useState<{id:string;title:string;slug:string;r2Key:string;deviceType:string|null;collectionSlug:string|null}[]>([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>|null>(null);
  const dropRef = useRef<HTMLDivElement | null>(null);

  // Close the dropdown on outside click / Escape
  useEffect(() => {
    if (!dropOpen) return;
    const onClick = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setDropOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDropOpen(false); };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [dropOpen]);

  // Lock scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  const openSearch = useCallback(() => {
    setSearchOpen(true);
    setMenuOpen(false);
    setDropOpen(false);
    setTimeout(() => overlayInputRef.current?.focus(), 80);
  }, []);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    setQuery("");
    setLiveResults([]);
  }, []);

  const handleLiveSearch = useCallback((val: string) => {
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!val.trim()) { setLiveResults([]); return; }
    debounceRef.current = setTimeout(async () => {
      setLiveLoading(true);
      try {
        const res = await fetch(`/api/search-live?q=${encodeURIComponent(val.trim())}&limit=6`);
        const d = res.ok ? await res.json() : { results: [] };
        setLiveResults(d.results ?? []);
      } catch {
        setLiveResults([]);
      } finally {
        setLiveLoading(false);
      }
    }, 260);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      closeSearch();
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const resultHref = (img: { title: string }) =>
    `/search?q=${encodeURIComponent(img.title)}`;

  return (
    <>
      <header className="mk-header">
        <div className="mk-header__inner">
          <Link href="/" className="mk-logo" aria-label="MR4K Walls home">
            MR4K<span>WALLS</span>
          </Link>

          <nav className="mk-nav" aria-label="Main navigation">
            <div className="mk-drop" ref={dropRef}>
              <button
                type="button"
                className={`mk-nav__trigger${dropOpen ? " mk-nav__trigger--open" : ""}`}
                onClick={() => setDropOpen(o => !o)}
                aria-expanded={dropOpen}
                aria-haspopup="true"
              >
                Categories <ChevronDown className="mk-nav__chevron" size={14} />
              </button>
              {dropOpen && (
                <div className="mk-drop__panel" role="menu">
                  <p className="mk-drop__label">Wallpapers</p>
                  {CATEGORY_NAV.map(c => (
                    <Link
                      key={c.key}
                      href={`/${c.slug}`}
                      className="mk-drop__link"
                      onClick={() => setDropOpen(false)}
                      role="menuitem"
                    >
                      {c.name}
                    </Link>
                  ))}
                  <Link href="/matching-wallpapers" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Matching Wallpapers</Link>
                  <p className="mk-drop__label">PFPs</p>
                  <Link href="/pfp" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">All PFPs</Link>
                  <Link href="/pfp/discord-pfp" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Discord PFPs</Link>
                  <Link href="/pfp/gaming-pfp" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Gaming PFPs</Link>
                  <Link href="/pfp/anime-pfp" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Anime PFPs</Link>
                  <Link href="/pfp/dark-pfp" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Dark PFPs</Link>
                  <Link href="/pfp/matching-pfp" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Matching PFPs</Link>
                  <p className="mk-drop__label">Devices</p>
                  <Link href="/iphone" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">iPhone</Link>
                  <Link href="/android" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Android</Link>
                  <Link href="/pc" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">PC &amp; Laptop</Link>
                  <p className="mk-drop__label">Top Collections</p>
                  <Link href="/collections/dont-touch-my-phone-wallpaper" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Don't Touch My Phone</Link>
                  <Link href="/collections/middle-finger-wallpaper" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Middle Finger</Link>
                  <Link href="/collections/cute-ghost-wallpaper" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Cute Ghost</Link>
                  <Link href="/collections/neon-skeleton-wallpaper" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Neon Skeleton</Link>
                  <Link href="/collections/skeleton-wallpaper" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Skeleton Street</Link>
                  <Link href="/collections/dark-creatures-world" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Dark Creatures</Link>
                  <Link href="/collections/dark-fantasy" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Dark Fantasy</Link>
                  <Link href="/collections/squid-game-wallpaper" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Squid Game</Link>
                  <Link href="/collections/smoking-wallpaper" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Smoking</Link>
                  <Link href="/collections/demon-slayer-wallpaper" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Demon Slayer</Link>
                  <p className="mk-drop__label">More</p>
                  <Link href="/collections" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Collections</Link>
                  <Link href="/cool-wallpapers" className="mk-drop__link" onClick={() => setDropOpen(false)} role="menuitem">Cool Wallpapers</Link>
                </div>
              )}
            </div>
            <Link href="/pfp" className="mk-nav__link">PFPs</Link>
            <Link href="/live-wallpapers" className="mk-nav__link">Live Wallpapers</Link>
            <Link href="/blog" className="mk-nav__link">Blog</Link>
          </nav>

          <div className="mk-actions">
            <button
              type="button"
              className="mk-iconbtn mk-theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              title={theme === "dark" ? "Light mode" : "Dark mode"}
            >
              {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button type="button" className="mk-iconbtn" onClick={openSearch} aria-label="Search wallpapers">
              <Search size={19} />
            </button>
            <button
              type="button"
              className="mk-iconbtn mk-burger"
              onClick={() => setMenuOpen(o => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="mk-mobile" role="dialog" aria-label="Site navigation">
          <p className="mk-mobile__label">Wallpapers</p>
          <div className="mk-mobile__grid">
            {CATEGORY_NAV.map(c => (
              <Link key={c.key} href={`/${c.slug}`} className="mk-mobile__link" onClick={() => setMenuOpen(false)}>
                {c.name}
              </Link>
            ))}
            <Link href="/matching-wallpapers" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Matching Wallpapers</Link>
          </div>
          <p className="mk-mobile__label">PFPs</p>
          <div className="mk-mobile__grid">
            <Link href="/pfp" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>All PFPs</Link>
            <Link href="/pfp/discord-pfp" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Discord PFPs</Link>
            <Link href="/pfp/gaming-pfp" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Gaming PFPs</Link>
            <Link href="/pfp/anime-pfp" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Anime PFPs</Link>
            <Link href="/pfp/dark-pfp" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Dark PFPs</Link>
            <Link href="/pfp/matching-pfp" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Matching PFPs</Link>
          </div>
          <p className="mk-mobile__label">Devices</p>
          <div className="mk-mobile__grid">
            <Link href="/iphone" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>iPhone</Link>
            <Link href="/android" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Android</Link>
            <Link href="/pc" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>PC &amp; Laptop</Link>
          </div>
          <p className="mk-mobile__label">Top Collections</p>
          <div className="mk-mobile__grid">
            <Link href="/collections/dont-touch-my-phone-wallpaper" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Don't Touch My Phone</Link>
            <Link href="/collections/middle-finger-wallpaper" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Middle Finger</Link>
            <Link href="/collections/cute-ghost-wallpaper" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Cute Ghost</Link>
            <Link href="/collections/neon-skeleton-wallpaper" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Neon Skeleton</Link>
            <Link href="/collections/skeleton-wallpaper" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Skeleton Street</Link>
            <Link href="/collections/dark-creatures-world" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Dark Creatures</Link>
            <Link href="/collections/dark-fantasy" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Dark Fantasy</Link>
            <Link href="/collections/squid-game-wallpaper" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Squid Game</Link>
            <Link href="/collections/smoking-wallpaper" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Smoking</Link>
            <Link href="/collections/demon-slayer-wallpaper" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Demon Slayer</Link>
          </div>
          <p className="mk-mobile__label">More</p>
          <div className="mk-mobile__grid">
            <Link href="/collections" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>All Collections</Link>
            <Link href="/live-wallpapers" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Live Wallpapers</Link>
            <Link href="/blog" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Blog</Link>
            <Link href="/favorites" className="mk-mobile__link" onClick={() => setMenuOpen(false)}>Your stash</Link>
          </div>
        </div>
      )}

      {searchOpen && (
        <div className="mk-search" onClick={closeSearch} role="dialog" aria-label="Search wallpapers">
          <div className="mk-search__box" onClick={e => e.stopPropagation()}>
 <button type="button" className="mk-search__close" onClick={closeSearch} aria-label="Close search">&times;</button>
            <form className="mk-search__form" onSubmit={submitSearch}>
              <input
                ref={overlayInputRef}
                className="mk-search__input"
                type="search"
                placeholder="Search wallpapers…"
                value={query}
                onChange={e => handleLiveSearch(e.target.value)}
                autoFocus
              />
              <button type="submit" className="mk-search__submit">Search</button>
            </form>
            {(liveResults.length > 0 || liveLoading) && (
              <div className="mk-results">
                {liveLoading && <div className="mk-results__msg">Searching…</div>}
                {liveResults.map(img => (
                  <Link
                    key={img.id}
                    href={resultHref(img)}
                    prefetch={false}
                    className="mk-result"
                    onClick={closeSearch}
                  >
                    <img
                      src={`https://pub-ba82ea76f3604402b8760527cc87149c.r2.dev/${img.r2Key}`}
                      alt={img.title}
                      loading="lazy"
                      width="34"
                      height="60"
                    />
                    <span>{img.title}</span>
                  </Link>
                ))}
                {!liveLoading && liveResults.length > 0 && (
                  <Link href={`/search?q=${encodeURIComponent(query)}`} className="mk-results__all" onClick={closeSearch}>
                    See all results
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
