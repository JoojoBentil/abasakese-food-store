import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { resolveBusinessWhatsAppNumber } from "@/lib/whatsapp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Deployment health check endpoint (GET /api/health).
 * Returns boolean readiness checks without ever exposing secrets or credentials.
 */
export async function GET() {
  let databaseConnected = false;
  let whatsappConfigured = false;

  try {
    await prisma.$queryRaw`SELECT 1`;
    databaseConnected = true;

    const settings = await prisma.storeSettings.findUnique({
      where: { id: 1 },
      select: { whatsappNumber: true },
    });
    whatsappConfigured = Boolean(
      resolveBusinessWhatsAppNumber(settings?.whatsappNumber)
    );
  } catch {
    databaseConnected = false;
  }

  const cloudinaryConfigured = isCloudinaryConfigured();
  const authSecretConfigured =
    Boolean(process.env.AUTH_SECRET) && (process.env.AUTH_SECRET?.length ?? 0) >= 16;

  const healthy = databaseConnected && authSecretConfigured;

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      environment: process.env.VERCEL_ENV || process.env.NODE_ENV || "development",
      checks: {
        databaseConnected,
        cloudinaryConfigured,
        whatsappConfigured,
        authSecretConfigured,
      },
      timestamp: new Date().toISOString(),
    },
    { status: healthy ? 200 : 503 }
  );
}
