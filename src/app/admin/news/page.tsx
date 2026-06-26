import Link from "next/link";
import { Plus, Eye, Newspaper } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Pagination } from "@/components/pagination";
import { NewsRowActions } from "@/components/admin/news-row-actions";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

type Props = {
  searchParams: Promise<{ page?: string }>;
};

export default async function AdminNewsPage({ searchParams }: Props) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const [items, total] = await Promise.all([
    prisma.news.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        title: true,
        published: true,
        views: true,
        createdAt: true,
        category: { select: { name: true } },
        author: { select: { name: true } },
      },
    }),
    prisma.news.count(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">News</h1>
          <p className="text-sm text-muted">{total} article(s) total</p>
        </div>
        <Link
          href="/admin/news/new"
          className="flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> New Article
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-dashed border-border p-12 text-center">
          <Newspaper className="h-8 w-8 text-muted" />
          <p className="text-sm text-muted">No articles yet.</p>
          <Link
            href="/admin/news/new"
            className="text-sm font-medium text-accent hover:underline"
          >
            Create your first article
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-foreground/5 text-left text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Views</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((n) => (
                  <tr key={n.id} className="hover:bg-foreground/[0.02]">
                    <td className="max-w-xs px-4 py-3">
                      <Link
                        href={`/admin/news/${n.id}/edit`}
                        className="line-clamp-1 font-medium hover:text-accent"
                      >
                        {n.title}
                      </Link>
                      <p className="text-xs text-muted">
                        by {n.author.name}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted">{n.category.name}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          n.published
                            ? "bg-green-500/10 text-green-600 dark:text-green-400"
                            : "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
                        }`}
                      >
                        {n.published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-muted">
                        <Eye className="h-3.5 w-3.5" /> {n.views}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {formatDate(n.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <NewsRowActions
                        id={n.id}
                        title={n.title}
                        published={n.published}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-6">
          <Pagination
            currentPage={page}
            pageCount={totalPages}
            basePath="/admin/news"
          />
        </div>
      )}
    </div>
  );
}
