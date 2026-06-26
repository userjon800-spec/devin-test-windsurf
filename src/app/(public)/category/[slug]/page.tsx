import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { NewsCard } from "@/components/news-card";
import { Pagination } from "@/components/pagination";
import { getNewsByCategory } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/lib/site";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) return { title: "Category not found" };
  return {
    title: `${category.name} News`,
    description: `Latest ${category.name} news and articles from ${siteConfig.name}.`,
    alternates: { canonical: `${siteConfig.url}/category/${category.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const result = await getNewsByCategory(slug, page);
  if (!result) notFound();

  const { category, items, total, pageCount } = result;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <header className="mb-8 border-b border-border pb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent">
          Category
        </p>
        <h1 className="mt-1 text-3xl font-black sm:text-4xl">{category.name}</h1>
        <p className="mt-2 text-muted">
          {total} article{total === 1 ? "" : "s"} in this category
        </p>
      </header>

      {items.length === 0 ? (
        <p className="py-16 text-center text-muted">
          No published articles in this category yet.
        </p>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((n) => (
              <NewsCard key={n.id} news={n} />
            ))}
          </div>
          <Pagination
            currentPage={page}
            pageCount={pageCount}
            basePath={`/category/${category.slug}`}
          />
        </>
      )}
    </div>
  );
}
