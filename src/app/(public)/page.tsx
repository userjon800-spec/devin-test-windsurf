import Image from "next/image";
import Link from "next/link";
import { Eye, TrendingUp, ArrowRight } from "lucide-react";
import { NewsCard } from "@/components/news-card";
import { SearchBar } from "@/components/search-bar";
import {
  getFeaturedNews,
  getLatestNews,
  getTrendingNews,
  getCategoriesWithCount,
} from "@/lib/data";
import { formatRelativeDate } from "@/lib/utils";

export const revalidate = 60;

export default async function HomePage() {
  const [featured, latest, trending, categories] = await Promise.all([
    getFeaturedNews(5),
    getLatestNews(7),
    getTrendingNews(5),
    getCategoriesWithCount(),
  ]);

  const hero = featured[0];
  const secondary = featured.slice(1, 5);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Hero search (mobile) */}
      <div className="mb-8 md:hidden">
        <SearchBar />
      </div>

      {/* Featured section */}
      {hero ? (
        <section className="grid gap-6 lg:grid-cols-2">
          <Link
            href={`/news/${hero.slug}`}
            className="group relative flex aspect-[16/10] flex-col justify-end overflow-hidden rounded-2xl bg-foreground/5"
          >
            {hero.featuredImage && (
              <Image
                src={hero.featuredImage}
                alt={hero.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="relative p-6 text-white">
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold">
                {hero.category.name}
              </span>
              <h1 className="mt-3 text-2xl font-black leading-tight sm:text-3xl">
                {hero.title}
              </h1>
              <p className="mt-2 line-clamp-2 text-sm text-white/80">
                {hero.excerpt}
              </p>
              <div className="mt-3 flex items-center gap-3 text-xs text-white/70">
                <span>{hero.author.name}</span>
                <span>·</span>
                <span>{formatRelativeDate(hero.createdAt)}</span>
              </div>
            </div>
          </Link>

          <div className="grid gap-4 sm:grid-cols-2">
            {secondary.map((n) => (
              <NewsCard key={n.id} news={n} />
            ))}
          </div>
        </section>
      ) : (
        <EmptyState />
      )}

      {/* Main grid + trending */}
      {latest.length > 0 && (
        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          <section className="lg:col-span-2">
            <SectionHeading title="Latest News" href="/search" />
            <div className="grid gap-6 sm:grid-cols-2">
              {latest.map((n) => (
                <NewsCard key={n.id} news={n} />
              ))}
            </div>
          </section>

          <aside>
            <SectionHeading
              title="Trending"
              icon={<TrendingUp className="h-5 w-5 text-accent" />}
            />
            <ol className="space-y-4">
              {trending.map((n, i) => (
                <li key={n.id}>
                  <Link
                    href={`/news/${n.slug}`}
                    className="group flex gap-3 rounded-lg border border-border bg-card p-3 hover:shadow-md"
                  >
                    <span className="text-2xl font-black text-accent/40">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h4 className="line-clamp-2 text-sm font-semibold group-hover:text-accent">
                        {n.title}
                      </h4>
                      <span className="mt-1 flex items-center gap-1 text-xs text-muted">
                        <Eye className="h-3 w-3" /> {n.views} views
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      )}

      {/* Categories */}
      {categories.length > 0 && (
        <section className="mt-12">
          <SectionHeading title="Browse Categories" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/category/${c.slug}`}
                className="group flex items-center justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-accent"
              >
                <div>
                  <h3 className="font-bold group-hover:text-accent">{c.name}</h3>
                  <p className="text-xs text-muted">
                    {c._count.news} article{c._count.news === 1 ? "" : "s"}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function SectionHeading({
  title,
  href,
  icon,
}: {
  title: string;
  href?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex items-center justify-between">
      <h2 className="flex items-center gap-2 border-l-4 border-accent pl-3 text-xl font-bold">
        {icon}
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className="flex items-center gap-1 text-sm font-medium text-accent hover:underline"
        >
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-border p-16 text-center">
      <h1 className="text-2xl font-bold">No articles yet</h1>
      <p className="mt-2 text-muted">
        Published news will appear here. Sign in as an admin to create the first
        article.
      </p>
      <Link
        href="/admin"
        className="mt-6 inline-block rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
      >
        Go to Admin
      </Link>
    </div>
  );
}
