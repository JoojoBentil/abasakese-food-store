import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  ChevronRight,
  Package,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { StorefrontShell } from "@/components/StorefrontShell";
import { ProductCard } from "@/components/ProductCard";
import { ProductDetailActions } from "@/components/ProductDetailActions";
import { getProductBySlug } from "@/lib/store-data";
import { formatCedis } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { product, related } = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const isOutOfStock = product.stock <= 0;
  const isLowStock = !isOutOfStock && product.stock <= product.lowStockThreshold;
  const hasDiscount =
    product.compareAtPrice !== null && product.compareAtPrice > product.price;

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-medium text-stone-500">
          <Link href="/" className="hover:text-emerald-800">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/shop" className="hover:text-emerald-800">
            Shop
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            href={`/shop?category=${product.category.slug}`}
            className="hover:text-emerald-800"
          >
            {product.category.name}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-stone-800">{product.name}</span>
        </nav>

        {/* Main Product Section */}
        <div className="grid gap-6 rounded-3xl border border-gray-200 bg-white p-4 shadow-xs sm:gap-10 sm:p-6 md:grid-cols-2 lg:p-10">
          {/* Large Image */}
          <div className="product-image-frame relative aspect-square max-h-80 w-full overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 sm:max-h-none sm:p-6">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-contain"
            />
            {hasDiscount && (
              <span className="absolute left-4 top-4 rounded-full bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm">
                Save {formatCedis(product.compareAtPrice! - product.price)}
              </span>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/shop?category=${product.category.slug}`}
                className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
              >
                {product.category.name}
              </Link>
              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600">
                {product.unit}
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl font-extrabold text-gray-900 sm:text-3xl">
              {product.name}
            </h1>

            {/* Price */}
            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-display text-3xl font-extrabold text-green-800">
                {formatCedis(product.price)}
              </span>
              {hasDiscount && (
                <span className="text-base font-medium text-stone-400 line-through">
                  {formatCedis(product.compareAtPrice!)}
                </span>
              )}
            </div>

            {/* Availability */}
            <div className="mt-4 flex items-center gap-2 text-sm font-semibold">
              {isOutOfStock ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-red-700">
                  Out of Stock
                </span>
              ) : isLowStock ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-amber-800">
                  <Package className="h-4 w-4" />
                  Low Stock — Only {product.stock} remaining
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  In Stock ({product.stock} available)
                </span>
              )}
            </div>

            {/* Description */}
            <div className="mt-5 border-t border-stone-100 pt-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Product Description
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-700">
                {product.description}
              </p>
            </div>

            {/* Quantity + Cart Buttons */}
            <ProductDetailActions product={product} />

            {/* Delivery Highlights */}
            <div className="mt-8 grid gap-3 rounded-2xl bg-[#fafaf7] p-4 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                <div>
                  <p className="text-xs font-bold text-stone-900">
                    Home Delivery or Pickup
                  </p>
                  <p className="text-xs text-stone-500">
                    Choose fast delivery or free in-store pickup at checkout.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <p className="text-xs font-bold text-stone-900">
                    Quality Guaranteed
                  </p>
                  <p className="text-xs text-stone-500">
                    Freshly stocked authentic Ghanaian &amp; imported groceries.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="font-display text-2xl font-extrabold text-emerald-950">
              Related Products
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </StorefrontShell>
  );
}
