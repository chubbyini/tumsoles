"use client";

import { ArrowDown, ArrowUp, ImagePlus, Star, Trash2 } from "lucide-react";
import { useId, useMemo, useState, type ChangeEvent } from "react";
import { promoteNextCoverImage } from "@/domain/couple-matcher";
import { compressImageFile } from "@/lib/image-compression";
import {
  createBrowserSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

const SLIPPER_IMAGES_BUCKET = "slipper-images";

export interface UploadedSlipperImage {
  id: string;
  storagePath: string;
  url: string;
  isCover: boolean;
  sortOrder: number;
}

export interface MultiImageUploaderProps {
  images: UploadedSlipperImage[];
  onChange: (images: UploadedSlipperImage[]) => void;
  folderSlug?: string;
}

function sortByOrder(items: UploadedSlipperImage[]): UploadedSlipperImage[] {
  return [...items].sort((a, b) => a.sortOrder - b.sortOrder);
}

function normalizeSortOrder(
  items: UploadedSlipperImage[]
): UploadedSlipperImage[] {
  return items.map((item, index) => ({
    ...item,
    sortOrder: index,
  }));
}

function sanitizeSlug(value: string | undefined, fallback: string): string {
  const cleaned = (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || fallback;
}

function buildStoragePath(folderSlug: string | undefined, file: File): string {
  const folder = sanitizeSlug(folderSlug, "slippers");
  const lastDot = file.name.lastIndexOf(".");
  const rawBase = lastDot > 0 ? file.name.slice(0, lastDot) : file.name;
  const rawExt = lastDot > 0 ? file.name.slice(lastDot + 1).toLowerCase() : "";
  const safeBase = sanitizeSlug(rawBase, "photo");
  const safeExt = rawExt.replace(/[^a-z0-9]/g, "") || "webp";
  const uniqueSuffix =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);

  return `${folder}/${Date.now()}-${uniqueSuffix}-${safeBase}.${safeExt}`;
}

function generateImageId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Mobile-first multi-photo uploader for Slipper galleries.
 * Compresses selected images client-side, uploads to Supabase Storage,
 * and supports Cover selection, sequential reordering, and cover-preserving removal.
 */
export function MultiImageUploader({
  images,
  onChange,
  folderSlug,
}: MultiImageUploaderProps) {
  const inputId = useId();
  const supabaseReady = isSupabaseConfigured();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const orderedImages = useMemo(() => sortByOrder(images), [images]);

  async function handleFileSelection(event: ChangeEvent<HTMLInputElement>) {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) {
      return;
    }

    const selectedFiles = Array.from(fileList);
    event.target.value = "";

    if (!supabaseReady) {
      setErrorMessage(
        "Supabase storage is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to upload photos."
      );
      return;
    }

    setErrorMessage(null);
    setIsUploading(true);

    try {
      const supabase = createBrowserSupabaseClient();
      const bucket = supabase.storage.from(SLIPPER_IMAGES_BUCKET);
      const uploadedBatch: UploadedSlipperImage[] = [];
      const hasExistingCover = orderedImages.some((img) => img.isCover);

      for (let index = 0; index < selectedFiles.length; index++) {
        const rawFile = selectedFiles[index];
        setUploadStatus(
          `Compressing and uploading photo ${index + 1} of ${selectedFiles.length}...`
        );

        const compressed = await compressImageFile(rawFile);
        const storagePath = buildStoragePath(folderSlug, compressed);
        const contentType = compressed.type || rawFile.type || "image/jpeg";

        const { error: uploadError } = await bucket.upload(
          storagePath,
          compressed,
          {
            upsert: false,
            contentType,
          }
        );

        if (uploadError) {
          throw new Error(uploadError.message || "Failed to upload photo.");
        }

        const { data: publicUrlData } = bucket.getPublicUrl(storagePath);

        uploadedBatch.push({
          id: generateImageId(),
          storagePath,
          url: publicUrlData.publicUrl,
          isCover: !hasExistingCover && index === 0,
          sortOrder: orderedImages.length + index,
        });
      }

      onChange(normalizeSortOrder([...orderedImages, ...uploadedBatch]));
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while uploading photos.";
      setErrorMessage(message);
    } finally {
      setIsUploading(false);
      setUploadStatus(null);
    }
  }

  function handleSetCover(targetId: string) {
    const updated = orderedImages.map((img) => ({
      ...img,
      isCover: img.id === targetId,
    }));
    onChange(normalizeSortOrder(updated));
  }

  function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= orderedImages.length) {
      return;
    }

    const reordered = [...orderedImages];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    onChange(normalizeSortOrder(reordered));
  }

  function handleRemove(targetId: string) {
    const remaining = promoteNextCoverImage(orderedImages, targetId);
    onChange(normalizeSortOrder(remaining));
  }

  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-[#E6DDD1] bg-[#FFFDF9] p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#2D221B]">
              Slipper Photos
            </h3>
            <p className="text-xs text-[#6E5C4F]">
              Select one or more photos from your phone gallery. The Cover
              photo appears first in the catalogue.
            </p>
          </div>

          <label
            htmlFor={inputId}
            className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
              !supabaseReady || isUploading
                ? "cursor-not-allowed bg-[#E6DDD1] text-[#8C7A6B]"
                : "bg-[#2D221B] text-[#FAF7F2] hover:bg-[#3F3128]"
            }`}
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            <span>{isUploading ? "Uploading..." : "Upload Photos"}</span>
            <input
              id={inputId}
              type="file"
              accept="image/webp,image/jpeg,image/png"
              multiple
              disabled={!supabaseReady || isUploading}
              onChange={handleFileSelection}
              className="sr-only"
            />
          </label>
        </div>

        {!supabaseReady && (
          <p className="mt-3 rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3 py-2 text-xs text-[#6E5C4F]">
            Supabase storage is not configured. Photo uploads are disabled until
            environment variables are set.
          </p>
        )}

        {uploadStatus && (
          <p
            role="status"
            aria-live="polite"
            className="mt-3 rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-[#2D221B]"
          >
            {uploadStatus}
          </p>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
          >
            {errorMessage}
          </div>
        )}
      </div>

      {orderedImages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8CBB9] bg-[#FAF7F2] p-6 text-center text-xs text-[#6E5C4F]">
          No photos uploaded yet. Tap &ldquo;Upload Photos&rdquo; to add
          Slipper images.
        </div>
      ) : (
        <ul className="space-y-3">
          {orderedImages.map((image, index) => (
            <li
              key={image.id}
              data-testid="uploaded-image-card"
              className="flex flex-col gap-3 rounded-2xl border border-[#E6DDD1] bg-[#FFFDF9] p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={`Slipper photo ${index + 1}`}
                  className="h-20 w-20 shrink-0 rounded-xl border border-[#E6DDD1] object-cover"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-[#6E5C4F]">
                      Photo {index + 1}
                    </span>
                    {image.isCover && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#9A5B25] px-2.5 py-0.5 text-[11px] font-semibold text-[#FAF7F2]">
                        <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                        Cover
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-[#8C7A6B]">
                    {image.storagePath}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!image.isCover && (
                  <button
                    type="button"
                    onClick={() => handleSetCover(image.id)}
                    className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#D8CBB9] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#2D221B] transition hover:bg-[#EFE7DC]"
                  >
                    Set Cover
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleMove(index, -1)}
                  disabled={index === 0}
                  aria-label="Move Up"
                  className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-[#D8CBB9] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#2D221B] transition hover:bg-[#EFE7DC] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Move Up</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleMove(index, 1)}
                  disabled={index === orderedImages.length - 1}
                  aria-label="Move Down"
                  className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-[#D8CBB9] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#2D221B] transition hover:bg-[#EFE7DC] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Move Down</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRemove(image.id)}
                  aria-label="Remove"
                  className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
