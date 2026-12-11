"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Minus, Plus, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import type { StoreProduct } from "@/types/store";

export function ProductDetailActions({ product }: { product: StoreProduct }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);

  const isOutOfStock = product.stock <= 0;

  function handleAddToCart() {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        unit: product.unit,
        imageUrl: product.imageUrl,
        stock: product.stock,
      },
      quantity
    );
  }

  function handleOrderNow() {
    handleAddToCart();
    router.push("/checkout");
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        {/* Quantity Selector */}
        <div className="inline-flex items-center rounded-xl border border-stone-300 bg-white">
          <button
            type="button"
            disabled={isOutOfStock || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="flex h-11 w-11 cursor-pointer items-center justify-center text-stone-700 hover:text-emerald-800 disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-12 text-center font-display text-base font-bold text-stone-900">
            {quantity}
          </span>
          <button
            type="button"
            disabled={isOutOfStock || quantity >= product.stock}
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            aria-label="Increase quantity"
            className="flex h-11 w-11 cursor-pointer items-center justify-center text-stone-700 hover:text-emerald-800 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Add to Cart */}
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={handleAddToCart}
          className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-green-800 px-6 py-3.5 text-sm font-bold text-white shadow-xs transition-all hover:bg-green-900 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
        >
          <ShoppingCart className="h-4 w-4" />
          {isOutOfStock ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>

      {!isOutOfStock && (
        <button
          type="button"
          onClick={handleOrderNow}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-3.5 text-sm font-bold text-white shadow-xs transition-all hover:bg-orange-700 active:scale-[0.98]"
        >
          Order Now via WhatsApp
          <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
