"use client";

import { Check, Footprints } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { matchCouplePartners } from "@/domain/couple-matcher";
import type { Colour, Section, Slipper } from "@/domain/types";

export interface CoupleSetPickerProps {
  partner1: Slipper;
  chosenColour: Colour;
  catalogue: Slipper[];
  selectedPartner2: Slipper | null;
  selectedColour2: Colour | null;
  selectedSize2: string | null;
  onSelectPartner2: (slipper: Slipper) => void;
  onSelectColour2: (colour: Colour) => void;
  onSelectSize2: (size: string) => void;
}

const SECTION_LABELS: Record<Section, string> = {
  male: "Male",
  female: "Female",
  unisex: "Unisex",
};

/**
 * Mobile-first Couple Set partner selector.
 * Prioritizes opposite-section Partner 2 Slippers in the shopper's chosen
 * Colour, falls back gracefully when none match, and provides Partner 2
 * Colour swatch and EU Size selection. Displays zero prices.
 */
export function CoupleSetPicker({
  partner1,
  chosenColour,
  catalogue,
  selectedPartner2,
  selectedColour2,
  selectedSize2,
  onSelectPartner2,
  onSelectColour2,
  onSelectSize2,
}: CoupleSetPickerProps) {
  const [showAllStyles, setShowAllStyles] = useState(false);

  const { exactMatches, fallbackMatches } = useMemo(
    () => matchCouplePartners(partner1, chosenColour.id, catalogue),
    [partner1, chosenColour.id, catalogue]
  );

  const hasExactMatches = exactMatches.length > 0;
  const hasFallbackMatches = fallbackMatches.length > 0;

  const visiblePartners = useMemo(() => {
    if (!hasExactMatches) {
      return fallbackMatches;
    }
    return showAllStyles ? [...exactMatches, ...fallbackMatches] : exactMatches;
  }, [hasExactMatches, showAllStyles, exactMatches, fallbackMatches]);

  const activeColour2 = useMemo(() => {
    if (!selectedPartner2) {
      return null;
    }
    if (selectedColour2) {
      return selectedColour2;
    }
    return (
      selectedPartner2.colours.find((colour) => colour.id === chosenColour.id) ??
      selectedPartner2.colours[0] ??
      null
    );
  }, [selectedPartner2, selectedColour2, chosenColour.id]);

  function handleSelectPartner2(slipper: Slipper) {
    onSelectPartner2(slipper);
    const defaultColour =
      slipper.colours.find((colour) => colour.id === chosenColour.id) ??
      slipper.colours[0];
    if (defaultColour) {
      onSelectColour2(defaultColour);
    }
  }

  return (
    <section
      aria-label="Couple Set Partner 2"
      className="space-y-4 rounded-2xl border border-[#E5DDD2] bg-[#F3ECE2] p-4 sm:p-5"
    >
      <div className="space-y-1">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B5B50]">
          Couple Set · Partner 2
        </p>
        <h3 className="font-display text-lg font-semibold text-[#1F1915]">
          Choose Partner 2 Slipper
        </h3>
        <p className="text-sm text-[#6B5B50]">
          Paired with {partner1.name} in{" "}
          <span className="font-medium text-[#1F1915]">{chosenColour.name}</span>.
        </p>
      </div>

      {!hasExactMatches && hasFallbackMatches && (
        <div
          role="status"
          className="rounded-xl border border-[#E5DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#6B5B50]"
        >
          No opposite-section styles currently come in{" "}
          <span className="font-medium text-[#1F1915]">{chosenColour.name}</span>{" "}
          — showing available partner styles instead.
        </div>
      )}

      {visiblePartners.length === 0 ? (
        <div className="rounded-xl border border-[#E5DDD2] bg-[#FAF7F2] px-4 py-5 text-center text-sm text-[#6B5B50]">
          No other available Slippers are ready to pair in a Couple Set right now.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
          {visiblePartners.map((slipper) => {
            const isSelected = selectedPartner2?.id === slipper.id;
            const coverImage =
              slipper.images.find((image) => image.isCover) ?? slipper.images[0];

            return (
              <button
                key={slipper.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectPartner2(slipper)}
                className={`group flex flex-col rounded-xl border bg-[#FAF7F2] p-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] ${
                  isSelected
                    ? "border-[#8C5A3C] ring-2 ring-[#8C5A3C]"
                    : "border-[#E5DDD2] hover:border-[#8C5A3C]/50"
                }`}
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#F3ECE2]">
                  {coverImage ? (
                    <Image
                      src={coverImage.url}
                      alt={slipper.name}
                      fill
                      sizes="(max-width: 768px) 45vw, 20vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#F3ECE2] text-[#6B5B50]">
                      <Footprints
                        className="h-5 w-5 text-[#8C5A3C]/70"
                        aria-hidden="true"
                      />
                    </div>
                  )}

                  {isSelected && (
                    <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#8C5A3C] text-[#FAF7F2]">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <div className="mt-2 space-y-1 px-0.5">
                  <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#6B5B50]">
                    {SECTION_LABELS[slipper.section]}
                  </p>
                  <p className="font-display text-sm font-semibold leading-snug text-[#1F1915]">
                    {slipper.name}
                  </p>
                  {slipper.colours.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1 pt-0.5">
                      {slipper.colours.map((colour) => (
                        <span
                          key={colour.id}
                          title={colour.name}
                          className="h-2.5 w-2.5 rounded-full border border-[#E5DDD2]"
                          style={{ backgroundColor: colour.hex }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {hasExactMatches && hasFallbackMatches && (
        <div>
          <button
            type="button"
            aria-expanded={showAllStyles}
            onClick={() => setShowAllStyles((prev) => !prev)}
            className="min-h-[44px] w-full rounded-xl border border-[#E5DDD2] bg-[#FAF7F2] px-4 py-2 text-sm font-medium text-[#1F1915] transition-colors hover:border-[#8C5A3C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C]"
          >
            {showAllStyles
              ? "Show matching colour only"
              : "Show all styles / other colours"}
          </button>
        </div>
      )}

      {selectedPartner2 && (
        <div className="space-y-4 border-t border-[#E5DDD2] pt-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[#1F1915]">
                Partner 2 Colour
              </span>
              {activeColour2 && (
                <span className="text-[#6B5B50]">{activeColour2.name}</span>
              )}
            </div>
            <div
              role="group"
              aria-label="Partner 2 Colour"
              className="flex flex-wrap gap-2.5"
            >
              {selectedPartner2.colours.map((colour) => {
                const isSelected = activeColour2?.id === colour.id;
                return (
                  <button
                    key={colour.id}
                    type="button"
                    aria-label={`Partner 2 Colour: ${colour.name}`}
                    aria-pressed={isSelected}
                    onClick={() => onSelectColour2(colour)}
                    className={`flex min-h-[44px] items-center gap-2 rounded-full border bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#1F1915] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] ${
                      isSelected
                        ? "border-[#8C5A3C] ring-2 ring-[#8C5A3C]"
                        : "border-[#E5DDD2] hover:border-[#8C5A3C]/50"
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-[#E5DDD2]"
                      style={{ backgroundColor: colour.hex }}
                    />
                    <span>{colour.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[#1F1915]">
                Partner 2 Size (EU)
              </span>
              {selectedSize2 && (
                <span className="text-[#6B5B50]">EU {selectedSize2}</span>
              )}
            </div>
            <div
              role="group"
              aria-label="Partner 2 EU Size"
              className="flex flex-wrap gap-2"
            >
              {selectedPartner2.sizes.map((size) => {
                const isSelected = selectedSize2 === size;
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectSize2(size)}
                    className={`min-h-[44px] min-w-[48px] rounded-xl border px-3.5 py-2 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] ${
                      isSelected
                        ? "border-[#8C5A3C] bg-[#8C5A3C] text-[#FAF7F2] ring-2 ring-[#8C5A3C]"
                        : "border-[#E5DDD2] bg-[#FAF7F2] text-[#1F1915] hover:border-[#8C5A3C]/50"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
