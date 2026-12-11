"use client";

import { useCallback, useEffect, useState } from "react";
import type { FulfilmentMethod, OrderStatus } from "@prisma/client";
import {
  ChevronDown,
  ChevronUp,
  MapPin,
  MessageCircle,
  Phone,
  Search,
} from "lucide-react";
import {
  formatCedis,
  FULFILMENT_LABELS,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
} from "@/lib/format";
import { buildWaMeUrl } from "@/lib/whatsapp";

const ALL_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_PICKUP",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

interface OrderRow {
  id: number;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  deliveryNotes: string | null;
  fulfilmentMethod: FulfilmentMethod;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  items: Array<{
    id: number;
    productName: string;
    unitPrice: number;
    quantity: number;
    subtotal: number;
  }>;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (search.trim()) params.set("search", search.trim());
      const res = await fetch(`/api/orders?${params.toString()}`);
      const data = await res.json();
      setOrders(data.orders || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  async function handleStatusChange(orderId: number, status: OrderStatus) {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status } : o))
        );
      } else {
        const data = await res.json();
        alert(data.error || "Failed to update order status");
      }
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-emerald-950">
          Order Management
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Track customer orders, update fulfilment statuses, and contact customers on WhatsApp.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer name, or phone..."
            className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-emerald-700 focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-medium text-stone-800"
        >
          <option value="ALL">All Statuses</option>
          {ALL_STATUSES.map((st) => (
            <option key={st} value={st}>
              {ORDER_STATUS_LABELS[st]}
            </option>
          ))}
        </select>
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {loading ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
            No orders match the selected filter.
          </div>
        ) : (
          orders.map((order) => {
            const isExpanded = expandedId === order.id;
            const customerWaUrl = buildWaMeUrl(
              order.customerPhone,
              `Hello ${order.customerName}, this is ABASAKESE FOOD STORE regarding your order ${order.orderNumber} (Total: ${formatCedis(order.totalAmount)}).`
            );

            return (
              <div
                key={order.id}
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-extrabold text-emerald-950">
                        {order.orderNumber}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                          ORDER_STATUS_STYLES[order.status]
                        }`}
                      >
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-600">
                        {FULFILMENT_LABELS[order.fulfilmentMethod]}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600">
                      <span className="font-bold text-stone-900">{order.customerName}</span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-stone-400" />
                        {order.customerPhone}
                      </span>
                      <span>
                        {new Date(order.createdAt).toLocaleString("en-GH", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-display text-lg font-extrabold text-emerald-900">
                      {formatCedis(order.totalAmount)}
                    </span>

                    <select
                      aria-label={`Change status for ${order.orderNumber}`}
                      disabled={updatingId === order.id}
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value as OrderStatus)
                      }
                      className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-bold text-stone-800"
                    >
                      {ALL_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {ORDER_STATUS_LABELS[st]}
                        </option>
                      ))}
                    </select>

                    {customerWaUrl && (
                      <a
                        href={customerWaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1ebe5d]"
                      >
                        <MessageCircle className="h-3.5 w-3.5 fill-white" />
                        WhatsApp
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : order.id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                    >
                      Items ({order.items.length})
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-stone-100 bg-stone-50/80 px-5 py-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                          Ordered Items
                        </h3>
                        <ul className="mt-2 divide-y divide-stone-200/70 rounded-xl border border-stone-200 bg-white px-3.5 py-1 text-xs">
                          {order.items.map((item) => (
                            <li
                              key={item.id}
                              className="flex items-center justify-between py-2"
                            >
                              <span className="font-semibold text-stone-900">
                                {item.productName} × {item.quantity}
                              </span>
                              <span className="font-bold text-emerald-900">
                                {formatCedis(item.subtotal)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-2 flex justify-between px-1 text-xs text-stone-600">
                          <span>Subtotal: {formatCedis(order.subtotal)}</span>
                          <span>Delivery Fee: {formatCedis(order.deliveryFee)}</span>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs">
                        <h3 className="font-bold uppercase tracking-wider text-stone-500">
                          Delivery / Pickup Details
                        </h3>
                        <div className="rounded-xl border border-stone-200 bg-white p-3.5 space-y-1.5">
                          <p className="flex items-start gap-1.5 text-stone-800">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" />
                            <span>
                              {order.deliveryAddress}
                              {order.city && order.city !== "Store Pickup"
                                ? `, ${order.city}`
                                : ""}
                            </span>
                          </p>
                          {order.deliveryNotes && (
                            <p className="text-stone-600">
                              <strong>Notes:</strong> {order.deliveryNotes}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
