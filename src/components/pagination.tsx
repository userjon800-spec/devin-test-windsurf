import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  currentPage,
  pageCount,
  basePath,
}: {
  currentPage: number;
  pageCount: number;
  basePath: string;
}) {
  if (pageCount <= 1) return null;

  const sep = basePath.includes("?") ? "&" : "?";
  const href = (p: number) => `${basePath}${sep}page=${p}`;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (p) =>
      p === 1 ||
      p === pageCount ||
      (p >= currentPage - 1 && p <= currentPage + 1),
  );

  return (
    <nav className="mt-10 flex items-center justify-center gap-2">
      {currentPage > 1 && (
        <Link
          href={href(currentPage - 1)}
          className="flex h-9 items-center gap-1 rounded-md border border-border px-3 text-sm hover:bg-foreground/5"
        >
          <ChevronLeft className="h-4 w-4" /> Prev
        </Link>
      )}
      {pages.map((p, idx) => {
        const prev = pages[idx - 1];
        const gap = prev && p - prev > 1;
        return (
          <span key={p} className="flex items-center gap-2">
            {gap && <span className="text-muted">…</span>}
            <Link
              href={href(p)}
              aria-current={p === currentPage ? "page" : undefined}
              className={`flex h-9 w-9 items-center justify-center rounded-md border text-sm ${
                p === currentPage
                  ? "border-accent bg-accent text-white"
                  : "border-border hover:bg-foreground/5"
              }`}
            >
              {p}
            </Link>
          </span>
        );
      })}
      {currentPage < pageCount && (
        <Link
          href={href(currentPage + 1)}
          className="flex h-9 items-center gap-1 rounded-md border border-border px-3 text-sm hover:bg-foreground/5"
        >
          Next <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </nav>
  );
}
