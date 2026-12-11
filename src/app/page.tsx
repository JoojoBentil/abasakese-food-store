import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Truck,
} from "lucide-react";
import { StorefrontShell } from "@/components/StorefrontShell";
import { ProductCard } from "@/components/ProductCard";
import { getHomePageData } from "@/lib/store-data";
import { buildWaMeUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

const TESTIMONIALS = [
  {
    name: "Akosua Mensah",
    location: "East Legon, Accra",
    rating: 5,
    quote:
      "Ordering my monthly rice, Frytol oil, and canned tomatoes via WhatsApp took less than two minutes. Everything arrived neatly packed the same afternoon!",
  },
  {
    name: "Kwame Boateng",
    location: "Spintex, Accra",
    rating: 5,
    quote:
      "Honest GH₵ prices and genuine products. Their Zomi palm oil and homemade shito taste just like home. Easily my go-to online grocery store.",
  },
  {
    name: "Abena Osei-Tutu",
    location: "Madina, Accra",
    rating: 5,
    quote:
      "I love that I don't need to create an account or enter card details. I just pick what my family needs, send the order on WhatsApp, and pick up or get doorstep delivery.",
  },
];

export default async function HomePage() {
  const { settings, categories, featured, bestSellers, specialOffers, dbConnected } =
    await getHomePageData();

  const whatsappContactUrl = buildWaMeUrl(
    settings.whatsappNumber,
    `Hello ${settings.storeName}! I would like to inquire about your food products.`
  );

  return (
    <StorefrontShell>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-green-950 via-green-900 to-green-950">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-orange-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-green-500/15 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300 backdrop-blur-xs sm:px-3.5 sm:py-1.5 sm:text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              Export Quality TIPA, Shine &amp; Rain Food Range
            </span>

            <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:mt-5 sm:text-5xl lg:text-6xl">
              Quality Food Products, Delivered to Your Doorstep.
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-green-100/90 sm:mt-5 sm:text-lg">
              Welcome to <strong>{settings.storeName}</strong> — shop authentic TIPA, Shine,
              and Rain cooking oils, perfumed jasmine rice, tomato mix, mackerel, sardines,
              baked beans, milk, and pasta in Ghana Cedis (GH₵).
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <Link
                href="/shop"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-orange-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-black/20 transition-all hover:bg-orange-500 active:scale-[0.98] sm:w-auto"
              >
                Shop Now
                <ArrowRight className="h-4 w-4" />
              </Link>

              {whatsappContactUrl ? (
                <a
                  href={whatsappContactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition-all hover:bg-white/20 sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4 text-[#25D366]" />
                  Order via WhatsApp
                </a>
              ) : (
                <Link
                  href="/#categories"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition-all hover:bg-white/20 sm:w-auto"
                >
                  Browse Categories
                </Link>
              )}
            </div>

            {/* Trust Strip */}
            <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/15 pt-6 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 text-green-100">
                <Truck className="h-5 w-5 shrink-0 text-orange-400" />
                <span className="text-xs font-medium sm:text-sm">Fast Doorstep Delivery</span>
              </div>
              <div className="flex items-center gap-2.5 text-green-100">
                <MessageCircle className="h-5 w-5 shrink-0 text-green-400" />
                <span className="text-xs font-medium sm:text-sm">Direct WhatsApp Orders</span>
              </div>
              <div className="col-span-2 flex items-center gap-2.5 text-green-100 sm:col-span-1">
                <ShieldCheck className="h-5 w-5 shrink-0 text-orange-400" />
                <span className="text-xs font-medium sm:text-sm">100% Export Quality</span>
              </div>
            </div>
          </div>

          {/* Real Product Range Showcase Image */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl border-4 border-white/15 bg-white/5 shadow-2xl">
              <img
                src="/images/TIPA Product Range Kitchen Display (1) hero.png"
                alt="TIPA Export Quality Food Products Range at ABASAKESE FOOD STORE"
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Database Setup Notice (only shown if DB is not yet connected) */}
      {!dbConnected && (
        <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <strong>Database not connected yet:</strong> Update <code>DATABASE_URL</code> in{" "}
            <code>.env</code> and run <code>npm run db:push</code> followed by{" "}
            <code>npm run db:seed</code> to load products, categories, and store settings.
          </div>
        </div>
      )}

      {/* Product Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Shop by Aisle
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-gray-900 sm:text-3xl">
              Product Categories
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-green-800 hover:text-orange-600"
          >
            View All Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-green-300 hover:shadow-md"
            >
              <div className="product-image-frame aspect-square overflow-hidden rounded-xl bg-white p-2">
                <img
                  src={cat.imageUrl || "/images/Spagetetii.png"}
                  alt={cat.name}
                  className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="mt-3 text-center">
                <h3 className="font-display text-sm font-bold text-gray-900 group-hover:text-green-800 sm:text-base">
                  {cat.name}
                </h3>
                <p className="mt-0.5 text-xs text-gray-500">
                  {cat.productCount ?? 0} item{cat.productCount === 1 ? "" : "s"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-green-700">
                Handpicked Pantry Staples
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-gray-900 sm:text-3xl">
                Featured Products
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-green-800 hover:text-orange-600"
            >
              Explore Full Store
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Special Offers Section */}
      {specialOffers.length > 0 && (
        <section
          id="special-offers"
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
        >
          <div className="rounded-3xl bg-gradient-to-br from-green-900 via-green-800 to-green-950 p-6 shadow-xl sm:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <Tag className="h-3.5 w-3.5" />
                  Weekly Savings
                </span>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
                  Special Offers &amp; Family Bundles
                </h2>
                <p className="mt-1 max-w-xl text-sm text-green-100/85">
                  Save more in Ghana Cedis on everyday household essentials while stocks last.
                </p>
              </div>
              <Link
                href="/shop?sort=price_asc"
                className="inline-flex items-center gap-1.5 rounded-full bg-orange-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-orange-500"
              >
                Shop All Deals
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {specialOffers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Best-Selling Products */}
      {bestSellers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                Customer Favourites
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-gray-900 sm:text-3xl">
                Best-Selling Products
              </h2>
            </div>
            <Link
              href="/shop?sort=popular"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-green-800 hover:text-orange-600"
            >
              See All Best Sellers
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Why Shop With Us */}
      <section className="border-y border-gray-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-green-700">
              The Abasakese Promise
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-gray-900 sm:text-3xl">
              Why Shop With {settings.storeName}?
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: BadgeCheck,
                title: "Verified Quality Products",
                desc: "Every bottle of oil, bag of rice, and pantry tin is sourced from trusted suppliers and checked for freshness.",
              },
              {
                icon: MessageCircle,
                title: "Instant WhatsApp Ordering",
                desc: "No complicated sign-ups. Build your basket and send your complete order directly to our WhatsApp desk in one click.",
              },
              {
                icon: Truck,
                title: "Delivery or Free Pickup",
                desc: settings.deliveryInfo,
              },
              {
                icon: Clock,
                title: "Transparent GH₵ Pricing",
                desc: "Clear everyday prices in Ghana Cedis with honest stock availability and weekly family bundle offers.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-gray-200 bg-gray-50 p-6 transition-all hover:border-green-200 hover:shadow-sm"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-800">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-gray-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
            Loved by Families
          </span>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-gray-900 sm:text-3xl">
            What Our Customers Say
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="flex flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
            >
              <div className="flex items-center gap-1 text-amber-500">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-stone-700">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="mt-5 border-t border-stone-100 pt-4">
                <p className="font-display text-sm font-bold text-stone-900">{t.name}</p>
                <p className="text-xs text-stone-500">{t.location}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WhatsApp Contact CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-gradient-to-r from-orange-600 to-orange-500 px-6 py-10 text-white shadow-lg sm:flex-row sm:px-10">
          <div className="text-center sm:text-left">
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
              Need help with a bulk or family food order?
            </h2>
            <p className="mt-1.5 text-sm text-orange-50 sm:text-base">
              Chat directly with our friendly team on WhatsApp for quick stock checks, bulk
              pricing, or delivery updates.
            </p>
          </div>
          {whatsappContactUrl ? (
            <a
              href={whatsappContactUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-light-surface inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-extrabold text-green-900 shadow-md transition-transform hover:scale-105"
            >
              <MessageCircle className="h-5 w-5 text-[#25D366]" />
              Chat on WhatsApp
            </a>
          ) : (
            <Link
              href="/shop"
              className="btn-light-surface inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-extrabold text-green-900 shadow-md transition-transform hover:scale-105"
            >
              Browse Shop
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </section>
    </StorefrontShell>
  );
}
