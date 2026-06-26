import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

export async function uniqueNewsSlug(title: string, currentId?: string) {
  const base = slugify(title) || "article";
  let slug = base;
  let n = 1;
  while (true) {
    const existing = await prisma.news.findUnique({ where: { slug } });
    if (!existing || existing.id === currentId) return slug;
    slug = `${base}-${n++}`;
  }
}

export async function uniqueCategorySlug(name: string, currentId?: string) {
  const base = slugify(name) || "category";
  let slug = base;
  let n = 1;
  while (true) {
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (!existing || existing.id === currentId) return slug;
    slug = `${base}-${n++}`;
  }
}
