"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatCedis } from "@/lib/format";
import type { StoreSettingsDTO } from "@/types/store";

export function CartPageView({ settings }: { settings: StoreSettingsDTO }) {
  const { items, itemCount, subtotal, hydrated, updateQuantity, removeItem } = useCart();

  const qualifiesForFreeDelivery =
    settings.freeDeliveryThreshold !== null &&
    subtotal >= settings.freeDeliveryThreshold;

  const estimatedDelivery =
    items.length === 0 || qualifiesForFreeDelivery ? 0 : settings.deliveryFee;

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-3xl bg-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-gray-900">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {itemCount} item{itemCount === 1 ? "" : "s"} in your basket
          </p>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 hover:text-orange-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue Shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-stone-200 bg-white px-6 py-20 text-center shadow-xs">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-stone-900">
            Your shopping cart is empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">
            Looks like you haven&apos;t added any groceries yet. Explore our fresh cooking
            oils, perfumed rice, canned foods, beverages, and more.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-800 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-900"
          >
            Browse Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {/* Items List */}
          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xs">
              <ul className="divide-y divide-stone-100">
                {items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <Link
                      href={`/products/${item.slug}`}
                      className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-stone-200 bg-stone-100"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex-1">
                      <Link
                        href={`/products/${item.slug}`}
                        className="font-display text-base font-bold text-stone-900 hover:text-emerald-800"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-stone-500">
                        Unit: {item.unit} • {formatCedis(item.price)} each
                      </p>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="flex h-9 w-9 cursor-pointer items-center justify-center text-stone-600 hover:text-emerald-800"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-10 text-center text-sm font-bold text-stone-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity + 1)
                            }
                            disabled={item.quantity >= item.stock}
                            aria-label="Increase quantity"
                            className="flex h-9 w-9 cursor-pointer items-center justify-center text-stone-600 hover:text-emerald-800 disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="font-display text-base font-extrabold text-emerald-900">
                            {formatCedis(item.price * item.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Summary */}
          <div>
            <div className="sticky top-24 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-lg font-bold text-stone-900">
                Order Summary
              </h2>

              <div className="mt-5 space-y-3 border-b border-stone-100 pb-4 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal ({itemCount} items)</span>
                  <span className="font-semibold text-stone-900">
                    {formatCedis(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Est. Home Delivery</span>
                  <span className="font-semibold text-stone-900">
                    {qualifiesForFreeDelivery ? (
                      <span className="text-emerald-700">FREE</span>
                    ) : (
                      formatCedis(estimatedDelivery)
                    )}
                  </span>
                </div>
                <p className="text-xs text-stone-500">
                  Store Pickup is always <strong>FREE</strong> (selectable at checkout).
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="font-display text-base font-bold text-stone-900">
                  Estimated Total
                </span>
                <span className="font-display text-2xl font-extrabold text-green-800">
                  {formatCedis(subtotal + estimatedDelivery)}
                </span>
              </div>

              <Link
                href="/checkout"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3.5 text-sm font-bold text-white shadow-xs transition-all hover:bg-orange-700"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/shop"
                className="mt-3 flex w-full items-center justify-center rounded-xl border border-stone-200 bg-stone-50 px-5 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-100"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
