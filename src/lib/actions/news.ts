"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { newsSchema, type NewsInput } from "@/lib/validations";
import { uniqueNewsSlug } from "@/lib/slug";

type ActionResult = { success: boolean; error?: string; id?: string };

export async function createNews(input: NewsInput): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { success: false, error: "Unauthorized" };

  const parsed = newsSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const data = parsed.data;
  const slug = await uniqueNewsSlug(data.title);

  const news = await prisma.news.create({
    data: {
      title: data.title,
      slug,
      excerpt: data.excerpt,
      content: data.content,
      featuredImage: data.featuredImage || null,
      published: data.published,
      categoryId: data.categoryId,
      authorId: admin.id,
    },
  });

  revalidatePath("/admin/news");
  revalidatePath("/");
  return { success: true, id: news.id };
}

export async function updateNews(
  id: string,
  input: NewsInput,
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { success: false, error: "Unauthorized" };

  const existing = await prisma.news.findUnique({ where: { id } });
  if (!existing) return { success: false, error: "Article not found" };

  const parsed = newsSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const data = parsed.data;
  const slug =
    data.title !== existing.title
      ? await uniqueNewsSlug(data.title, id)
      : existing.slug;

  await prisma.news.update({
    where: { id },
    data: {
      title: data.title,
      slug,
      excerpt: data.excerpt,
      content: data.content,
      featuredImage: data.featuredImage || null,
      published: data.published,
      categoryId: data.categoryId,
    },
  });

  revalidatePath("/admin/news");
  revalidatePath("/");
  revalidatePath(`/news/${slug}`);
  return { success: true, id };
}

export async function deleteNews(id: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { success: false, error: "Unauthorized" };

  await prisma.news.delete({ where: { id } });
  revalidatePath("/admin/news");
  revalidatePath("/");
  return { success: true };
}

export async function toggleNewsPublished(id: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { success: false, error: "Unauthorized" };

  const existing = await prisma.news.findUnique({ where: { id } });
  if (!existing) return { success: false, error: "Article not found" };

  await prisma.news.update({
    where: { id },
    data: { published: !existing.published },
  });
  revalidatePath("/admin/news");
  revalidatePath("/");
  return { success: true };
}
