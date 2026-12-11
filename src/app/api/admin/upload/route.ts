import crypto from "crypto";
import path from "path";
import { mkdir, writeFile } from "fs/promises";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from "@/lib/cloudinary";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

function matchesImageSignature(buffer: Buffer, mime: string): boolean {
  if (buffer.length < 12) return false;
  if (mime === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mime === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mime === "image/avif") {
    return buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }
  return false;
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }

    const ext = ALLOWED_MIME_TO_EXT[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported image format. Please upload JPG, PNG, WebP, or AVIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Image is too large. Maximum allowed size is 5MB." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (!matchesImageSignature(buffer, file.type)) {
      return NextResponse.json(
        { error: "Uploaded file content does not match a valid image." },
        { status: 400 }
      );
    }

    // 1. Always use Cloudinary when configured (required in production / Vercel)
    if (isCloudinaryConfigured()) {
      const uploaded = await uploadImageToCloudinary(buffer, file.type);
      return NextResponse.json({
        url: uploaded.secureUrl,
        publicId: uploaded.publicId,
        storage: "cloudinary",
      });
    }

    // 2. Never write to local disk on Vercel or in production builds
    const isProductionOrVercel =
      process.env.VERCEL === "1" || process.env.NODE_ENV === "production";

    if (isProductionOrVercel) {
      return NextResponse.json(
        {
          error:
            "Cloud image storage is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your Vercel Environment Variables.",
        },
        { status: 503 }
      );
    }

    // 3. Local development fallback only (non-production)
    const uploadDir = path.join(process.cwd(), "public", "uploads", "products");
    await mkdir(uploadDir, { recursive: true });

    const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${ext}`;
    const fullPath = path.join(uploadDir, filename);
    await writeFile(fullPath, buffer);

    return NextResponse.json({
      url: `/api/uploads/${filename}`,
      filename,
      storage: "local-dev",
    });
  } catch (error) {
    console.error("Image upload error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to upload image";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
