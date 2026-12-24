"use client";

import { ArrowRight, Check, HeartHandshake, Minus, Plus, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useBag } from "@/components/bag/bag-provider";
import { CoupleSetPicker } from "@/components/storefront/couple-set-picker";
import type { Colour, CoupleSetBagItem, SingleBagItem, Slipper } from "@/domain/types";

export interface SlipperConfiguratorProps {
  slipper: Slipper;
  catalogue: Slipper[];
}

function createBagEntryId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `bag-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getCoverImageUrl(slipper: Slipper): string | undefined {
  const cover = slipper.images.find((image) => image.isCover) ?? slipper.images[0];
  return cover?.url;
}

/**
 * Interactive Slipper configurator for choosing Colour, EU size, quantity,
 * and optional Couple Set pairing, with a sticky mobile bottom CTA bar
 * and Out of Stock guard. Displays zero prices.
 */
export function SlipperConfigurator({
  slipper,
  catalogue,
}: SlipperConfiguratorProps) {
  const { addItem } = useBag();

  const [selectedColourId, setSelectedColourId] = useState<string | null>(
    () => slipper.colours[0]?.id ?? null
  );
  const [selectedSize, setSelectedSize] = useState<string | null>(
    () => slipper.sizes[0] ?? null
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [isCoupleSet, setIsCoupleSet] = useState<boolean>(false);

  const [selectedPartner2, setSelectedPartner2] = useState<Slipper | null>(null);
  const [selectedColour2, setSelectedColour2] = useState<Colour | null>(null);
  const [selectedSize2, setSelectedSize2] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);

  const selectedColour =
    slipper.colours.find((colour) => colour.id === selectedColourId) ??
    slipper.colours[0] ??
    null;

  const activeColour2 =
    selectedColour2 ??
    (selectedPartner2 && selectedColour
      ? selectedPartner2.colours.find((c) => c.id === selectedColour.id) ??
        selectedPartner2.colours[0] ??
        null
      : selectedPartner2?.colours[0] ?? null);

  const canAddSingle =
    slipper.isAvailable && Boolean(selectedColour) && Boolean(selectedSize);

  const canAddCoupleSet =
    canAddSingle &&
    Boolean(selectedPartner2) &&
    Boolean(activeColour2) &&
    Boolean(selectedSize2);

  const canAdd = isCoupleSet ? canAddCoupleSet : canAddSingle;

  function handleSelectPartner2(partner: Slipper) {
    setSelectedPartner2(partner);
    const defaultColour =
      (selectedColour
        ? partner.colours.find((colour) => colour.id === selectedColour.id)
        : undefined) ??
      partner.colours[0] ??
      null;
    setSelectedColour2(defaultColour);
    setSelectedSize2(partner.sizes[0] ?? null);
    setAddedFeedback(false);
  }

  function handleAddToBag() {
    if (!canAdd || !selectedColour || !selectedSize) {
      return;
    }

    const partner1ImageUrl = getCoverImageUrl(slipper);

    if (isCoupleSet) {
      if (!selectedPartner2 || !activeColour2 || !selectedSize2) {
        return;
      }

      const partner2ImageUrl = getCoverImageUrl(selectedPartner2);
      const coupleItem: CoupleSetBagItem = {
        kind: "couple-set",
        id: createBagEntryId(),
        partner1: {
          slipperId: slipper.id,
          slipperName: slipper.name,
          slipperSlug: slipper.slug,
          section: slipper.section,
          colourId: selectedColour.id,
          colourName: selectedColour.name,
          colourHex: selectedColour.hex,
          size: selectedSize,
          ...(partner1ImageUrl ? { imageUrl: partner1ImageUrl } : {}),
        },
        partner2: {
          slipperId: selectedPartner2.id,
          slipperName: selectedPartner2.name,
          slipperSlug: selectedPartner2.slug,
          section: selectedPartner2.section,
          colourId: activeColour2.id,
          colourName: activeColour2.name,
          colourHex: activeColour2.hex,
          size: selectedSize2,
          ...(partner2ImageUrl ? { imageUrl: partner2ImageUrl } : {}),
        },
        quantity,
      };

      addItem(coupleItem);
      setAddedFeedback(true);
      return;
    }

    const singleItem: SingleBagItem = {
      kind: "single",
      id: createBagEntryId(),
      slipperId: slipper.id,
      slipperName: slipper.name,
      slipperSlug: slipper.slug,
      section: slipper.section,
      colourId: selectedColour.id,
      colourName: selectedColour.name,
      colourHex: selectedColour.hex,
      size: selectedSize,
      quantity,
      ...(partner1ImageUrl ? { imageUrl: partner1ImageUrl } : {}),
    };

    addItem(singleItem);
    setAddedFeedback(true);
  }

  const ctaLabel = !slipper.isAvailable
    ? "Out of Stock"
    : isCoupleSet
      ? "Add Couple Set to Bag"
      : "Add to Bag";

  return (
    <div className="space-y-6">
      {/* Availability status */}
      <div className="flex items-center gap-2">
        <span
          data-testid="availability-badge"
          className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium tracking-wide ${
            slipper.isAvailable
              ? "border-emerald-200 bg-emerald-50 text-[#1E6B47]"
              : "border-amber-200 bg-amber-50 text-[#8C5A3C]"
          }`}
        >
          {slipper.isAvailable ? "Available" : "Out of Stock"}
        </span>
      </div>

      {/* Colour swatch picker */}
      {slipper.colours.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-[#1F1915]">Colour</span>
            {selectedColour && (
              <span className="text-[#6B5B50]">{selectedColour.name}</span>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {slipper.colours.map((colour) => {
              const isSelected = selectedColour?.id === colour.id;
              return (
                <button
                  key={colour.id}
                  type="button"
                  aria-label={`Select Colour: ${colour.name}`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedColourId(colour.id);
                    if (isCoupleSet && selectedPartner2) {
                      const matchingColour2 = selectedPartner2.colours.find(
                        (c) => c.id === colour.id
                      );
                      if (matchingColour2) {
                        setSelectedColour2(matchingColour2);
                      } else {
                        setSelectedPartner2(null);
                        setSelectedColour2(null);
                        setSelectedSize2(null);
                      }
                    }
                    setAddedFeedback(false);
                  }}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border bg-[#FAF7F2] px-3.5 py-2 text-xs font-medium text-[#1F1915] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] ${
                    isSelected
                      ? "border-[#8C5A3C] ring-2 ring-[#8C5A3C]"
                      : "border-[#E5DDD2] hover:border-[#8C5A3C]/60"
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
      )}

      {/* EU Size pills */}
      {slipper.sizes.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-[#1F1915]">Size (EU)</span>
            {selectedSize && (
              <span className="text-[#6B5B50]">EU {selectedSize}</span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {slipper.sizes.map((size) => {
              const isSelected = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  aria-label={`EU ${size}`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedSize(size);
                    setAddedFeedback(false);
                  }}
                  className={`min-h-[44px] min-w-[48px] rounded-xl border px-3.5 py-2 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] ${
                    isSelected
                      ? "border-[#8C5A3C] bg-[#8C5A3C] text-[#FAF7F2] ring-2 ring-[#8C5A3C]"
                      : "border-[#E5DDD2] bg-[#FAF7F2] text-[#1F1915] hover:border-[#8C5A3C]/60"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity stepper */}
      <div className="flex items-center justify-between rounded-2xl border border-[#E5DDD2] bg-[#FAF7F2] px-4 py-3">
        <span className="text-sm font-medium text-[#1F1915]">
          {isCoupleSet ? "Couple Set Quantity" : "Quantity"}
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={!slipper.isAvailable || quantity <= 1}
            onClick={() => {
              setQuantity((prev) => Math.max(1, prev - 1));
              setAddedFeedback(false);
            }}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E5DDD2] bg-[#F3ECE2] text-[#1F1915] transition-colors hover:border-[#8C5A3C] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C]"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>

          <span
            data-testid="quantity-value"
            className="min-w-[2ch] text-center text-sm font-semibold text-[#1F1915]"
          >
            {quantity}
          </span>

          <button
            type="button"
            aria-label="Increase quantity"
            disabled={!slipper.isAvailable}
            onClick={() => {
              setQuantity((prev) => prev + 1);
              setAddedFeedback(false);
            }}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E5DDD2] bg-[#F3ECE2] text-[#1F1915] transition-colors hover:border-[#8C5A3C] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Make it a Couple Set toggle */}
      <div>
        <button
          type="button"
          aria-pressed={isCoupleSet}
          disabled={!slipper.isAvailable}
          onClick={() => {
            setIsCoupleSet((prev) => !prev);
            setAddedFeedback(false);
          }}
          className={`flex min-h-[44px] w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] ${
            isCoupleSet
              ? "border-[#8C5A3C] bg-[#F3ECE2] ring-1 ring-[#8C5A3C]"
              : "border-[#E5DDD2] bg-[#FAF7F2] hover:border-[#8C5A3C]/60"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <HeartHandshake className="h-5 w-5 text-[#8C5A3C]" aria-hidden="true" />
            <span>
              <span className="block text-sm font-semibold text-[#1F1915]">
                Make it a Couple Set
              </span>
              <span className="block text-xs text-[#6B5B50]">
                Pair with a matching Partner 2 Slipper
              </span>
            </span>
          </span>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
              isCoupleSet
                ? "bg-[#8C5A3C] text-[#FAF7F2]"
                : "border border-[#E5DDD2] bg-[#F3ECE2] text-[#6B5B50]"
            }`}
          >
            {isCoupleSet ? "On" : "Off"}
          </span>
        </button>
      </div>

      {/* Inline CoupleSetPicker */}
      {isCoupleSet && selectedColour && (
        <CoupleSetPicker
          partner1={slipper}
          chosenColour={selectedColour}
          catalogue={catalogue}
          selectedPartner2={selectedPartner2}
          selectedColour2={activeColour2}
          selectedSize2={selectedSize2}
          onSelectPartner2={handleSelectPartner2}
          onSelectColour2={(colour) => {
            setSelectedColour2(colour);
            setAddedFeedback(false);
          }}
          onSelectSize2={(size) => {
            setSelectedSize2(size);
            setAddedFeedback(false);
          }}
        />
      )}

      {/* Sticky bottom mobile CTA bar (static/clean on desktop) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E5DDD2] bg-[#FAF7F2]/95 px-4 py-3 backdrop-blur-sm md:static md:inset-auto md:z-auto md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 md:max-w-none">
          {addedFeedback && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center justify-between rounded-xl border border-[#1E6B47]/30 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-[#1E6B47]"
            >
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Added to Bag</span>
              </span>
              <Link
                href="/bag"
                className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 hover:text-[#1F1915]"
              >
                <span>View Bag</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}

          <button
            type="button"
            disabled={!canAdd}
            onClick={handleAddToBag}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1F1915] px-6 py-3 text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#8C5A3C] disabled:cursor-not-allowed disabled:bg-[#E5DDD2] disabled:text-[#6B5B50] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>{ctaLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
