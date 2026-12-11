"use client";

import Link from "next/link";
import { Eye, ShoppingCart, Sparkles } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatCedis } from "@/lib/format";
import type { StoreProduct } from "@/types/store";

export function ProductCard({ product }: { product: StoreProduct }) {
  const { addItem } = useCart();

  const isOutOfStock = product.stock <= 0;
  const isLowStock = !isOutOfStock && product.stock <= product.lowStockThreshold;
  const hasDiscount =
    product.compareAtPrice !== null && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100
      )
    : 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-green-300 hover:shadow-lg">
      {/* Image */}
      <div className="product-image-frame relative aspect-square overflow-hidden bg-white p-2 sm:p-3">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Top Badges */}
        <div className="pointer-events-none absolute left-2 top-2 flex flex-wrap gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
          {hasDiscount && (
            <span className="inline-flex items-center rounded-full bg-orange-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs sm:px-2.5 sm:py-1 sm:text-xs">
              -{discountPercent}%
            </span>
          )}
          {product.isBestSeller && !hasDiscount && (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-800 px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs sm:px-2.5 sm:py-1 sm:text-xs">
              <Sparkles className="h-2.5 w-2.5 text-amber-300 sm:h-3 sm:w-3" />
              Best Seller
            </span>
          )}
        </div>

        {/* Availability Badge */}
        <div className="pointer-events-none absolute bottom-2 left-2 sm:bottom-3 sm:left-3">
          {isOutOfStock ? (
            <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-semibold text-white sm:px-2.5 sm:py-1 sm:text-[11px]">
              Out of Stock
            </span>
          ) : isLowStock ? (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-semibold text-white sm:px-2.5 sm:py-1 sm:text-[11px]">
              Only {product.stock} left
            </span>
          ) : (
            <span className="rounded-full bg-green-50/95 px-2 py-0.5 text-[10px] font-semibold text-green-800 ring-1 ring-green-200 sm:px-2.5 sm:py-1 sm:text-[11px]">
              In Stock
            </span>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col border-t border-gray-100 p-2.5 sm:p-4">
        <div className="mb-1 flex items-center justify-between gap-1 text-[11px] text-gray-500 sm:text-xs">
          <Link
            href={`/shop?category=${product.category.slug}`}
            className="truncate font-semibold text-green-700 hover:underline"
          >
            {product.category.name}
          </Link>
          <span className="shrink-0 rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600 sm:px-2 sm:text-[11px]">
            {product.unit}
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 font-display text-xs font-bold leading-snug text-gray-900 transition-colors group-hover:text-green-800 sm:text-base"
        >
          {product.name}
        </Link>

        <p className="mt-1 hidden line-clamp-2 text-xs leading-relaxed text-gray-600 sm:block">
          {product.shortDescription}
        </p>

        {/* Price */}
        <div className="mt-auto pt-2.5 sm:pt-4">
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
            <span className="font-display text-sm font-extrabold text-green-800 sm:text-lg">
              {formatCedis(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-[11px] font-medium text-gray-400 line-through sm:text-xs">
                {formatCedis(product.compareAtPrice!)}
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="mt-2.5 flex items-center gap-1.5 sm:mt-3 sm:gap-2">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() =>
                addItem({
                  productId: product.id,
                  slug: product.slug,
                  name: product.name,
                  price: product.price,
                  unit: product.unit,
                  imageUrl: product.imageUrl,
                  stock: product.stock,
                })
              }
              className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-green-800 px-2 py-2 text-[11px] font-semibold text-white transition-all hover:bg-green-900 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500 sm:gap-1.5 sm:px-3 sm:py-2.5 sm:text-xs"
            >
              <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{isOutOfStock ? "Sold Out" : "Add to Cart"}</span>
            </button>

            <Link
              href={`/products/${product.slug}`}
              aria-label={`View details for ${product.name}`}
              className="flex items-center justify-center gap-1 rounded-xl border border-gray-200 bg-gray-50 p-2 text-xs font-semibold text-gray-700 transition-colors hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 sm:px-3 sm:py-2.5"
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Details</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
