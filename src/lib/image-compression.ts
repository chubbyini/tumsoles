export interface CompressImageOptions {
  maxDimension?: number;
  quality?: number;
}

const DEFAULT_MAX_DIMENSION = 1600;
const DEFAULT_QUALITY = 0.82;

/**
 * Scales width and height to fit within maxDimension while preserving aspect ratio
 * and never upscaling smaller images.
 */
export function calculateScaledDimensions(
  width: number,
  height: number,
  maxDimension: number
): { width: number; height: number } {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    !Number.isFinite(maxDimension) ||
    width <= 0 ||
    height <= 0 ||
    maxDimension <= 0
  ) {
    throw new RangeError(
      "width, height, and maxDimension must be positive finite numbers"
    );
  }

  if (width <= maxDimension && height <= maxDimension) {
    return {
      width: Math.max(1, Math.round(width)),
      height: Math.max(1, Math.round(height)),
    };
  }

  const scale = maxDimension / Math.max(width, height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  if (typeof canvas.toBlob !== "function") {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function buildCompressedFile(
  originalFile: File,
  blob: Blob,
  mimeType: string,
  extension: "webp" | "jpg"
): File {
  const baseName = originalFile.name.replace(/\.[^/.]+$/, "") || "image";
  return new File([blob], `${baseName}.${extension}`, {
    type: mimeType,
    lastModified: originalFile.lastModified,
  });
}

/**
 * Compresses an image File client-side via Canvas (WebP preferred, JPEG fallback).
 * Safely returns the original file without throwing when compression is unsupported
 * or fails (e.g. non-image inputs or non-browser test environments).
 */
export async function compressImageFile(
  file: File,
  options?: CompressImageOptions
): Promise<File> {
  if (!file.type.startsWith("image/")) {
    return file;
  }

  if (
    typeof document === "undefined" ||
    typeof createImageBitmap !== "function"
  ) {
    return file;
  }

  const maxDimension = options?.maxDimension ?? DEFAULT_MAX_DIMENSION;
  const quality = options?.quality ?? DEFAULT_QUALITY;

  try {
    const bitmap = await createImageBitmap(file);

    try {
      const target = calculateScaledDimensions(
        bitmap.width,
        bitmap.height,
        maxDimension
      );

      const canvas = document.createElement("canvas");
      canvas.width = target.width;
      canvas.height = target.height;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        return file;
      }

      ctx.drawImage(bitmap, 0, 0, target.width, target.height);

      const webpBlob = await canvasToBlob(canvas, "image/webp", quality);
      if (webpBlob && webpBlob.type === "image/webp" && webpBlob.size > 0) {
        return buildCompressedFile(file, webpBlob, "image/webp", "webp");
      }

      const jpegBlob = await canvasToBlob(canvas, "image/jpeg", quality);
      if (jpegBlob && jpegBlob.size > 0) {
        return buildCompressedFile(file, jpegBlob, "image/jpeg", "jpg");
      }

      return file;
    } finally {
      bitmap.close?.();
    }
  } catch {
    return file;
  }
}
