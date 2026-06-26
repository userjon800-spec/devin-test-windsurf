"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { newsSchema, type NewsInput } from "@/lib/validations";
import { slugify } from "@/lib/utils";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { ImageUploader } from "@/components/admin/image-uploader";
import { createNews, updateNews } from "@/lib/actions/news";

type Category = { id: string; name: string };

type Props = {
  categories: Category[];
  newsId?: string;
  defaultValues?: Partial<NewsInput>;
};

const labelClass = "mb-1 block text-sm font-medium";
const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent";

export function NewsForm({ categories, newsId, defaultValues }: Props) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<NewsInput>({
    resolver: zodResolver(newsSchema),
    defaultValues: {
      title: "",
      excerpt: "",
      content: "",
      featuredImage: "",
      categoryId: "",
      published: false,
      ...defaultValues,
    },
  });

  const title = watch("title");

  async function onSubmit(data: NewsInput) {
    setServerError(null);
    const result = newsId
      ? await updateNews(newsId, data)
      : await createNews(data);

    if (!result.success) {
      setServerError(result.error ?? "Something went wrong");
      return;
    }
    router.push("/admin/news");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-6 lg:grid-cols-3"
    >
      <div className="space-y-5 lg:col-span-2">
        {serverError && (
          <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-500">
            {serverError}
          </p>
        )}

        <div>
          <label htmlFor="title" className={labelClass}>
            Title
          </label>
          <input id="title" {...register("title")} className={inputClass} />
          {title && (
            <p className="mt-1 text-xs text-muted">
              Slug: <span className="font-mono">{slugify(title) || "—"}</span>
            </p>
          )}
          {errors.title && (
            <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="excerpt" className={labelClass}>
            Excerpt
          </label>
          <textarea
            id="excerpt"
            rows={3}
            {...register("excerpt")}
            className={inputClass}
          />
          {errors.excerpt && (
            <p className="mt-1 text-xs text-red-500">{errors.excerpt.message}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Content</label>
          <Controller
            control={control}
            name="content"
            render={({ field }) => (
              <RichTextEditor value={field.value} onChange={field.onChange} />
            )}
          />
          {errors.content && (
            <p className="mt-1 text-xs text-red-500">{errors.content.message}</p>
          )}
        </div>
      </div>

      <aside className="space-y-5">
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="mb-3 font-semibold">Publish</h3>
          <Controller
            control={control}
            name="published"
            render={({ field }) => (
              <label className="flex cursor-pointer items-center justify-between">
                <span className="text-sm">Published</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={field.value}
                  onClick={() => field.onChange(!field.value)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    field.value ? "bg-accent" : "bg-foreground/20"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      field.value ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </label>
            )}
          />
          <p className="mt-2 text-xs text-muted">
            Drafts are hidden from the public site.
          </p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {newsId ? "Update Article" : "Create Article"}
          </button>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <label htmlFor="categoryId" className={labelClass}>
            Category
          </label>
          <select
            id="categoryId"
            {...register("categoryId")}
            className={inputClass}
          >
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p className="mt-1 text-xs text-red-500">
              {errors.categoryId.message}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <label className={labelClass}>Featured Image</label>
          <Controller
            control={control}
            name="featuredImage"
            render={({ field }) => (
              <ImageUploader
                value={field.value ?? ""}
                onChange={field.onChange}
              />
            )}
          />
          {errors.featuredImage && (
            <p className="mt-1 text-xs text-red-500">
              {errors.featuredImage.message}
            </p>
          )}
        </div>
      </aside>
    </form>
  );
}
