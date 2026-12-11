import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { sanitizeText, storeSettingsSchema } from "@/lib/validation";
import { toWaMeDigits } from "@/lib/format";
import { resolveBusinessWhatsAppNumber } from "@/lib/whatsapp";

export async function GET() {
  try {
    const settings = await prisma.storeSettings.findUnique({ where: { id: 1 } });
    const effectiveWhatsapp = resolveBusinessWhatsAppNumber(settings?.whatsappNumber);

    if (!settings) {
      return NextResponse.json({
        settings: {
          id: 1,
          storeName: "ABASAKESE FOOD STORE",
          tagline: "Quality Food Products, Delivered to Your Doorstep.",
          whatsappNumber: effectiveWhatsapp,
          phoneNumber: "+233 (Configure in Admin Settings)",
          email: "orders@abasakesefoodstore.com",
          address: "Accra, Ghana",
          deliveryInfo: "Fast doorstep delivery and free store pickup.",
          deliveryFee: 25,
          freeDeliveryThreshold: null,
          openingHours: "Mon - Sat: 7:30 AM - 7:30 PM | Sun: 1:00 PM - 6:00 PM",
        },
      });
    }

    return NextResponse.json({
      settings: {
        ...settings,
        whatsappNumber: effectiveWhatsapp,
        deliveryFee: Number(settings.deliveryFee),
        freeDeliveryThreshold: settings.freeDeliveryThreshold
          ? Number(settings.freeDeliveryThreshold)
          : null,
      },
    });
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json({ error: "Failed to load store settings" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = storeSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings values" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const cleanedWhatsapp = d.whatsappNumber ? toWaMeDigits(d.whatsappNumber) : "";

    const updated = await prisma.storeSettings.upsert({
      where: { id: 1 },
      update: {
        storeName: sanitizeText(d.storeName),
        tagline: sanitizeText(d.tagline),
        whatsappNumber: cleanedWhatsapp,
        phoneNumber: sanitizeText(d.phoneNumber),
        email: sanitizeText(d.email),
        address: sanitizeText(d.address),
        deliveryInfo: sanitizeText(d.deliveryInfo),
        deliveryFee: d.deliveryFee,
        freeDeliveryThreshold: d.freeDeliveryThreshold,
        openingHours: sanitizeText(d.openingHours),
      },
      create: {
        id: 1,
        storeName: sanitizeText(d.storeName),
        tagline: sanitizeText(d.tagline),
        whatsappNumber: cleanedWhatsapp,
        phoneNumber: sanitizeText(d.phoneNumber),
        email: sanitizeText(d.email),
        address: sanitizeText(d.address),
        deliveryInfo: sanitizeText(d.deliveryInfo),
        deliveryFee: d.deliveryFee,
        freeDeliveryThreshold: d.freeDeliveryThreshold,
        openingHours: sanitizeText(d.openingHours),
      },
    });

    return NextResponse.json({
      settings: {
        ...updated,
        deliveryFee: Number(updated.deliveryFee),
        freeDeliveryThreshold: updated.freeDeliveryThreshold
          ? Number(updated.freeDeliveryThreshold)
          : null,
      },
    });
  } catch (error) {
    console.error("PUT /api/settings error:", error);
    return NextResponse.json({ error: "Failed to save store settings" }, { status: 500 });
  }
}
