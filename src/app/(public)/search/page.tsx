import type { Metadata } from "next";
import { NewsCard } from "@/components/news-card";
import { Pagination } from "@/components/pagination";
import { SearchBar } from "@/components/search-bar";
import { searchNews } from "@/lib/data";

export const metadata: Metadata = {
  title: "Search",
  description: "Search news articles.",
  robots: { index: false, follow: true },
};

type Props = {
  searchParams: Promise<{ q?: string; page?: string }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const { q, page: pageParam } = await searchParams;
  const query = (q ?? "").trim();
  const page = Math.max(1, Number(pageParam) || 1);

  const result = query ? await searchNews(query, page) : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <header className="mx-auto mb-8 max-w-2xl text-center">
        <h1 className="text-3xl font-black">Search News</h1>
        <p className="mt-2 text-muted">
          Find articles by title, excerpt, or content.
        </p>
        <div className="mt-5">
          <SearchBar initialValue={query} placeholder="Type to search…" />
        </div>
      </header>

      {!query ? (
        <p className="py-12 text-center text-muted">
          Enter a search term to get started.
        </p>
      ) : result && result.items.length > 0 ? (
        <>
          <p className="mb-6 text-sm text-muted">
            {result.total} result{result.total === 1 ? "" : "s"} for{" "}
            <span className="font-semibold text-foreground">
              &ldquo;{query}&rdquo;
            </span>
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((n) => (
              <NewsCard key={n.id} news={n} />
            ))}
          </div>
          <Pagination
            currentPage={page}
            pageCount={result.pageCount}
            basePath={`/search?q=${encodeURIComponent(query)}`}
          />
        </>
      ) : (
        <p className="py-12 text-center text-muted">
          No results found for{" "}
          <span className="font-semibold text-foreground">
            &ldquo;{query}&rdquo;
          </span>
          .
        </p>
      )}
    </div>
  );
}
