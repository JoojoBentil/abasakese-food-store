export interface StoreCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  displayOrder: number;
  productCount?: number;
}

export interface StoreProduct {
  id: number;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  unit: string;
  imageUrl: string;
  stock: number;
  lowStockThreshold: number;
  isFeatured: boolean;
  isBestSeller: boolean;
  isSpecialOffer: boolean;
  isActive: boolean;
  categoryId: number;
  category: {
    id: number;
    name: string;
    slug: string;
  };
}

export interface StoreSettingsDTO {
  id: number;
  storeName: string;
  tagline: string;
  whatsappNumber: string;
  phoneNumber: string;
  email: string;
  address: string;
  deliveryInfo: string;
  deliveryFee: number;
  freeDeliveryThreshold: number | null;
  openingHours: string;
}

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  price: number;
  unit: string;
  imageUrl: string;
  stock: number;
  quantity: number;
}
