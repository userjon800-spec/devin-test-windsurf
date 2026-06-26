import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { newsSchema } from "@/lib/validations";
import { uniqueNewsSlug } from "@/lib/slug";
import { newsCardSelect } from "@/lib/data";

// GET /api/news?page=1&limit=10&category=slug&q=term&published=true
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 10));
    const categorySlug = searchParams.get("category");
    const q = searchParams.get("q")?.trim();
    const publishedParam = searchParams.get("published");

    const where: {
      published?: boolean;
      category?: { slug: string };
      OR?: { title?: object; excerpt?: object }[];
    } = {};

    if (publishedParam === null) where.published = true;
    else if (publishedParam !== "all") where.published = publishedParam === "true";

    if (categorySlug) where.category = { slug: categorySlug };
    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { excerpt: { contains: q, mode: "insensitive" } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.news.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: newsCardSelect,
      }),
      prisma.news.count({ where }),
    ]);

    return NextResponse.json({
      data: items,
      pagination: {
        page,
        limit,
        total,
        pageCount: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    console.error("GET /api/news", err);
    return NextResponse.json({ error: "Failed to fetch news" }, { status: 500 });
  }
}

// POST /api/news  (admin only)
export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = newsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });
    if (!category) {
      return NextResponse.json(
        { error: "Selected category does not exist" },
        { status: 400 },
      );
    }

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

    return NextResponse.json({ data: news }, { status: 201 });
  } catch (err) {
    console.error("POST /api/news", err);
    return NextResponse.json({ error: "Failed to create news" }, { status: 500 });
  }
}
