"use client";

import { useMemo, useState } from "react";
import { SlipperCard } from "@/components/storefront/slipper-card";
import type { Colour, Slipper } from "@/domain/types";

export interface CatalogueGridProps {
  slippers: Slipper[];
  colours: Colour[];
  initialSection?: "all" | "male" | "female";
  activeColourId?: string;
  showSectionTabs?: boolean;
  allTabLabel?: string;
  pageSize?: number;
}

export function CatalogueGrid({
  slippers,
  colours,
  initialSection = "all",
  activeColourId,
  showSectionTabs = true,
  allTabLabel = "All",
  pageSize = 12,
}: CatalogueGridProps) {
  const [selectedSection, setSelectedSection] = useState<
    "all" | "male" | "female"
  >(initialSection);
  const [selectedColourId, setSelectedColourId] = useState<string | null>(
    activeColourId ?? null
  );
  const [visibleCount, setVisibleCount] = useState<number>(pageSize);

  const sectionTabs = useMemo<
    Array<{ value: "all" | "male" | "female"; label: string }>
  >(
    () => [
      { value: "all", label: allTabLabel },
      { value: "male", label: "Male" },
      { value: "female", label: "Female" },
    ],
    [allTabLabel]
  );

  const filteredSlippers = useMemo(() => {
    return slippers.filter((slipper) => {
      const matchesSection =
        selectedSection === "all" ||
        slipper.section === selectedSection ||
        slipper.section === "unisex";

      const matchesColour =
        selectedColourId === null ||
        slipper.colours.some((colour) => colour.id === selectedColourId);

      return matchesSection && matchesColour;
    });
  }, [slippers, selectedSection, selectedColourId]);

  const visibleSlippers = useMemo(
    () => filteredSlippers.slice(0, visibleCount),
    [filteredSlippers, visibleCount]
  );

  const remainingCount = Math.max(0, filteredSlippers.length - visibleCount);

  const handleResetFilters = () => {
    setSelectedSection(showSectionTabs ? "all" : initialSection);
    setSelectedColourId(null);
    setVisibleCount(pageSize);
  };

  return (
    <section className="space-y-5">
      <div className="space-y-3">
        {showSectionTabs && (
          <div
            role="group"
            aria-label="Filter by Section"
            className="inline-flex rounded-full border border-[#E5DDD2] bg-[#F3ECE2] p-1"
          >
            {sectionTabs.map((tab) => {
              const isActive = selectedSection === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setSelectedSection(tab.value);
                    setVisibleCount(pageSize);
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] sm:text-sm ${
                    isActive
                      ? "bg-[#1F1915] text-[#FAF7F2]"
                      : "text-[#6B5B50] hover:text-[#1F1915]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        <div
          role="group"
          aria-label="Filter by Colour"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          <button
            type="button"
            aria-pressed={selectedColourId === null}
            onClick={() => {
              setSelectedColourId(null);
              setVisibleCount(pageSize);
            }}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] sm:text-sm ${
              selectedColourId === null
                ? "border-[#1F1915] bg-[#1F1915] text-[#FAF7F2]"
                : "border-[#E5DDD2] bg-[#FAF7F2] text-[#6B5B50] hover:border-[#8C5A3C]/50 hover:text-[#1F1915]"
            }`}
          >
            All Colours
          </button>

          {colours.map((colour) => {
            const isActive = selectedColourId === colour.id;
            return (
              <button
                key={colour.id}
                type="button"
                aria-label={`Filter by Colour: ${colour.name}`}
                aria-pressed={isActive}
                onClick={() => {
                  setSelectedColourId(isActive ? null : colour.id);
                  setVisibleCount(pageSize);
                }}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] sm:text-sm ${
                  isActive
                    ? "border-[#1F1915] bg-[#1F1915] text-[#FAF7F2]"
                    : "border-[#E5DDD2] bg-[#FAF7F2] text-[#6B5B50] hover:border-[#8C5A3C]/50 hover:text-[#1F1915]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 rounded-full border border-[#E5DDD2]"
                  style={{ backgroundColor: colour.hex }}
                />
                <span>{colour.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {filteredSlippers.length > 0 ? (
        <div className="space-y-6">
          <div
            data-testid="catalogue-grid"
            className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4"
          >
            {visibleSlippers.map((slipper) => (
              <SlipperCard key={slipper.id} slipper={slipper} />
            ))}
          </div>

          {remainingCount > 0 && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + pageSize)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#E5DDD2] bg-[#FAF7F2] px-6 py-2.5 text-xs font-medium text-[#1F1915] transition-colors hover:border-[#8C5A3C] hover:text-[#8C5A3C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] sm:text-sm"
              >
                Load more Slippers ({remainingCount} more)
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#E5DDD2] bg-[#F3ECE2]/60 px-6 py-12 text-center">
          <p className="font-display text-xl font-semibold text-[#1F1915]">
            No Slippers match this filter
          </p>
          <p className="max-w-sm text-sm text-[#6B5B50]">
            Try another Colour or reset your filters to view the full collection.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-1 rounded-full bg-[#1F1915] px-5 py-2 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-[#8C5A3C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] sm:text-sm"
          >
            Reset filters
          </button>
        </div>
      )}
    </section>
  );
}
