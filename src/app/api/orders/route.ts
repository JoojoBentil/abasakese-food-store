import { NextResponse } from "next/server";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { checkoutOrderSchema, sanitizeText } from "@/lib/validation";
import { generateOrderNumber, normalizeGhanaPhone } from "@/lib/format";
import {
  buildWaMeUrl,
  buildWhatsAppOrderMessage,
  resolveBusinessWhatsAppNumber,
} from "@/lib/whatsapp";

export async function GET(request: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status")?.trim() || "";
    const search = searchParams.get("search")?.trim() || "";

    const where: Record<string, unknown> = {};
    if (status && status !== "ALL") {
      where.status = status as OrderStatus;
    }
    if (search) {
      where.OR = [
        { orderNumber: { contains: search } },
        { customerName: { contains: search } },
        { customerPhone: { contains: search } },
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
      },
      take: 100,
    });

    const serialized = orders.map((order) => ({
      ...order,
      subtotal: Number(order.subtotal),
      deliveryFee: Number(order.deliveryFee),
      totalAmount: Number(order.totalAmount),
      items: order.items.map((item) => ({
        ...item,
        unitPrice: Number(item.unitPrice),
        subtotal: Number(item.subtotal),
      })),
    }));

    return NextResponse.json({ orders: serialized });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json({ error: "Failed to load orders" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = checkoutOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Please check your order details",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const customerName = sanitizeText(data.customerName);
    const customerPhone = normalizeGhanaPhone(data.customerPhone);
    const deliveryAddress =
      data.fulfilmentMethod === "STORE_PICKUP"
        ? "Store Pickup"
        : sanitizeText(data.deliveryAddress);
    const city =
      data.fulfilmentMethod === "STORE_PICKUP" ? "Store Pickup" : sanitizeText(data.city);
    const deliveryNotes = data.deliveryNotes ? sanitizeText(data.deliveryNotes) : null;

    // Deduplicate product quantities
    const qtyByProductId = new Map<number, number>();
    for (const item of data.items) {
      qtyByProductId.set(item.productId, (qtyByProductId.get(item.productId) || 0) + item.quantity);
    }
    const productIds = Array.from(qtyByProductId.keys());

    // Execute order creation and stock decrement inside a database transaction
    const result = await prisma.$transaction(async (tx) => {
      const dbProducts = await tx.product.findMany({
        where: { id: { in: productIds }, isActive: true },
      });

      if (dbProducts.length !== productIds.length) {
        throw new Error("One or more products in your cart are no longer available.");
      }

      const settings = await tx.storeSettings.findUnique({ where: { id: 1 } });

      let subtotal = 0;
      const orderItemsToCreate: Array<{
        productId: number;
        productName: string;
        unitPrice: number;
        quantity: number;
        subtotal: number;
      }> = [];

      for (const product of dbProducts) {
        const quantity = qtyByProductId.get(product.id) || 0;
        if (quantity <= 0) continue;

        if (product.stock < quantity) {
          throw new Error(
            `Only ${product.stock} unit(s) of "${product.name}" remaining in stock.`
          );
        }

        const unitPrice = Number(product.price);
        const lineSubtotal = Number((unitPrice * quantity).toFixed(2));
        subtotal = Number((subtotal + lineSubtotal).toFixed(2));

        orderItemsToCreate.push({
          productId: product.id,
          productName: product.name,
          unitPrice,
          quantity,
          subtotal: lineSubtotal,
        });
      }

      if (orderItemsToCreate.length === 0) {
        throw new Error("Your cart is empty.");
      }

      // Calculate delivery fee
      let deliveryFee = 0;
      if (data.fulfilmentMethod === "HOME_DELIVERY") {
        const baseFee = settings ? Number(settings.deliveryFee) : 25;
        const freeThreshold = settings?.freeDeliveryThreshold
          ? Number(settings.freeDeliveryThreshold)
          : null;
        deliveryFee =
          freeThreshold !== null && subtotal >= freeThreshold ? 0 : baseFee;
      }

      const totalAmount = Number((subtotal + deliveryFee).toFixed(2));

      // Generate unique order number
      let orderNumber = generateOrderNumber();
      while (await tx.order.findUnique({ where: { orderNumber } })) {
        orderNumber = generateOrderNumber();
      }

      const fulfilmentLabel: "Delivery" | "Pickup" =
        data.fulfilmentMethod === "HOME_DELIVERY" ? "Delivery" : "Pickup";

      const whatsappMessage = buildWhatsAppOrderMessage({
        storeName: settings?.storeName || "ABASAKESE FOOD STORE",
        orderNumber,
        items: orderItemsToCreate.map((i) => ({
          productName: i.productName,
          quantity: i.quantity,
          subtotal: i.subtotal,
        })),
        customerName,
        customerPhone,
        deliveryAddress,
        city,
        deliveryNotes,
        fulfilmentLabel,
        totalAmount,
      });

      // Always save order with PENDING status (never marked paid just by opening WhatsApp)
      const createdOrder = await tx.order.create({
        data: {
          orderNumber,
          customerName,
          customerPhone,
          deliveryAddress,
          city,
          deliveryNotes,
          fulfilmentMethod: data.fulfilmentMethod,
          subtotal,
          deliveryFee,
          totalAmount,
          status: "PENDING",
          whatsappMessage,
          items: {
            create: orderItemsToCreate,
          },
        },
        include: { items: true },
      });

      // Decrement product stock atomically
      for (const item of orderItemsToCreate) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      const businessWhatsapp = resolveBusinessWhatsAppNumber(settings?.whatsappNumber);
      const whatsappUrl = buildWaMeUrl(businessWhatsapp, whatsappMessage);

      return {
        order: createdOrder,
        whatsappMessage,
        whatsappUrl,
        whatsappConfigured: Boolean(whatsappUrl),
      };
    });

    return NextResponse.json(
      {
        order: {
          ...result.order,
          subtotal: Number(result.order.subtotal),
          deliveryFee: Number(result.order.deliveryFee),
          totalAmount: Number(result.order.totalAmount),
          items: result.order.items.map((item) => ({
            ...item,
            unitPrice: Number(item.unitPrice),
            subtotal: Number(item.subtotal),
          })),
        },
        whatsappMessage: result.whatsappMessage,
        whatsappUrl: result.whatsappUrl,
        whatsappConfigured: result.whatsappConfigured,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Unable to place order right now. Please try again.";
    const status = message.includes("stock") || message.includes("available") ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
