import { Suspense } from "react";
import type { Metadata } from "next";
import { StorefrontShell } from "@/components/StorefrontShell";
import { ShopCatalog } from "@/components/ShopCatalog";
import { getCategories } from "@/lib/store-data";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Groceries",
  description:
    "Browse cooking oils, perfumed rice, canned foods, beverages, and Ghanaian pantry essentials in Ghana Cedis (GH₵).",
};

export default async function ShopPage() {
  const categories = await getCategories();

  let initialProducts: Awaited<ReturnType<typeof loadInitial>>["products"] = [];
  let initialTotal = 0;
  let initialTotalPages = 1;

  try {
    const res = await loadInitial();
    initialProducts = res.products;
    initialTotal = res.total;
    initialTotalPages = res.totalPages;
  } catch (err) {
    console.error("ShopPage initial load error:", err);
  }

  return (
    <StorefrontShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12">Loading shop...</div>}>
        <ShopCatalog
          initialCategories={categories}
          initialProducts={initialProducts}
          initialTotal={initialTotal}
          initialTotalPages={initialTotalPages}
        />
      </Suspense>
    </StorefrontShell>
  );
}

async function loadInitial() {
  const [total, raw] = await Promise.all([
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 12,
      include: { category: { select: { id: true, name: true, slug: true } } },
    }),
  ]);

  return {
    total,
    totalPages: Math.max(1, Math.ceil(total / 12)),
    products: raw.map((p) => ({
      ...p,
      price: Number(p.price),
      compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
    })),
  };
}
