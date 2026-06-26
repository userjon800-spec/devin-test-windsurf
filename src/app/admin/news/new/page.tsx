import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NewsForm } from "@/components/admin/news-form";
import { getCategories } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function NewNewsPage() {
  const categories = await getCategories();

  return (
    <div>
      <Link
        href="/admin/news"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" /> Back to news
      </Link>
      <h1 className="mb-6 text-2xl font-bold">Create Article</h1>

      {categories.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted">
          You need at least one category before creating an article.{" "}
          <Link href="/admin/categories" className="text-accent hover:underline">
            Create a category
          </Link>
          .
        </div>
      ) : (
        <NewsForm categories={categories} />
      )}
    </div>
  );
}
