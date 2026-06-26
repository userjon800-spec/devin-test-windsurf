import Link from "next/link";
import {
  Newspaper,
  FolderTree,
  Users,
  Eye,
  ArrowUpRight,
  Plus,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [totalNews, publishedNews, totalCategories, totalUsers, viewsAgg, recent] =
    await Promise.all([
      prisma.news.count(),
      prisma.news.count({ where: { published: true } }),
      prisma.category.count(),
      prisma.user.count(),
      prisma.news.aggregate({ _sum: { views: true } }),
      prisma.news.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          title: true,
          published: true,
          views: true,
          createdAt: true,
          category: { select: { name: true } },
        },
      }),
    ]);

  const totalViews = viewsAgg._sum.views ?? 0;

  const stats = [
    {
      label: "Total News",
      value: totalNews,
      sub: `${publishedNews} published`,
      icon: Newspaper,
      href: "/admin/news",
    },
    {
      label: "Categories",
      value: totalCategories,
      sub: "Manage topics",
      icon: FolderTree,
      href: "/admin/categories",
    },
    {
      label: "Users",
      value: totalUsers,
      sub: "Registered accounts",
      icon: Users,
      href: "/admin/users",
    },
    {
      label: "Total Views",
      value: totalViews.toLocaleString(),
      sub: "Across all articles",
      icon: Eye,
      href: "/admin/news",
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted">
            Welcome back. Here&apos;s what&apos;s happening with your site.
          </p>
        </div>
        <Link
          href="/admin/news/new"
          className="flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> New Article
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-accent"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                <s.icon className="h-5 w-5 text-accent" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-muted transition-colors group-hover:text-accent" />
            </div>
            <p className="mt-4 text-3xl font-black">{s.value}</p>
            <p className="text-sm font-medium">{s.label}</p>
            <p className="text-xs text-muted">{s.sub}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="font-bold">Recent Articles</h2>
          <Link
            href="/admin/news"
            className="text-sm font-medium text-accent hover:underline"
          >
            View all
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">
            No articles yet.{" "}
            <Link href="/admin/news/new" className="text-accent hover:underline">
              Create your first article
            </Link>
            .
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {recent.map((n) => (
              <li
                key={n.id}
                className="flex items-center justify-between gap-4 p-4"
              >
                <div className="min-w-0">
                  <Link
                    href={`/admin/news/${n.id}/edit`}
                    className="block truncate font-medium hover:text-accent"
                  >
                    {n.title}
                  </Link>
                  <p className="text-xs text-muted">
                    {n.category.name} · {formatDate(n.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-xs">
                  <span className="flex items-center gap-1 text-muted">
                    <Eye className="h-3.5 w-3.5" /> {n.views}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-medium ${
                      n.published
                        ? "bg-green-500/10 text-green-600 dark:text-green-400"
                        : "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
                    }`}
                  >
                    {n.published ? "Published" : "Draft"}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
