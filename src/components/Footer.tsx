import Link from "next/link";
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { buildWaMeUrl } from "@/lib/whatsapp";
import type { StoreSettingsDTO } from "@/types/store";

export function Footer({ settings }: { settings: StoreSettingsDTO }) {
  const whatsappUrl = buildWaMeUrl(
    settings.whatsappNumber,
    `Hello ${settings.storeName}! I would like to inquire about your products.`
  );

  return (
    <footer className="mt-20 bg-gray-900 text-gray-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-white shadow-sm ring-2 ring-orange-400/50">
                <img
                  src="/images/logo.jpeg"
                  alt={`${settings.storeName} Logo`}
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-display text-base font-extrabold text-white">
                  {settings.storeName}
                </h3>
                <p className="text-[11px] font-medium text-amber-300">
                  Abasakesse Company Limited
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-gray-400">
              Your trusted Ghanaian food store for quality TIPA, Shine, and Rain cooking
              oils, perfumed jasmine rice, tomato mix, canned goods, evaporated milk, and
              everyday pantry staples.
            </p>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-700"
              >
                <MessageCircle className="h-4 w-4" />
                Chat with us on WhatsApp
              </a>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-gray-400 transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="text-gray-400 transition-colors hover:text-white">
                  Shop All Products
                </Link>
              </li>
              <li>
                <Link href="/cart" className="text-gray-400 transition-colors hover:text-white">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout"
                  className="text-gray-400 transition-colors hover:text-white"
                >
                  WhatsApp Checkout
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-gray-400 transition-colors hover:text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-green-400" />
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Popular Categories
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/shop?category=cooking-oils"
                  className="text-gray-400 transition-colors hover:text-white"
                >
                  Cooking Oils
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=rice-and-grains"
                  className="text-gray-400 transition-colors hover:text-white"
                >
                  Rice and Grains
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=tomato-mix-and-paste"
                  className="text-gray-400 transition-colors hover:text-white"
                >
                  Tomato Mix &amp; Paste
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=canned-foods"
                  className="text-gray-400 transition-colors hover:text-white"
                >
                  Canned Foods
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=beverages"
                  className="text-gray-400 transition-colors hover:text-white"
                >
                  Beverages
                </Link>
              </li>
            </ul>
          </div>

          {/* Store Contact */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Store Information
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-gray-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                <span>{settings.phoneNumber}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                <span>{settings.email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                <span>{settings.openingHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gray-800 pt-6 text-xs text-gray-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.storeName}. All rights reserved.
          </p>
          <p>Prices shown in Ghana Cedis (GH₵) • Fast WhatsApp Ordering</p>
        </div>
      </div>
    </footer>
  );
}
