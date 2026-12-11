import crypto from "crypto";

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  width?: number;
  height?: number;
}

function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() || "";
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() || "";
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || "";
  const folder = process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() || "abasakese-food-store/products";

  return { cloudName, apiKey, apiSecret, folder };
}

export function isCloudinaryConfigured(): boolean {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  return Boolean(cloudName && apiKey && apiSecret);
}

/**
 * Uploads an image Buffer to Cloudinary using an authenticated SHA-1 signed request.
 * Server-side only — never exposes CLOUDINARY_API_SECRET to the browser.
 */
export async function uploadImageToCloudinary(
  buffer: Buffer,
  mimeType: string
): Promise<CloudinaryUploadResult> {
  const { cloudName, apiKey, apiSecret, folder } = getCloudinaryConfig();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in environment variables."
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  // Cloudinary requires parameters sorted alphabetically by key before hashing with apiSecret
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
  const signature = crypto
    .createHash("sha1")
    .update(`${paramsToSign}${apiSecret}`)
    .digest("hex");

  const dataUri = `data:${mimeType};base64,${buffer.toString("base64")}`;

  const formData = new FormData();
  formData.append("file", dataUri);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("folder", folder);
  formData.append("signature", signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`;
  const response = await fetch(endpoint, {
    method: "POST",
    body: formData,
  });

  const payload = await response.json();
  if (!response.ok || !payload.secure_url) {
    const errMsg = payload?.error?.message || "Cloudinary upload failed";
    throw new Error(errMsg);
  }

  return {
    secureUrl: payload.secure_url as string,
    publicId: payload.public_id as string,
    width: payload.width as number | undefined,
    height: payload.height as number | undefined,
  };
}
