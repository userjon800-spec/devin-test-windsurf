"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { categorySchema, type CategoryInput } from "@/lib/validations";
import { uniqueCategorySlug } from "@/lib/slug";

type ActionResult = { success: boolean; error?: string };

export async function createCategory(
  input: CategoryInput,
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { success: false, error: "Unauthorized" };

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const { name } = parsed.data;
  const existing = await prisma.category.findUnique({ where: { name } });
  if (existing) {
    return { success: false, error: "A category with this name already exists" };
  }

  const slug = await uniqueCategorySlug(name);
  await prisma.category.create({ data: { name, slug } });

  revalidatePath("/admin/categories");
  revalidatePath("/");
  return { success: true };
}

export async function updateCategory(
  id: string,
  input: CategoryInput,
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { success: false, error: "Unauthorized" };

  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) return { success: false, error: "Category not found" };

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const { name } = parsed.data;
  const dupe = await prisma.category.findFirst({ where: { name, NOT: { id } } });
  if (dupe) {
    return { success: false, error: "A category with this name already exists" };
  }

  const slug =
    name !== existing.name ? await uniqueCategorySlug(name, id) : existing.slug;
  await prisma.category.update({ where: { id }, data: { name, slug } });

  revalidatePath("/admin/categories");
  revalidatePath("/");
  return { success: true };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { success: false, error: "Unauthorized" };

  const existing = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { news: true } } },
  });
  if (!existing) return { success: false, error: "Category not found" };
  if (existing._count.news > 0) {
    return {
      success: false,
      error: `Cannot delete: ${existing._count.news} article(s) use this category.`,
    };
  }

  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
  revalidatePath("/");
  return { success: true };
}
