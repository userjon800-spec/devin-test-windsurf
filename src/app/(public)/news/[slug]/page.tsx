import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Eye, Clock, Calendar } from "lucide-react";
import { NewsCard } from "@/components/news-card";
import { getNewsBySlug, getRelatedNews } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { formatDate, readingTime } from "@/lib/utils";
import { siteConfig } from "@/lib/site";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const news = await getNewsBySlug(slug);
  if (!news) return { title: "Article not found" };

  const url = `${siteConfig.url}/news/${news.slug}`;
  return {
    title: news.title,
    description: news.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: news.title,
      description: news.excerpt,
      publishedTime: news.createdAt.toISOString(),
      modifiedTime: news.updatedAt.toISOString(),
      authors: [news.author.name],
      section: news.category.name,
      images: news.featuredImage ? [{ url: news.featuredImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: news.title,
      description: news.excerpt,
      images: news.featuredImage ? [news.featuredImage] : undefined,
    },
  };
}

export default async function NewsDetailPage({ params }: Props) {
  const { slug } = await params;
  const news = await getNewsBySlug(slug);
  if (!news) notFound();

  await prisma.news.update({
    where: { id: news.id },
    data: { views: { increment: 1 } },
  });

  const related = await getRelatedNews(news.categoryId, news.id, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: news.title,
    description: news.excerpt,
    image: news.featuredImage ? [news.featuredImage] : undefined,
    datePublished: news.createdAt.toISOString(),
    dateModified: news.updatedAt.toISOString(),
    author: { "@type": "Person", name: news.author.name },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
    },
    articleSection: news.category.name,
    mainEntityOfPage: `${siteConfig.url}/news/${news.slug}`,
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="mb-4 text-sm text-muted">
        <Link href="/" className="hover:text-accent">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/category/${news.category.slug}`} className="hover:text-accent">
          {news.category.name}
        </Link>
      </nav>

      <Link
        href={`/category/${news.category.slug}`}
        className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white"
      >
        {news.category.name}
      </Link>

      <h1 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">
        {news.title}
      </h1>

      <p className="mt-4 text-lg text-muted">{news.excerpt}</p>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-border py-4 text-sm text-muted">
        <span className="flex items-center gap-2 font-medium text-foreground">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
            {news.author.name.charAt(0).toUpperCase()}
          </span>
          {news.author.name}
        </span>
        <span className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4" /> {formatDate(news.createdAt)}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="h-4 w-4" /> {readingTime(news.content)} min read
        </span>
        <span className="flex items-center gap-1.5">
          <Eye className="h-4 w-4" /> {news.views + 1} views
        </span>
      </div>

      {news.featuredImage && (
        <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-xl bg-foreground/5">
          <Image
            src={news.featuredImage}
            alt={news.title}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
        </div>
      )}

      <div
        className="article-body mt-8"
        dangerouslySetInnerHTML={{ __html: news.content }}
      />

      <div className="mt-10 flex items-start gap-4 rounded-xl border border-border bg-card p-5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-bold text-white">
          {news.author.name.charAt(0).toUpperCase()}
        </span>
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">
            Written by
          </p>
          <p className="text-lg font-bold">{news.author.name}</p>
          <p className="text-sm text-muted">
            Contributor at {siteConfig.name}, covering {news.category.name}.
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 border-l-4 border-accent pl-3 text-xl font-bold">
            Related Articles
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {related.map((n) => (
              <NewsCard key={n.id} news={n} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
