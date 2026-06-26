import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export const newsCardSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  featuredImage: true,
  views: true,
  createdAt: true,
  category: { select: { name: true, slug: true } },
  author: { select: { name: true } },
} satisfies Prisma.NewsSelect;

export async function getCategories() {
  return prisma.category.findMany({ orderBy: { name: "asc" } });
}

export async function getCategoriesWithCount() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { news: { where: { published: true } } } },
    },
  });
}

export async function getLatestNews(take = 8) {
  return prisma.news.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    take,
    select: newsCardSelect,
  });
}

export async function getTrendingNews(take = 5) {
  return prisma.news.findMany({
    where: { published: true },
    orderBy: [{ views: "desc" }, { createdAt: "desc" }],
    take,
    select: newsCardSelect,
  });
}

export async function getFeaturedNews(take = 5) {
  return prisma.news.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    take,
    select: newsCardSelect,
  });
}

export async function getNewsBySlug(slug: string) {
  return prisma.news.findFirst({
    where: { slug, published: true },
    include: {
      category: { select: { name: true, slug: true } },
      author: { select: { name: true } },
    },
  });
}

export async function getRelatedNews(
  categoryId: string,
  excludeId: string,
  take = 3,
) {
  return prisma.news.findMany({
    where: { categoryId, published: true, NOT: { id: excludeId } },
    orderBy: { createdAt: "desc" },
    take,
    select: newsCardSelect,
  });
}

const PAGE_SIZE = 9;

export async function getNewsByCategory(slug: string, page = 1) {
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) return null;

  const [items, total] = await Promise.all([
    prisma.news.findMany({
      where: { categoryId: category.id, published: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: newsCardSelect,
    }),
    prisma.news.count({
      where: { categoryId: category.id, published: true },
    }),
  ]);

  return {
    category,
    items,
    total,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export async function searchNews(query: string, page = 1) {
  const where: Prisma.NewsWhereInput = {
    published: true,
    OR: [
      { title: { contains: query, mode: "insensitive" } },
      { excerpt: { contains: query, mode: "insensitive" } },
      { content: { contains: query, mode: "insensitive" } },
    ],
  };

  const [items, total] = await Promise.all([
    prisma.news.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: newsCardSelect,
    }),
    prisma.news.count({ where }),
  ]);

  return {
    items,
    total,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export type NewsCard = Prisma.NewsGetPayload<{ select: typeof newsCardSelect }>;
