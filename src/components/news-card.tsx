import Image from "next/image";
import Link from "next/link";
import { Eye } from "lucide-react";
import { formatRelativeDate } from "@/lib/utils";
import type { NewsCard as NewsCardType } from "@/lib/data";

export function NewsCard({
  news,
  priority = false,
}: {
  news: NewsCardType;
  priority?: boolean;
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-lg">
      <Link
        href={`/news/${news.slug}`}
        className="relative block aspect-[16/9] overflow-hidden bg-foreground/5"
      >
        {news.featuredImage ? (
          <Image
            src={news.featuredImage}
            alt={news.title}
            fill
            priority={priority}
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted">
            <span className="text-sm">No image</span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-white">
          {news.category.name}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg font-bold leading-snug">
          <Link href={`/news/${news.slug}`} className="hover:text-accent">
            {news.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted">
          {news.excerpt}
        </p>
        <div className="mt-3 flex items-center justify-between text-xs text-muted">
          <span>{news.author.name}</span>
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" /> {news.views}
            </span>
            <span>{formatRelativeDate(news.createdAt)}</span>
          </span>
        </div>
      </div>
    </article>
  );
}

export function NewsCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="aspect-[16/9] animate-pulse bg-foreground/10" />
      <div className="space-y-3 p-4">
        <div className="h-5 w-3/4 animate-pulse rounded bg-foreground/10" />
        <div className="h-4 w-full animate-pulse rounded bg-foreground/10" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-foreground/10" />
      </div>
    </div>
  );
}
