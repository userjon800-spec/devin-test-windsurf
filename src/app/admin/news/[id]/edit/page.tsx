import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { NewsForm } from "@/components/admin/news-form";
import { getCategories } from "@/lib/data";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditNewsPage({ params }: Props) {
  const { id } = await params;
  const [news, categories] = await Promise.all([
    prisma.news.findUnique({ where: { id } }),
    getCategories(),
  ]);

  if (!news) notFound();

  return (
    <div>
      <Link
        href="/admin/news"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" /> Back to news
      </Link>
      <h1 className="mb-6 text-2xl font-bold">Edit Article</h1>

      <NewsForm
        categories={categories}
        newsId={news.id}
        defaultValues={{
          title: news.title,
          excerpt: news.excerpt,
          content: news.content,
          featuredImage: news.featuredImage ?? "",
          categoryId: news.categoryId,
          published: news.published,
        }}
      />
    </div>
  );
}
