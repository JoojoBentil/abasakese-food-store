import { z } from "zod";

/**
 * Strips control characters and trims strings safely.
 */
export function sanitizeText(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(120),
  slug: z.string().trim().max(140).optional(),
  description: z.string().trim().max(1000).optional().nullable(),
  imageUrl: z.string().trim().max(500).optional().nullable(),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(180),
  slug: z.string().trim().max(200).optional(),
  shortDescription: z.string().trim().min(5, "Short description is required").max(320),
  description: z.string().trim().min(10, "Full description is required").max(5000),
  price: z.coerce.number().positive("Price must be greater than 0").max(999999.99),
  compareAtPrice: z
    .union([z.coerce.number().positive().max(999999.99), z.literal(""), z.null()])
    .optional()
    .transform((val) => (val === "" || val === undefined ? null : val)),
  unit: z.string().trim().min(1, "Unit is required").max(60).default("1 pack"),
  imageUrl: z
    .string()
    .trim()
    .min(1, "Product image is required")
    .max(500)
    .refine(
      (val) => val.startsWith("/") || val.startsWith("https://") || val.startsWith("http://"),
      "Image URL must be a valid relative path or http(s) URL"
    ),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative").max(100000),
  lowStockThreshold: z.coerce.number().int().min(0).max(1000).default(5),
  categoryId: z.coerce.number().int().positive("Please select a category"),
  isFeatured: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isSpecialOffer: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const checkoutOrderSchema = z
  .object({
    customerName: z.string().trim().min(2, "Please enter your full name").max(160),
    customerPhone: z
      .string()
      .trim()
      .refine((val) => {
        const digits = val.replace(/\D/g, "");
        return (
          (digits.startsWith("233") && digits.length === 12) ||
          (digits.startsWith("0") && digits.length === 10) ||
          digits.length === 9
        );
      }, "Please enter a valid Ghana phone number (e.g. +233 24 123 4567)"),
    fulfilmentMethod: z.enum(["HOME_DELIVERY", "STORE_PICKUP"]),
    deliveryAddress: z.string().trim().max(400).optional().default(""),
    city: z.string().trim().max(120).optional().default(""),
    deliveryNotes: z.string().trim().max(1000).optional().default(""),
    items: z
      .array(
        z.object({
          productId: z.coerce.number().int().positive(),
          quantity: z.coerce.number().int().min(1).max(100),
        })
      )
      .min(1, "Your cart is empty"),
  })
  .superRefine((data, ctx) => {
    if (data.fulfilmentMethod === "HOME_DELIVERY") {
      if (!data.deliveryAddress || data.deliveryAddress.trim().length < 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["deliveryAddress"],
          message: "Delivery address is required for Home Delivery",
        });
      }
      if (!data.city || data.city.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["city"],
          message: "City or town is required for Home Delivery",
        });
      }
    }
  });

export const orderStatusUpdateSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "READY_FOR_PICKUP",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
  ]),
});

export const storeSettingsSchema = z.object({
  storeName: z.string().trim().min(2).max(160),
  tagline: z.string().trim().min(2).max(255),
  whatsappNumber: z
    .string()
    .trim()
    .max(32)
    .refine((val) => {
      if (!val) return true;
      const digits = val.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 15;
    }, "Enter a valid international WhatsApp number (e.g. 233240000000) or leave blank"),
  phoneNumber: z.string().trim().min(3).max(40),
  email: z.string().trim().email("Enter a valid email address").max(191),
  address: z.string().trim().min(3).max(300),
  deliveryInfo: z.string().trim().min(5).max(2000),
  deliveryFee: z.coerce.number().min(0).max(9999.99),
  freeDeliveryThreshold: z
    .union([z.coerce.number().min(0).max(99999.99), z.literal(""), z.null()])
    .optional()
    .transform((val) => (val === "" || val === undefined ? null : val)),
  openingHours: z.string().trim().min(3).max(255),
});
