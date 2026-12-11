import { prisma } from "./prisma";
import { resolveBusinessWhatsAppNumber } from "./whatsapp";
import type { StoreCategory, StoreProduct, StoreSettingsDTO } from "@/types/store";

export const DEFAULT_STORE_SETTINGS: StoreSettingsDTO = {
  id: 1,
  storeName: "ABASAKESE FOOD STORE",
  tagline: "Quality Food Products, Delivered to Your Doorstep.",
  whatsappNumber: resolveBusinessWhatsAppNumber(""),
  phoneNumber: "+233 (Configure in Admin Settings)",
  email: "orders@abasakesefoodstore.com",
  address: "Accra, Ghana",
  deliveryInfo:
    "Same-day delivery available for orders placed before 4:00 PM. Store pickup is completely free.",
  deliveryFee: 25,
  freeDeliveryThreshold: null,
  openingHours: "Mon - Sat: 7:30 AM - 7:30 PM | Sun: 1:00 PM - 6:00 PM",
};

export async function getStoreSettings(): Promise<StoreSettingsDTO> {
  try {
    const settings = await prisma.storeSettings.findUnique({ where: { id: 1 } });
    if (!settings) return DEFAULT_STORE_SETTINGS;
    return {
      id: settings.id,
      storeName: settings.storeName,
      tagline: settings.tagline,
      whatsappNumber: resolveBusinessWhatsAppNumber(settings.whatsappNumber),
      phoneNumber: settings.phoneNumber,
      email: settings.email,
      address: settings.address,
      deliveryInfo: settings.deliveryInfo,
      deliveryFee: Number(settings.deliveryFee),
      freeDeliveryThreshold: settings.freeDeliveryThreshold
        ? Number(settings.freeDeliveryThreshold)
        : null,
      openingHours: settings.openingHours,
    };
  } catch (error) {
    console.error("getStoreSettings fallback (DB unreachable):", error);
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function getCategories(): Promise<StoreCategory[]> {
  try {
    const categories = await prisma.category.findMany({
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      include: {
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
    });
    return categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      imageUrl: c.imageUrl,
      displayOrder: c.displayOrder,
      productCount: c._count.products,
    }));
  } catch (error) {
    console.error("getCategories error:", error);
    return [];
  }
}

function mapProduct(p: {
  id: number;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: { toString(): string };
  compareAtPrice: { toString(): string } | null;
  unit: string;
  imageUrl: string;
  stock: number;
  lowStockThreshold: number;
  isFeatured: boolean;
  isBestSeller: boolean;
  isSpecialOffer: boolean;
  isActive: boolean;
  categoryId: number;
  category: { id: number; name: string; slug: string };
}): StoreProduct {
  return {
    ...p,
    price: Number(p.price),
    compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
  };
}

export async function getHomePageData() {
  try {
    const [settings, categories, featured, bestSellers, specialOffers] =
      await Promise.all([
        getStoreSettings(),
        getCategories(),
        prisma.product.findMany({
          where: { isActive: true, isFeatured: true },
          include: { category: { select: { id: true, name: true, slug: true } } },
          orderBy: { createdAt: "desc" },
          take: 8,
        }),
        prisma.product.findMany({
          where: { isActive: true, isBestSeller: true },
          include: { category: { select: { id: true, name: true, slug: true } } },
          orderBy: { createdAt: "desc" },
          take: 8,
        }),
        prisma.product.findMany({
          where: { isActive: true, isSpecialOffer: true },
          include: { category: { select: { id: true, name: true, slug: true } } },
          orderBy: { createdAt: "desc" },
          take: 4,
        }),
      ]);

    return {
      settings,
      categories,
      featured: featured.map(mapProduct),
      bestSellers: bestSellers.map(mapProduct),
      specialOffers: specialOffers.map(mapProduct),
      dbConnected: true,
    };
  } catch (error) {
    console.error("getHomePageData error:", error);
    return {
      settings: DEFAULT_STORE_SETTINGS,
      categories: [],
      featured: [],
      bestSellers: [],
      specialOffers: [],
      dbConnected: false,
    };
  }
}

export async function getProductBySlug(slug: string): Promise<{
  product: StoreProduct | null;
  related: StoreProduct[];
}> {
  try {
    const product = await prisma.product.findFirst({
      where: { slug, isActive: true },
      include: { category: { select: { id: true, name: true, slug: true } } },
    });
    if (!product) return { product: null, related: [] };

    const related = await prisma.product.findMany({
      where: {
        isActive: true,
        categoryId: product.categoryId,
        id: { not: product.id },
      },
      include: { category: { select: { id: true, name: true, slug: true } } },
      take: 4,
      orderBy: { isBestSeller: "desc" },
    });

    return {
      product: mapProduct(product),
      related: related.map(mapProduct),
    };
  } catch (error) {
    console.error("getProductBySlug error:", error);
    return { product: null, related: [] };
  }
}
