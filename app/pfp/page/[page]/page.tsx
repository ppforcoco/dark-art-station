// app/pfp/page/[page]/page.tsx
//
// /pfp/page/N — paginated PFP grid. Page 1 redirects to /pfp.

import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import PfpGallery, { type PfpItem } from "@/components/PfpGallery";
import Pager from "@/components/Pager";
import { SITE_URL } from "@/lib/site";
import { fetchPfpPage } from "@/lib/gallery-server";

const PAGE_SIZE = 24;

export const revalidate = 300;

interface Props {
  params: Promise<{ page: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page: raw } = await params;
  const page = Math.max(1, Number.parseInt(raw, 10) || 1);
  if (page === 1) return {};
  return {
    title: `PFPs — Discord, Gaming & Anime Profile Pictures — Page ${page} | MR4K Walls`,
    description:
      "Profile pictures in HD: Discord PFPs, gaming PFPs, anime PFPs, dark PFPs and matching PFPs. Square avatars sized for Discord, Steam, Twitch and WhatsApp.",
    alternates: { canonical: `${SITE_URL}/pfp/page/${page}` },
  };
}

export default async function PfpPaginatedPage({ params }: Props) {
  const { page: raw } = await params;
  const page = Math.max(1, Number.parseInt(raw, 10) || 1);
  if (page === 1) permanentRedirect("/pfp");

  let items: PfpItem[] = [];
  let total = 0;
  try {
    ({ items, total } = await fetchPfpPage(page, PAGE_SIZE));
  } catch (err) {
    console.error("[pfp/page] DB error:", err);
  }
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (items.length === 0) {
    // Out-of-range page — send people back to the hub.
    permanentRedirect("/pfp");
  }

  return (
    <div className="mk-page">
      <section className="mk-cat-head">
        <div className="mk-container">
          <nav className="mk-crumb" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <span aria-hidden="true">/</span>
            <a href="/pfp">PFPs</a>
            <span aria-hidden="true">/</span>
            <span>Page {page}</span>
          </nav>
          <h1>Profile pictures &amp; PFPs — page {page}</h1>
        </div>
      </section>

      <section style={{ paddingBottom: "clamp(40px, 7vw, 72px)" }}>
        <div className="mk-container">
          <PfpGallery items={items} />
        </div>
      </section>

      <Pager base="/pfp" currentPage={page} totalPages={totalPages} />
    </div>
  );
}
