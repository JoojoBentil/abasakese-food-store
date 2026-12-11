import { formatCedisPlain, toWaMeDigits } from "./format";

export interface WhatsAppOrderItem {
  productName: string;
  quantity: number;
  subtotal: number;
}

export interface WhatsAppOrderPayload {
  storeName?: string;
  orderNumber: string;
  items: WhatsAppOrderItem[];
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  city?: string;
  deliveryNotes?: string | null;
  fulfilmentLabel: "Delivery" | "Pickup";
  totalAmount: number;
}

/**
 * Generates the exact WhatsApp order message format required for ABASAKESE FOOD STORE.
 */
export function buildWhatsAppOrderMessage(payload: WhatsAppOrderPayload): string {
  const storeName = payload.storeName?.trim() || "ABASAKESE FOOD STORE";
  const productLines = payload.items
    .map(
      (item) =>
        `${item.productName} x ${item.quantity} = GH₵${formatCedisPlain(item.subtotal)}`
    )
    .join("\n");

  const fullAddress =
    payload.fulfilmentLabel === "Pickup"
      ? "Store Pickup"
      : [payload.deliveryAddress, payload.city].filter(Boolean).join(", ");

  const notesLine = payload.deliveryNotes?.trim()
    ? `\nDelivery Notes: ${payload.deliveryNotes.trim()}`
    : "";

  return [
    `Hello ${storeName}!`,
    ``,
    `I would like to place an order.`,
    ``,
    `ORDER DETAILS:`,
    `Order Number: ${payload.orderNumber}`,
    ``,
    `PRODUCTS:`,
    productLines,
    ``,
    `CUSTOMER DETAILS:`,
    `Name: ${payload.customerName}`,
    `Phone: ${payload.customerPhone}`,
    `Delivery Address: ${fullAddress}${notesLine}`,
    `Fulfilment: ${payload.fulfilmentLabel}`,
    ``,
    `TOTAL: GH₵${formatCedisPlain(payload.totalAmount)}`,
    ``,
    `Please confirm my order. Thank you!`,
  ].join("\n");
}

/**
 * Resolves the configured WhatsApp business number in wa.me digits format (no + sign).
 * Priority: StoreSettings (database) -> STORE_WHATSAPP_NUMBER env var -> empty string.
 * Never hardcodes an invented number.
 */
export function resolveBusinessWhatsAppNumber(dbWhatsappNumber?: string | null): string {
  const fromDb = toWaMeDigits(dbWhatsappNumber || "");
  if (fromDb.length >= 10) return fromDb;

  const fromEnv = toWaMeDigits(process.env.STORE_WHATSAPP_NUMBER || "");
  if (fromEnv.length >= 10) return fromEnv;

  return "";
}

/**
 * Builds an official wa.me URL with a URL-encoded message.
 * Returns null if no valid international phone number is provided.
 */
export function buildWaMeUrl(phoneNumber: string, message: string): string | null {
  const digits = toWaMeDigits(phoneNumber);
  if (digits.length < 10) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
