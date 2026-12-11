"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ProductCard } from "./ProductCard";
import type { StoreCategory, StoreProduct } from "@/types/store";

interface ShopCatalogProps {
  initialCategories: StoreCategory[];
  initialProducts: StoreProduct[];
  initialTotal: number;
  initialTotalPages: number;
}

export function ShopCatalog({
  initialCategories,
  initialProducts,
  initialTotal,
  initialTotalPages,
}: ShopCatalogProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [page, setPage] = useState(Number(searchParams.get("page") || 1) || 1);

  const [products, setProducts] = useState<StoreProduct[]>(initialProducts);
  const [total, setTotal] = useState(initialTotal);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);

  // Sync state when URL query changes (e.g., searching from navbar)
  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "all");
    setSort(searchParams.get("sort") || "newest");
    setPage(Number(searchParams.get("page") || 1) || 1);
  }, [searchParams]);

  const fetchProducts = useCallback(
    async (opts: { search: string; category: string; sort: string; page: number }) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (opts.search.trim()) params.set("search", opts.search.trim());
        if (opts.category && opts.category !== "all") params.set("category", opts.category);
        if (opts.sort) params.set("sort", opts.sort);
        params.set("page", String(opts.page));
        params.set("limit", "12");

        const res = await fetch(`/api/products?${params.toString()}`);
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();
        setProducts(data.products || []);
        setTotal(data.pagination?.total ?? 0);
        setTotalPages(data.pagination?.totalPages ?? 1);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchProducts({ search, category, sort, page });
  }, [search, category, sort, page, fetchProducts]);

  function updateUrl(next: { search?: string; category?: string; sort?: string; page?: number }) {
    const params = new URLSearchParams();
    const s = next.search !== undefined ? next.search : search;
    const c = next.category !== undefined ? next.category : category;
    const so = next.sort !== undefined ? next.sort : sort;
    const p = next.page !== undefined ? next.page : 1;

    if (s.trim()) params.set("search", s.trim());
    if (c && c !== "all") params.set("category", c);
    if (so && so !== "newest") params.set("sort", so);
    if (p > 1) params.set("page", String(p));

    const qs = params.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateUrl({ search, page: 1 });
  }

  function resetFilters() {
    setSearch("");
    setCategory("all");
    setSort("newest");
    setPage(1);
    router.replace("/shop", { scroll: false });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
            ABASAKESE FOOD STORE
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Shop Quality Groceries
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Showing {products.length} of {total} product{total === 1 ? "" : "s"} in Ghana Cedis
            (GH₵)
          </p>
        </div>

        {/* Search + Sort Controls */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products..."
              className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-9 pr-3 text-sm text-stone-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
            />
          </form>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-stone-500" />
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                updateUrl({ sort: e.target.value, page: 1 });
              }}
              className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-medium text-stone-800 focus:border-emerald-600 focus:outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="popular">Sort: Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Filter Pills (horizontally scrollable on mobile) */}
      <div className="-mx-4 mt-5 flex flex-nowrap items-center gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-6 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        <button
          type="button"
          onClick={() => {
            setCategory("all");
            updateUrl({ category: "all", page: 1 });
          }}
          className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-all ${
            category === "all"
              ? "bg-green-800 text-white shadow-xs"
              : "border border-gray-200 bg-white text-gray-700 hover:border-green-300 hover:text-green-800"
          }`}
        >
          All Categories
        </button>

        {initialCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setCategory(cat.slug);
              updateUrl({ category: cat.slug, page: 1 });
            }}
            className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-all ${
              category === cat.slug
                ? "bg-green-800 text-white shadow-xs"
                : "border border-gray-200 bg-white text-gray-700 hover:border-green-300 hover:text-green-800"
            }`}
          >
            {cat.name}
          </button>
        ))}

        {(search || category !== "all" || sort !== "newest") && (
          <button
            type="button"
            onClick={resetFilters}
            className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-100"
          >
            <X className="h-3.5 w-3.5" />
            Clear Filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-96 animate-pulse rounded-2xl border border-stone-200 bg-white p-4"
            >
              <div className="aspect-square rounded-xl bg-stone-200" />
              <div className="mt-4 h-4 w-3/4 rounded bg-stone-200" />
              <div className="mt-2 h-3 w-full rounded bg-stone-100" />
              <div className="mt-6 h-9 rounded-xl bg-stone-200" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-stone-200 bg-white px-6 py-16 text-center">
          <h3 className="font-display text-lg font-bold text-stone-900">
            No matching products found
          </h3>
          <p className="mt-1.5 text-sm text-stone-500">
            Try adjusting your search keywords or selecting another category.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 cursor-pointer rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
          >
            View All Products
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => {
              const next = Math.max(1, page - 1);
              setPage(next);
              updateUrl({ page: next });
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>

          <span className="px-3 text-sm font-semibold text-stone-700">
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => {
              const next = Math.min(totalPages, page + 1);
              setPage(next);
              updateUrl({ page: next });
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
