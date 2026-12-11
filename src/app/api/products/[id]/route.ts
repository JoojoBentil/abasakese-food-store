import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { productSchema, sanitizeText } from "@/lib/validation";
import { slugify } from "@/lib/format";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const numericId = Number(id);

  try {
    const product = await prisma.product.findFirst({
      where: Number.isInteger(numericId) && numericId > 0 ? { id: numericId } : { slug: id },
      include: { category: { select: { id: true, name: true, slug: true } } },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({
      product: {
        ...product,
        price: Number(product.price),
        compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
      },
    });
  } catch (error) {
    console.error("GET /api/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to load product" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }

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
    let slug = baseSlug;
    let suffix = 1;
    while (
      await prisma.product.findFirst({
        where: { slug, id: { not: productId } },
      })
    ) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const product = await prisma.product.update({
      where: { id: productId },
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

    return NextResponse.json({
      product: {
        ...product,
        price: Number(product.price),
        compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
      },
    });
  } catch (error) {
    console.error("PATCH /api/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }

  try {
    await prisma.product.delete({ where: { id: productId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
