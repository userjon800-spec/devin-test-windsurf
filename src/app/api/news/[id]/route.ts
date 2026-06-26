import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { newsSchema } from "@/lib/validations";
import { uniqueNewsSlug } from "@/lib/slug";

type Params = { params: Promise<{ id: string }> };

// GET /api/news/[id]
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const news = await prisma.news.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        author: { select: { id: true, name: true } },
      },
    });
    if (!news) {
      return NextResponse.json({ error: "News not found" }, { status: 404 });
    }
    return NextResponse.json({ data: news });
  } catch (err) {
    console.error("GET /api/news/[id]", err);
    return NextResponse.json({ error: "Failed to fetch news" }, { status: 500 });
  }
}

// PUT /api/news/[id]  (admin only)
export async function PUT(req: NextRequest, { params }: Params) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const existing = await prisma.news.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "News not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = newsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const slug =
      data.title !== existing.title
        ? await uniqueNewsSlug(data.title, id)
        : existing.slug;

    const news = await prisma.news.update({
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

    return NextResponse.json({ data: news });
  } catch (err) {
    console.error("PUT /api/news/[id]", err);
    return NextResponse.json({ error: "Failed to update news" }, { status: 500 });
  }
}

// DELETE /api/news/[id]  (admin only)
export async function DELETE(_req: NextRequest, { params }: Params) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const existing = await prisma.news.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "News not found" }, { status: 404 });
    }
    await prisma.news.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/news/[id]", err);
    return NextResponse.json({ error: "Failed to delete news" }, { status: 500 });
  }
}
