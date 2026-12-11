"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/settings", label: "Store Settings", icon: Settings },
];

export function AdminShell({
  adminName,
  adminEmail,
  children,
}: {
  adminName: string;
  adminEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-stone-950/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-green-950 text-green-100 transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-green-900 px-5 py-4">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-white shadow-sm ring-2 ring-orange-400/50">
              <img
                src="/images/logo.jpeg"
                alt="Abasakese Logo"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="leading-tight">
              <span className="block font-display text-sm font-extrabold text-white">
                ABASAKESE
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-amber-300">
                Admin Portal
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="text-green-200 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-orange-600 text-white shadow-xs"
                    : "text-green-200 hover:bg-green-900 hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-green-900 p-4">
          <div className="mb-3 flex items-center justify-between gap-2 rounded-xl bg-green-900/60 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">{adminName}</p>
              <p className="truncate text-[11px] text-green-300">{adminEmail}</p>
            </div>
            <ThemeToggle className="!h-8 !w-8 shrink-0 !border-green-700 !bg-green-900 !text-amber-300" />
          </div>
          <Link
            href="/"
            target="_blank"
            className="mb-2 flex items-center justify-center gap-1.5 rounded-xl border border-green-800 px-3 py-2 text-xs font-semibold text-green-200 hover:bg-green-900 hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Store
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-red-600/20 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-600 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3 sm:px-6 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-700"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-sm font-extrabold text-emerald-950">
            ABASAKESE Admin
          </span>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/" className="text-xs font-bold text-emerald-800">
              Store
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
