"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  MessageCircle,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatCedis } from "@/lib/format";
import type { StoreSettingsDTO } from "@/types/store";

interface OrderResult {
  orderNumber: string;
  totalAmount: number;
  fulfilmentMethod: "HOME_DELIVERY" | "STORE_PICKUP";
  whatsappUrl: string | null;
  whatsappConfigured: boolean;
  whatsappMessage: string;
}

export function CheckoutForm({ settings }: { settings: StoreSettingsDTO }) {
  const { items, subtotal, hydrated, clearCart, showToast } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [fulfilmentMethod, setFulfilmentMethod] = useState<
    "HOME_DELIVERY" | "STORE_PICKUP"
  >("HOME_DELIVERY");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [city, setCity] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [orderResult, setOrderResult] = useState<OrderResult | null>(null);

  const qualifiesForFreeDelivery =
    settings.freeDeliveryThreshold !== null &&
    subtotal >= settings.freeDeliveryThreshold;

  const deliveryFee =
    fulfilmentMethod === "STORE_PICKUP" || qualifiesForFreeDelivery
      ? 0
      : settings.deliveryFee;

  const totalAmount = Number((subtotal + deliveryFee).toFixed(2));

  function validateClient(): boolean {
    const errs: Record<string, string> = {};
    if (customerName.trim().length < 2) {
      errs.customerName = "Please enter your full name.";
    }
    const cleanPhone = phoneDigits.replace(/\D/g, "");
    if (!(cleanPhone.length === 9 || (cleanPhone.startsWith("0") && cleanPhone.length === 10))) {
      errs.customerPhone = "Enter a valid 9-digit Ghana mobile number after +233 (e.g. 24 123 4567).";
    }
    if (fulfilmentMethod === "HOME_DELIVERY") {
      if (deliveryAddress.trim().length < 4) {
        errs.deliveryAddress = "Please enter your delivery address or GhanaPost GPS.";
      }
      if (city.trim().length < 2) {
        errs.city = "Please enter your city or town.";
      }
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError("Your cart is empty. Please add products before placing an order.");
      return;
    }

    if (!validateClient()) return;

    setSubmitting(true);
    try {
      const cleanedLocal = phoneDigits.replace(/\D/g, "").replace(/^0/, "");
      const formattedPhone = `+233${cleanedLocal}`;

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: formattedPhone,
          fulfilmentMethod,
          deliveryAddress:
            fulfilmentMethod === "HOME_DELIVERY" ? deliveryAddress.trim() : "Store Pickup",
          city: fulfilmentMethod === "HOME_DELIVERY" ? city.trim() : "Store Pickup",
          deliveryNotes: deliveryNotes.trim(),
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit your order. Please check your details.");
        return;
      }

      const confirmation: OrderResult = {
        orderNumber: data.order.orderNumber,
        totalAmount: data.order.totalAmount,
        fulfilmentMethod: data.order.fulfilmentMethod,
        whatsappUrl: data.whatsappUrl,
        whatsappConfigured: data.whatsappConfigured,
        whatsappMessage: data.whatsappMessage,
      };

      setOrderResult(confirmation);
      clearCart();
      showToast(`Order ${confirmation.orderNumber} saved! Opening WhatsApp...`);

      // Open WhatsApp in a new tab using the official wa.me link
      if (confirmation.whatsappUrl) {
        window.open(confirmation.whatsappUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      console.error("Order submit error:", err);
      setError("Network error while placing your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function copyMessage() {
    if (!orderResult) return;
    try {
      await navigator.clipboard.writeText(orderResult.whatsappMessage);
      showToast("Order message copied to clipboard!");
    } catch {
      showToast("Could not copy automatically. Please select and copy the text.", "error");
    }
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-3xl bg-white" />
      </div>
    );
  }

  // Order Confirmation Screen after submission
  if (orderResult) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-md sm:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-extrabold text-emerald-950 sm:text-3xl">
              Order Saved! Complete on WhatsApp
            </h1>
            <p className="mt-2 max-w-lg text-sm text-stone-600">
              Your order <strong>{orderResult.orderNumber}</strong> has been recorded with
              status <strong>Pending</strong>. Send the pre-filled WhatsApp message so our
              team can confirm stock, delivery time, and payment.
            </p>
          </div>

          <div className="mt-6 grid gap-3 rounded-2xl bg-[#fafaf7] p-4 text-sm sm:grid-cols-3">
            <div>
              <span className="block text-xs text-stone-500">Order Number</span>
              <span className="font-display font-bold text-stone-900">
                {orderResult.orderNumber}
              </span>
            </div>
            <div>
              <span className="block text-xs text-stone-500">Fulfilment</span>
              <span className="font-semibold text-stone-900">
                {orderResult.fulfilmentMethod === "HOME_DELIVERY"
                  ? "Home Delivery"
                  : "Store Pickup"}
              </span>
            </div>
            <div>
              <span className="block text-xs text-stone-500">Total Amount</span>
              <span className="font-display font-extrabold text-emerald-900">
                {formatCedis(orderResult.totalAmount)}
              </span>
            </div>
          </div>

          {!orderResult.whatsappConfigured && (
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="font-bold">Store WhatsApp number not configured yet</p>
                <p className="mt-0.5 text-xs">
                  Your order was saved in the store database. The store administrator can
                  configure the WhatsApp business number in{" "}
                  <strong>Admin Dashboard → Store Settings</strong> or via{" "}
                  <code>STORE_WHATSAPP_NUMBER</code> in <code>.env</code>. You can copy your
                  formatted order message below.
                </p>
              </div>
            </div>
          )}

          {/* Formatted Message Preview */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                WhatsApp Order Message
              </span>
              <button
                type="button"
                onClick={copyMessage}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-orange-600"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Message
              </button>
            </div>
            <pre className="mt-2 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-stone-200 bg-stone-50 p-4 font-mono text-xs leading-relaxed text-stone-800">
              {orderResult.whatsappMessage}
            </pre>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            {orderResult.whatsappUrl && (
              <a
                href={orderResult.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3.5 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#1ebe5d]"
              >
                <MessageCircle className="h-5 w-5 fill-white" />
                Open WhatsApp to Send Order
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            <Link
              href="/shop"
              className="flex items-center justify-center rounded-xl border border-stone-300 bg-white px-6 py-3.5 text-sm font-bold text-stone-800 hover:bg-stone-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty Cart Guard
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-stone-200 bg-white px-6 py-16 shadow-xs">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-stone-900">
            Your basket is empty
          </h1>
          <p className="mt-2 text-sm text-stone-500">
            Add groceries to your cart before proceeding to WhatsApp checkout.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-800 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-900"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/cart"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-green-800 hover:text-orange-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Cart
      </Link>

      <h1 className="mt-3 font-display text-3xl font-extrabold text-gray-900">
        Checkout &amp; Order via WhatsApp
      </h1>
      <p className="mt-1 text-sm text-stone-600">
        No account required. Enter your delivery or pickup details and send your order
        directly to {settings.storeName} on WhatsApp.
      </p>

      {error && (
        <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Left: Customer & Fulfilment Form */}
        <div className="space-y-6 lg:col-span-2">
          {/* Fulfilment Option */}
          <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-stone-900">
              1. Choose Fulfilment Method
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setFulfilmentMethod("HOME_DELIVERY")}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                  fulfilmentMethod === "HOME_DELIVERY"
                    ? "border-green-700 bg-green-50/70"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-stone-900">
                    Home Delivery
                  </p>
                  <p className="mt-0.5 text-xs text-stone-600">
                    {qualifiesForFreeDelivery
                      ? "FREE delivery unlocked!"
                      : `Delivered to your doorstep (${formatCedis(settings.deliveryFee)})`}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFulfilmentMethod("STORE_PICKUP")}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                  fulfilmentMethod === "STORE_PICKUP"
                    ? "border-green-700 bg-green-50/70"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-stone-900">
                    Store Pickup
                  </p>
                  <p className="mt-0.5 text-xs text-stone-600">
                    FREE • Pick up at {settings.address}
                  </p>
                </div>
              </button>
            </div>
          </section>

          {/* Customer Details */}
          <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-stone-900">
              2. Customer &amp; {fulfilmentMethod === "HOME_DELIVERY" ? "Delivery" : "Pickup"}{" "}
              Details
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {/* Full Name */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="customerName"
                  className="block text-xs font-bold uppercase tracking-wider text-stone-700"
                >
                  Customer Full Name *
                </label>
                <input
                  id="customerName"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Akosua Mensah"
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 sm:text-sm"
                />
                {fieldErrors.customerName && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.customerName}
                  </p>
                )}
              </div>

              {/* Phone with +233 */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="customerPhone"
                  className="block text-xs font-bold uppercase tracking-wider text-stone-700"
                >
                  Phone Number (Ghana +233) *
                </label>
                <div className="mt-1.5 flex overflow-hidden rounded-xl border border-stone-300 bg-white focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/15">
                  <span className="flex items-center border-r border-stone-200 bg-stone-100 px-3.5 text-sm font-bold text-stone-700">
                    🇬🇭 +233
                  </span>
                  <input
                    id="customerPhone"
                    type="tel"
                    required
                    value={phoneDigits}
                    onChange={(e) => setPhoneDigits(e.target.value)}
                    placeholder="24 123 4567"
                    className="w-full px-4 py-3 text-base text-stone-900 focus:outline-none sm:text-sm"
                  />
                </div>
                {fieldErrors.customerPhone && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.customerPhone}
                  </p>
                )}
              </div>

              {fulfilmentMethod === "HOME_DELIVERY" && (
                <>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="deliveryAddress"
                      className="block text-xs font-bold uppercase tracking-wider text-stone-700"
                    >
                      Delivery Address / Landmark / GhanaPost GPS *
                    </label>
                    <input
                      id="deliveryAddress"
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="e.g. House 14, Banana Street, near Shell Station (GA-123-4567)"
                      className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 sm:text-sm"
                    />
                    {fieldErrors.deliveryAddress && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.deliveryAddress}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="city"
                      className="block text-xs font-bold uppercase tracking-wider text-stone-700"
                    >
                      City or Town *
                    </label>
                    <input
                      id="city"
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. East Legon, Accra"
                      className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 sm:text-sm"
                    />
                    {fieldErrors.city && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.city}
                      </p>
                    )}
                  </div>
                </>
              )}

              <div className="sm:col-span-2">
                <label
                  htmlFor="deliveryNotes"
                  className="block text-xs font-bold uppercase tracking-wider text-stone-700"
                >
                  Additional Delivery / Pickup Instructions (Optional)
                </label>
                <textarea
                  id="deliveryNotes"
                  rows={3}
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="Preferred delivery time, call upon arrival, gate instructions..."
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 sm:text-sm"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right: Order Summary & WhatsApp Submit Button */}
        <div>
          <div className="sticky top-24 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-stone-900">
              Order Summary
            </h2>

            <ul className="mt-4 max-h-72 divide-y divide-stone-100 overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.productId} className="flex items-center gap-3 py-3">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-12 w-12 shrink-0 rounded-lg border border-stone-200 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-stone-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-stone-500">
                      Qty {item.quantity} × {formatCedis(item.price)}
                    </p>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-900">
                    {formatCedis(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2.5 border-t border-stone-100 pt-4 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span className="font-semibold text-stone-900">
                  {formatCedis(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>
                  {fulfilmentMethod === "STORE_PICKUP"
                    ? "Store Pickup"
                    : "Home Delivery"}
                </span>
                <span className="font-semibold text-emerald-700">
                  {deliveryFee === 0 ? "FREE" : formatCedis(deliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-stone-100 pt-3">
                <span className="font-display text-base font-bold text-stone-900">
                  Total
                </span>
                <span className="font-display text-2xl font-extrabold text-green-800">
                  {formatCedis(totalAmount)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#25D366] px-6 py-4 text-sm font-extrabold text-white shadow-md transition-all hover:bg-[#1ebe5d] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Saving Order...
                </>
              ) : (
                <>
                  <MessageCircle className="h-5 w-5 fill-white" />
                  Place Order via WhatsApp
                </>
              )}
            </button>

            <p className="mt-3 text-center text-xs leading-relaxed text-stone-500">
              Your order is saved securely first, then WhatsApp opens in a new tab with
              your complete order details ready to send.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
