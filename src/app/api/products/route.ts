import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { productSchema, sanitizeText } from "@/lib/validation";
import { slugify } from "@/lib/format";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const sort = searchParams.get("sort")?.trim() || "newest";
    const includeInactive = searchParams.get("includeInactive") === "true";
    const page = Math.max(1, Number(searchParams.get("page") || 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12) || 12));

    const where: Prisma.ProductWhereInput = {};
    if (!includeInactive) {
      where.isActive = true;
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { shortDescription: { contains: search } },
        { description: { contains: search } },
      ];
    }
    if (category && category !== "all") {
      const numericCat = Number(category);
      if (Number.isInteger(numericCat) && numericCat > 0) {
        where.categoryId = numericCat;
      } else {
        where.category = { slug: category };
      }
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput[] = [{ createdAt: "desc" }];
    if (sort === "price_asc") {
      orderBy = [{ price: "asc" }, { createdAt: "desc" }];
    } else if (sort === "price_desc") {
      orderBy = [{ price: "desc" }, { createdAt: "desc" }];
    } else if (sort === "popular") {
      orderBy = [{ isBestSeller: "desc" }, { isFeatured: "desc" }, { createdAt: "desc" }];
    }

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true } },
        },
      }),
    ]);

    const serialized = products.map((p) => ({
      ...p,
      price: Number(p.price),
      compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
    }));

    return NextResponse.json({
      products: serialized,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const baseSlug = slugify(data.slug || data.name);
    if (!baseSlug) {
      return NextResponse.json({ error: "Invalid product slug" }, { status: 400 });
    }

    let slug = baseSlug;
    let suffix = 1;
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const product = await prisma.product.create({
      data: {
        name: sanitizeText(data.name),
        slug,
        shortDescription: sanitizeText(data.shortDescription),
        description: sanitizeText(data.description),
        price: data.price,
        compareAtPrice: data.compareAtPrice,
        unit: sanitizeText(data.unit),
        imageUrl: data.imageUrl,
        stock: data.stock,
        lowStockThreshold: data.lowStockThreshold,
        categoryId: data.categoryId,
        isFeatured: data.isFeatured,
        isBestSeller: data.isBestSeller,
        isSpecialOffer: data.isSpecialOffer,
        isActive: data.isActive,
      },
      include: { category: { select: { id: true, name: true, slug: true } } },
    });

    return NextResponse.json(
      {
        product: {
          ...product,
          price: Number(product.price),
          compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
