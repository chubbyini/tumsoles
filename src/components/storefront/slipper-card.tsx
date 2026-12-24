import { Footprints } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Section, Slipper } from "@/domain/types";

export interface SlipperCardProps {
  slipper: Slipper;
}

const SECTION_LABELS: Record<Section, string> = {
  male: "Male",
  female: "Female",
  unisex: "Unisex",
};

/**
 * Mobile-first storefront card for a single Slipper with 4:5 cover image,
 * Availability badge, Section eyebrow, editorial serif name, and Colour dots.
 * Intentionally displays zero prices or currency symbols.
 */
export function SlipperCard({ slipper }: SlipperCardProps) {
  const coverImage =
    slipper.images.find((image) => image.isCover) ?? slipper.images[0];

  return (
    <Link
      href={`/slipper/${slipper.slug}`}
      className="group flex flex-col rounded-2xl border border-[#E5DDD2] bg-[#FAF7F2] p-2 transition-colors hover:border-[#8C5A3C]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] sm:p-2.5"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#F3ECE2]">
        {coverImage ? (
          <Image
            src={coverImage.url}
            alt={slipper.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            data-testid="slipper-image-fallback"
            className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#F3ECE2] px-3 text-center text-[#6B5B50]"
          >
            <Footprints className="h-6 w-6 text-[#8C5A3C]/70" aria-hidden="true" />
            <span className="font-display text-sm font-medium text-[#6B5B50]">
              Tumssoles
            </span>
          </div>
        )}

        <span
          className={`absolute left-2 top-2 rounded-full border px-2 py-0.5 text-[10px] font-medium tracking-wide backdrop-blur-sm sm:left-2.5 sm:top-2.5 sm:px-2.5 sm:text-[11px] ${
            slipper.isAvailable
              ? "border-emerald-200/80 bg-emerald-50/90 text-[#1E6B47]"
              : "border-amber-200/80 bg-amber-50/90 text-[#8C5A3C]"
          }`}
        >
          {slipper.isAvailable ? "Available" : "Out of Stock"}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2 px-1 pb-1 pt-2.5 sm:px-1.5 sm:pt-3">
        <div className="space-y-0.5">
          <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#6B5B50] sm:text-[11px]">
            {SECTION_LABELS[slipper.section]}
          </p>
          <h3 className="font-display text-base font-semibold leading-snug text-[#1F1915] transition-colors group-hover:text-[#8C5A3C] sm:text-lg">
            {slipper.name}
          </h3>
        </div>

        {slipper.colours.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {slipper.colours.map((colour) => (
              <span
                key={colour.id}
                data-testid="colour-swatch-dot"
                title={colour.name}
                aria-label={colour.name}
                className="h-3.5 w-3.5 rounded-full border border-[#E5DDD2]"
                style={{ backgroundColor: colour.hex }}
              />
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
