"use client";

import { ChevronLeft, ChevronRight, Footprints, X, ZoomIn } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SlipperImage } from "@/domain/types";

export interface PhotoGalleryProps {
  images: SlipperImage[];
  slipperName: string;
}

/**
 * Mobile-first 4:5 swipeable Slipper photo gallery with scroll-snap slides,
 * active dot indicators, clickable thumbnail strip, and full-screen zoom lightbox.
 */
export function PhotoGallery({ images, slipperName }: PhotoGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const safeIndex =
    images.length > 0 ? Math.min(activeIndex, images.length - 1) : 0;

  const selectSlide = useCallback(
    (index: number) => {
      if (images.length === 0) return;
      const bounded = ((index % images.length) + images.length) % images.length;
      setActiveIndex(bounded);

      const track = trackRef.current;
      if (track && typeof track.scrollTo === "function") {
        track.scrollTo({
          left: bounded * track.clientWidth,
          behavior: "smooth",
        });
      }
    },
    [images.length]
  );

  const handleScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track || track.clientWidth <= 0) return;
    const nextIndex = Math.round(track.scrollLeft / track.clientWidth);
    if (nextIndex >= 0 && nextIndex < images.length) {
      setActiveIndex(nextIndex);
    }
  }, [images.length]);

  const openLightbox = useCallback((index: number) => {
    setActiveIndex(index);
    setIsLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setIsLightboxOpen(false);
  }, []);

  useEffect(() => {
    if (!isLightboxOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowRight" && images.length > 1) {
        selectSlide(safeIndex + 1);
      } else if (event.key === "ArrowLeft" && images.length > 1) {
        selectSlide(safeIndex - 1);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeLightbox, images.length, isLightboxOpen, safeIndex, selectSlide]);

  if (images.length === 0) {
    return (
      <div
        data-testid="photo-gallery-fallback"
        className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-[#E5DDD2] bg-[#F3ECE2] px-6 text-center text-[#6B5B50]"
      >
        <Footprints className="h-8 w-8 text-[#8C5A3C]/70" aria-hidden="true" />
        <p className="font-display text-lg font-medium text-[#1F1915]">
          {slipperName}
        </p>
        <p className="text-xs text-[#6B5B50]">Photos coming soon</p>
      </div>
    );
  }

  const activeImage = images[safeIndex];

  return (
    <div className="w-full max-w-full space-y-3">
      <div className="relative overflow-hidden rounded-2xl border border-[#E5DDD2] bg-[#F3ECE2]">
        <div
          ref={trackRef}
          data-testid="photo-gallery-track"
          onScroll={handleScroll}
          className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              data-testid="photo-gallery-slide-trigger"
              onClick={() => openLightbox(index)}
              aria-label={`View ${slipperName} photo ${index + 1} of ${images.length} in full screen`}
              className="relative aspect-[4/5] w-full shrink-0 snap-center snap-always overflow-hidden bg-[#F3ECE2] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8C5A3C]"
            >
              <Image
                src={image.url}
                alt={`${slipperName} — photo ${index + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                priority={index === 0}
                className="object-cover"
              />
            </button>
          ))}
        </div>

        {images.length > 1 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 rounded-full border border-[#E5DDD2]/80 bg-[#FAF7F2]/90 px-2.5 py-1 text-[11px] font-medium text-[#1F1915] backdrop-blur-sm"
          >
            {safeIndex + 1} / {images.length}
          </span>
        )}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full border border-[#E5DDD2]/80 bg-[#FAF7F2]/90 px-2.5 py-1 text-[11px] font-medium text-[#1F1915] backdrop-blur-sm"
        >
          <ZoomIn className="h-3.5 w-3.5 text-[#8C5A3C]" />
          <span>Zoom</span>
        </span>
      </div>

      {images.length > 1 && (
        <>
          <div
            role="group"
            aria-label="Gallery slide indicators"
            className="flex items-center justify-center gap-1.5"
          >
            {images.map((image, index) => {
              const isActive = index === safeIndex;
              return (
                <button
                  key={image.id}
                  type="button"
                  data-testid="photo-gallery-dot"
                  onClick={() => selectSlide(index)}
                  aria-label={`Go to photo ${index + 1}`}
                  aria-current={isActive ? "true" : undefined}
                  className={`h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] ${
                    isActive
                      ? "w-5 bg-[#8C5A3C]"
                      : "w-2 bg-[#E5DDD2] hover:bg-[#6B5B50]/60"
                  }`}
                />
              );
            })}
          </div>

          <div
            role="group"
            aria-label={`${slipperName} thumbnails`}
            className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {images.map((image, index) => {
              const isActive = index === safeIndex;
              return (
                <button
                  key={image.id}
                  type="button"
                  data-testid="photo-gallery-thumbnail"
                  onClick={() => selectSlide(index)}
                  aria-label={`Select ${slipperName} photo ${index + 1}`}
                  aria-pressed={isActive}
                  className={`relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-[#F3ECE2] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] sm:w-20 ${
                    isActive
                      ? "border-[#8C5A3C] opacity-100"
                      : "border-[#E5DDD2] opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={image.url}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        </>
      )}

      {isLightboxOpen && activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${slipperName} photo gallery`}
          onClick={closeLightbox}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#1F1915]/95 p-4 text-[#FAF7F2] backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-semibold text-[#FAF7F2]">
                {slipperName}
              </p>
              <p
                data-testid="lightbox-counter"
                className="text-xs text-[#FAF7F2]/75"
              >
                {safeIndex + 1} / {images.length}
              </p>
            </div>

            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close photo gallery"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#FAF7F2]/25 bg-[#1F1915]/80 text-[#FAF7F2] transition-colors hover:border-[#FAF7F2]/60 hover:bg-[#FAF7F2]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF7F2]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div
            onClick={(event) => event.stopPropagation()}
            className="relative mx-auto flex h-[70vh] w-full max-w-3xl items-center justify-center"
          >
            <Image
              src={activeImage.url}
              alt={`${slipperName} — photo ${safeIndex + 1}`}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>

          <div
            onClick={(event) => event.stopPropagation()}
            className="mx-auto flex w-full max-w-4xl items-center justify-center gap-4"
          >
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => selectSlide(safeIndex - 1)}
                  aria-label="Previous photo"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#FAF7F2]/25 bg-[#1F1915]/80 text-[#FAF7F2] transition-colors hover:border-[#FAF7F2]/60 hover:bg-[#FAF7F2]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF7F2]"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => selectSlide(safeIndex + 1)}
                  aria-label="Next photo"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#FAF7F2]/25 bg-[#1F1915]/80 text-[#FAF7F2] transition-colors hover:border-[#FAF7F2]/60 hover:bg-[#FAF7F2]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF7F2]"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
