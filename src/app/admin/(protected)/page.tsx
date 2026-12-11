"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { OrderStatus } from "@prisma/client";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  DollarSign,
  Package,
  ShoppingCart,
} from "lucide-react";
import {
  formatCedis,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
} from "@/lib/format";

interface DashboardData {
  stats: {
    totalProducts: number;
    totalOrders: number;
    pendingOrders: number;
    totalSales: number;
  };
  recentOrders: Array<{
    id: number;
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    totalAmount: number;
    status: OrderStatus;
    itemCount: number;
    createdAt: string;
  }>;
  lowStockProducts: Array<{
    id: number;
    name: string;
    stock: number;
    lowStockThreshold: number;
    price: number;
    imageUrl: string;
    categoryName: string;
  }>;
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-stone-200" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      </div>
    );
  }

  const stats = data?.stats ?? {
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalSales: 0,
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-emerald-950 sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Monitor store sales, pending WhatsApp orders, and inventory health.
          </p>
        </div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-900"
        >
          Manage Products
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Sales",
            value: formatCedis(stats.totalSales),
            icon: DollarSign,
            color: "bg-emerald-100 text-emerald-800",
          },
          {
            label: "Total Orders",
            value: String(stats.totalOrders),
            icon: ShoppingCart,
            color: "bg-blue-100 text-blue-800",
          },
          {
            label: "Pending Orders",
            value: String(stats.pendingOrders),
            icon: Clock,
            color: "bg-orange-100 text-orange-700",
          },
          {
            label: "Total Products",
            value: String(stats.totalProducts),
            icon: Package,
            color: "bg-purple-100 text-purple-800",
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                {card.label}
              </span>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.color}`}>
                <card.icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold text-stone-900">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Two-Column Panels */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Orders */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-stone-900">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-bold text-emerald-800 hover:text-orange-600"
            >
              View All Orders →
            </Link>
          </div>

          {!data?.recentOrders.length ? (
            <p className="mt-6 text-sm text-stone-500">
              No orders yet. Customer orders placed via WhatsApp will appear here automatically.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-xs uppercase text-stone-500">
                    <th className="py-2.5 pr-3">Order #</th>
                    <th className="py-2.5 pr-3">Customer</th>
                    <th className="py-2.5 pr-3">Total</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {data.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="py-3 pr-3 font-mono text-xs font-bold text-stone-900">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-stone-900">{order.customerName}</p>
                        <p className="text-xs text-stone-500">{order.customerPhone}</p>
                      </td>
                      <td className="py-3 pr-3 font-bold text-emerald-900">
                        {formatCedis(order.totalAmount)}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            ORDER_STATUS_STYLES[order.status]
                          }`}
                        >
                          {ORDER_STATUS_LABELS[order.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Low Stock Products */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-stone-900">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Low-Stock Alerts
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-bold text-emerald-800 hover:text-orange-600"
            >
              Restock →
            </Link>
          </div>

          {!data?.lowStockProducts.length ? (
            <p className="mt-6 text-sm text-emerald-700">
              All products are well stocked!
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-stone-100">
              {data.lowStockProducts.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-11 w-11 shrink-0 rounded-lg border border-stone-200 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-stone-900">{item.name}</p>
                    <p className="text-[11px] text-stone-500">{item.categoryName}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                      item.stock === 0
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {item.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
