// components/Pager.tsx
//
// Server-rendered pagination (no client JS): prev / numbered / next links.
// hrefFor(page) builds the URL — "/dark" for page 1, "/dark/page/2" after.

import Link from "next/link";

export function pagerHref(base: string, page: number): string {
  return page <= 1 ? base : `${base}/page/${page}`;
}

function windowPages(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | "gap")[] = [1];
  if (current > 3) pages.push("gap");
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) pages.push(p);
  if (current < total - 2) pages.push("gap");
  pages.push(total);
  return pages;
}

export default function Pager({
  base,
  currentPage,
  totalPages,
}: {
  base: string;
  currentPage: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;
  const pages = windowPages(currentPage, totalPages);

  return (
    <nav className="mk-pager" aria-label="Pagination">
      <div className="mk-container mk-pager__row">
        {currentPage > 1 ? (
          <Link className="mk-pager__btn" href={pagerHref(base, currentPage - 1)} rel="prev">
            Previous
          </Link>
        ) : (
          <span className="mk-pager__btn mk-pager__btn--off" aria-disabled="true">Previous</span>
        )}

        <div className="mk-pager__nums">
          {pages.map((p, i) =>
            p === "gap" ? (
              <span key={`gap-${i}`} className="mk-pager__gap">…</span>
            ) : p === currentPage ? (
              <span key={p} className="mk-pager__num mk-pager__num--on" aria-current="page">{p}</span>
            ) : (
              <Link key={p} className="mk-pager__num" href={pagerHref(base, p)}>{p}</Link>
            )
          )}
        </div>

        {currentPage < totalPages ? (
          <Link className="mk-pager__btn" href={pagerHref(base, currentPage + 1)} rel="next">
            Next
          </Link>
        ) : (
          <span className="mk-pager__btn mk-pager__btn--off" aria-disabled="true">Next</span>
        )}
      </div>
    </nav>
  );
}
