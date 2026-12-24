"use client";

import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  deleteSlipperAction,
  toggleSlipperAvailabilityAction,
} from "@/app/admin/actions";
import type { Section, Slipper } from "@/domain/types";

export interface SlipperInventoryListProps {
  initialSlippers: Slipper[];
}

type SectionFilter = "all" | Section;

const SECTION_FILTERS: ReadonlyArray<{ value: SectionFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "unisex", label: "Unisex" },
];

const SECTION_LABELS: Record<Section, string> = {
  male: "Male",
  female: "Female",
  unisex: "Unisex",
};

function getCoverImage(slipper: Slipper) {
  return slipper.images.find((image) => image.isCover) ?? slipper.images[0];
}

function formatVariantSummary(slipper: Slipper): string {
  const colourCount = slipper.colours.length;
  const sizeCount = slipper.sizes.length;
  const colourLabel = colourCount === 1 ? "Colour" : "Colours";
  const sizeLabel = sizeCount === 1 ? "Size" : "Sizes";
  return `${colourCount} ${colourLabel} · ${sizeCount} ${sizeLabel}`;
}

/**
 * Mobile-first (360px–430px) Vendor Slipper inventory manager with search,
 * Section filtering, 1-tap availability toggle, Edit link, and inline Delete confirmation.
 */
export function SlipperInventoryList({
  initialSlippers,
}: SlipperInventoryListProps) {
  const router = useRouter();
  const [slippers, setSlippers] = useState<Slipper[]>(initialSlippers);
  const [prevInitialSlippers, setPrevInitialSlippers] =
    useState<Slipper[]>(initialSlippers);
  const [searchQuery, setSearchQuery] = useState("");
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>("all");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (initialSlippers !== prevInitialSlippers) {
    setPrevInitialSlippers(initialSlippers);
    setSlippers(initialSlippers);
  }

  const filteredSlippers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return slippers.filter((slipper) => {
      if (sectionFilter !== "all" && slipper.section !== sectionFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      return (
        slipper.name.toLowerCase().includes(query) ||
        slipper.slug.toLowerCase().includes(query)
      );
    });
  }, [slippers, searchQuery, sectionFilter]);

  async function handleToggleAvailability(slipper: Slipper) {
    const nextAvailable = !slipper.isAvailable;
    setErrorMessage(null);
    setTogglingId(slipper.id);

    setSlippers((prev) =>
      prev.map((item) =>
        item.id === slipper.id ? { ...item, isAvailable: nextAvailable } : item
      )
    );

    try {
      const result = await toggleSlipperAvailabilityAction({
        id: slipper.id,
        isAvailable: nextAvailable,
      });

      if (!result.ok) {
        setSlippers((prev) =>
          prev.map((item) =>
            item.id === slipper.id
              ? { ...item, isAvailable: slipper.isAvailable }
              : item
          )
        );
        setErrorMessage(result.error);
        return;
      }

      router.refresh();
    } catch {
      setSlippers((prev) =>
        prev.map((item) =>
          item.id === slipper.id
            ? { ...item, isAvailable: slipper.isAvailable }
            : item
        )
      );
      setErrorMessage("Could not update Slipper availability. Please try again.");
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete(slipper: Slipper) {
    setErrorMessage(null);
    setDeletingId(slipper.id);

    try {
      const result = await deleteSlipperAction({ id: slipper.id });

      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }

      setSlippers((prev) => prev.filter((item) => item.id !== slipper.id));
      setConfirmDeleteId(null);
      router.refresh();
    } catch {
      setErrorMessage("Could not delete Slipper. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section aria-label="Slipper inventory" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#1F1915]">
            Slipper Inventory
          </h1>
          <p className="text-xs text-[#6B5B50]">
            {slippers.length} {slippers.length === 1 ? "Slipper" : "Slippers"} in catalogue
          </p>
        </div>

        <Link
          href="/admin/slippers/new"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#1F1915] px-4 py-2 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-[#3A2F28] sm:text-sm"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Slipper</span>
        </Link>
      </div>

      <div className="space-y-3 rounded-2xl border border-[#E5DDD2] bg-white/70 p-3 sm:p-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B5B50]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search Slippers by name or slug..."
            aria-label="Search Slippers"
            className="w-full rounded-xl border border-[#E5DDD2] bg-[#FAF7F2] py-2.5 pr-3 pl-9 text-sm text-[#1F1915] placeholder:text-[#8C7A6B] focus:border-[#8C5A3C] focus:outline-none"
          />
        </div>

        <div
          role="group"
          aria-label="Filter by Section"
          className="flex flex-wrap items-center gap-1.5"
        >
          {SECTION_FILTERS.map((filter) => {
            const active = sectionFilter === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                aria-pressed={active}
                onClick={() => setSectionFilter(filter.value)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#1F1915] text-[#FAF7F2]"
                    : "border border-[#E5DDD2] bg-[#FAF7F2] text-[#6B5B50] hover:border-[#8C5A3C]/50 hover:text-[#1F1915]"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-2xl border border-[#B44C3A]/30 bg-[#FBECE9] px-4 py-3 text-sm text-[#8B2E1E]"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Dismiss error"
            className="shrink-0 rounded-full p-1 text-[#8B2E1E] hover:bg-[#B44C3A]/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {filteredSlippers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5DDD2] bg-white/50 px-4 py-10 text-center">
          <p className="text-sm font-medium text-[#1F1915]">
            {slippers.length === 0
              ? "No Slippers in your catalogue yet."
              : "No Slippers match your current search or Section filter."}
          </p>
          {(searchQuery || sectionFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSectionFilter("all");
              }}
              className="mt-3 inline-flex items-center rounded-full border border-[#E5DDD2] bg-[#FAF7F2] px-4 py-1.5 text-xs font-medium text-[#1F1915] hover:border-[#8C5A3C]/60"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filteredSlippers.map((slipper) => {
            const cover = getCoverImage(slipper);
            const isToggling = togglingId === slipper.id;
            const isConfirmingDelete = confirmDeleteId === slipper.id;
            const isDeleting = deletingId === slipper.id;

            return (
              <li
                key={slipper.id}
                data-testid={`slipper-card-${slipper.id}`}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E5DDD2] bg-white/85 p-3.5 shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <div className="relative h-18 w-18 shrink-0 overflow-hidden rounded-xl border border-[#E5DDD2] bg-[#F3ECE2]">
                    {cover ? (
                      <Image
                        src={cover.url}
                        alt={slipper.name}
                        fill
                        sizes="72px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-medium text-[#8C7A6B]">
                        No photo
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="truncate font-display text-base font-semibold text-[#1F1915]">
                        {slipper.name}
                      </h2>
                      <span className="shrink-0 rounded-full border border-[#E5DDD2] bg-[#F3ECE2]/70 px-2.5 py-0.5 text-[11px] font-medium text-[#6B5B50]">
                        {SECTION_LABELS[slipper.section]}
                      </span>
                    </div>

                    <p className="truncate text-xs text-[#8C7A6B]">
                      /{slipper.slug}
                    </p>

                    <p className="text-xs font-medium text-[#6B5B50]">
                      {formatVariantSummary(slipper)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5DDD2]/70 pt-2.5">
                  <button
                    type="button"
                    aria-pressed={slipper.isAvailable}
                    disabled={isToggling}
                    onClick={() => handleToggleAvailability(slipper)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                      slipper.isAvailable
                        ? "bg-[#E6EFE8] text-[#264D34] hover:bg-[#D5E5D9]"
                        : "bg-[#F3ECE2] text-[#6B5B50] hover:bg-[#E5DDD2]"
                    }`}
                  >
                    {slipper.isAvailable ? "Available" : "Out of Stock"}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/admin/slippers/${slipper.id}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5DDD2] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#1F1915] transition-colors hover:border-[#8C5A3C]/60"
                    >
                      <Pencil className="h-3.5 w-3.5 text-[#8C5A3C]" aria-hidden="true" />
                      <span>Edit</span>
                    </Link>

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleDelete(slipper)}
                          className="rounded-full bg-[#B44C3A] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#963C2D] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isDeleting ? "Deleting..." : "Confirm"}
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-full border border-[#E5DDD2] bg-[#FAF7F2] px-2.5 py-1.5 text-xs font-medium text-[#6B5B50] hover:text-[#1F1915] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(slipper.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E5DDD2] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#8B2E1E] transition-colors hover:border-[#B44C3A]/50 hover:bg-[#FBECE9]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
