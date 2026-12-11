"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  MessageCircle,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { ThemeToggle } from "./ThemeToggle";
import { buildWaMeUrl } from "@/lib/whatsapp";
import type { StoreSettingsDTO } from "@/types/store";

export function Navbar({ settings }: { settings: StoreSettingsDTO }) {
  const { itemCount, openDrawer } = useCart();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

  const whatsappContactUrl = buildWaMeUrl(
    settings.whatsappNumber,
    `Hello ${settings.storeName}! I have a question about your food products.`
  );

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : "/shop");
    setMobileMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur-md">
      {/* Main Nav */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
        {/* Official Brand Logo */}
        <Link href="/" className="flex min-w-0 shrink items-center gap-2 sm:gap-2.5">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white shadow-sm ring-2 ring-green-800/15 sm:h-11 sm:w-11">
            <img
              src="/images/logo.jpeg"
              alt={`${settings.storeName} Logo`}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 leading-tight">
            <span className="block truncate font-display text-sm font-extrabold tracking-tight text-gray-900 sm:text-lg">
              {settings.storeName}
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-widest text-orange-600 sm:block">
              Quality Ghanaian Groceries
            </span>
          </div>
        </Link>

        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearch}
          className="hidden max-w-md flex-1 items-center md:flex"
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search rice, cooking oil, sardines, tomato mix..."
              className="w-full rounded-full border border-gray-300 bg-gray-50 py-2.5 pl-10 pr-20 text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:border-green-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-700/15"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-green-800 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-green-900"
            >
              Search
            </button>
          </div>
        </form>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-6 lg:flex">
          <Link
            href="/"
            className="text-sm font-semibold text-gray-700 transition-colors hover:text-green-800"
          >
            Home
          </Link>
          <Link
            href="/shop"
            className="text-sm font-semibold text-gray-700 transition-colors hover:text-green-800"
          >
            Shop All
          </Link>
          <Link
            href="/#categories"
            className="text-sm font-semibold text-gray-700 transition-colors hover:text-green-800"
          >
            Categories
          </Link>
          <Link
            href="/#special-offers"
            className="text-sm font-semibold text-orange-600 transition-colors hover:text-orange-700"
          >
            Offers
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeToggle />

          {whatsappContactUrl && (
            <a
              href={whatsappContactUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3.5 py-2 text-xs font-semibold text-green-800 transition-colors hover:bg-green-100 sm:inline-flex"
            >
              <MessageCircle className="h-4 w-4 text-green-600" />
              <span>WhatsApp</span>
            </a>
          )}

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open shopping cart"
            className="relative flex cursor-pointer items-center gap-1.5 rounded-full bg-orange-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-orange-700 active:scale-95 sm:gap-2 sm:px-3.5 sm:text-sm"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-xs font-extrabold text-orange-700">
              {itemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-gray-200 text-gray-700 sm:h-10 sm:w-10 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Compact Mobile Search Bar (always accessible on phones) */}
      <div className="border-t border-gray-100 px-3 py-2 md:hidden">
        <form onSubmit={handleSearch} className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-gray-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search rice, oil, sardines, tomato mix..."
            className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 pl-9 pr-18 text-base text-gray-900 placeholder:text-gray-400 focus:border-green-700 focus:bg-white focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            className="absolute right-1 cursor-pointer rounded-full bg-green-800 px-3 py-1.5 text-xs font-semibold text-white"
          >
            Search
          </button>
        </form>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-gray-200 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <div className="flex flex-col space-y-1">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-3 text-sm font-semibold text-gray-800 hover:bg-green-50 hover:text-green-900"
            >
              Home
            </Link>
            <Link
              href="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-3 text-sm font-semibold text-gray-800 hover:bg-green-50 hover:text-green-900"
            >
              Shop All Products
            </Link>
            <Link
              href="/#categories"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-3 text-sm font-semibold text-gray-800 hover:bg-green-50 hover:text-green-900"
            >
              Categories
            </Link>
            <Link
              href="/#special-offers"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-3 text-sm font-semibold text-orange-600 hover:bg-orange-50"
            >
              Special Offers
            </Link>
            <Link
              href="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-3 text-sm font-semibold text-gray-800 hover:bg-green-50 hover:text-green-900"
            >
              Shopping Cart ({itemCount})
            </Link>
            <Link
              href="/checkout"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-green-800 px-3.5 py-3 text-center text-sm font-bold text-white hover:bg-green-900"
            >
              Checkout via WhatsApp
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
