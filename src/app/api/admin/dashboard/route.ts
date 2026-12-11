import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const [totalProducts, totalOrders, pendingOrders, salesAggregate, recentOrders, allProducts] =
      await Promise.all([
        prisma.product.count(),
        prisma.order.count(),
        prisma.order.count({ where: { status: "PENDING" } }),
        prisma.order.aggregate({
          where: { status: { not: "CANCELLED" } },
          _sum: { totalAmount: true },
        }),
        prisma.order.findMany({
          orderBy: { createdAt: "desc" },
          take: 6,
          include: { items: true },
        }),
        prisma.product.findMany({
          where: { isActive: true },
          include: { category: { select: { name: true } } },
          orderBy: { stock: "asc" },
        }),
      ]);

    const lowStockProducts = allProducts
      .filter((p) => p.stock <= p.lowStockThreshold)
      .slice(0, 8)
      .map((p) => ({
        id: p.id,
        name: p.name,
        stock: p.stock,
        lowStockThreshold: p.lowStockThreshold,
        price: Number(p.price),
        imageUrl: p.imageUrl,
        categoryName: p.category.name,
      }));

    return NextResponse.json({
      stats: {
        totalProducts,
        totalOrders,
        pendingOrders,
        totalSales: Number(salesAggregate._sum.totalAmount || 0),
      },
      recentOrders: recentOrders.map((o) => ({
        ...o,
        subtotal: Number(o.subtotal),
        deliveryFee: Number(o.deliveryFee),
        totalAmount: Number(o.totalAmount),
        itemCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
      })),
      lowStockProducts,
    });
  } catch (error) {
    console.error("GET /api/admin/dashboard error:", error);
    return NextResponse.json({ error: "Failed to load dashboard overview" }, { status: 500 });
  }
}
