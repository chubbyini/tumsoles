"use client";

import { ArrowLeft, Check, Plus, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState, type FormEvent } from "react";
import { createColourAction, saveSlipperAction } from "@/app/admin/actions";
import {
  MultiImageUploader,
  type UploadedSlipperImage,
} from "@/components/admin/multi-image-uploader";
import type { Colour, Section, Slipper } from "@/domain/types";
import { slugifySlipperName } from "@/domain/validation";

export interface SlipperFormProps {
  initialSlipper?: Slipper | null;
  availableColours: Colour[];
}

const SECTION_OPTIONS: ReadonlyArray<{ value: Section; label: string }> = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "unisex", label: "Unisex" },
];

const EU_PRESET_SIZES = [
  "37",
  "38",
  "39",
  "40",
  "41",
  "42",
  "43",
  "44",
  "45",
  "46",
] as const;

function toUploadedImages(slipper?: Slipper | null): UploadedSlipperImage[] {
  if (!slipper) return [];
  return slipper.images.map((image) => ({
    id: image.id,
    storagePath: image.storagePath,
    url: image.url,
    isCover: image.isCover,
    sortOrder: image.sortOrder,
  }));
}

/**
 * Mobile-first (360px–430px) Vendor Slipper create and edit form.
 */
export function SlipperForm({
  initialSlipper,
  availableColours,
}: SlipperFormProps) {
  const router = useRouter();
  const baseId = useId();
  const isEditing = Boolean(initialSlipper);

  const [name, setName] = useState(initialSlipper?.name ?? "");
  const [slug, setSlug] = useState(initialSlipper?.slug ?? "");
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(isEditing);
  const [section, setSection] = useState<Section>(
    initialSlipper?.section ?? "unisex"
  );
  const [isAvailable, setIsAvailable] = useState(
    initialSlipper?.isAvailable ?? true
  );
  const [featured, setFeatured] = useState(initialSlipper?.featured ?? false);
  const [description, setDescription] = useState(
    initialSlipper?.description ?? ""
  );
  const [highlights, setHighlights] = useState<string[]>(
    initialSlipper?.highlights ?? []
  );
  const [highlightDraft, setHighlightDraft] = useState("");
  const [images, setImages] = useState<UploadedSlipperImage[]>(() =>
    toUploadedImages(initialSlipper)
  );

  const [coloursList, setColoursList] = useState<Colour[]>(availableColours);
  const [prevAvailableColours, setPrevAvailableColours] =
    useState<Colour[]>(availableColours);
  if (availableColours !== prevAvailableColours) {
    setPrevAvailableColours(availableColours);
    setColoursList(availableColours);
  }

  const [selectedColourIds, setSelectedColourIds] = useState<string[]>(() =>
    initialSlipper ? initialSlipper.colours.map((colour) => colour.id) : []
  );

  const [isNewColourOpen, setIsNewColourOpen] = useState(false);
  const [newColourName, setNewColourName] = useState("");
  const [newColourHex, setNewColourHex] = useState("#8C5A3C");
  const [isCreatingColour, setIsCreatingColour] = useState(false);
  const [colourError, setColourError] = useState<string | null>(null);

  const [selectedSizes, setSelectedSizes] = useState<string[]>(
    initialSlipper?.sizes ?? []
  );
  const [customSizeDraft, setCustomSizeDraft] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const customSizes = useMemo(
    () =>
      selectedSizes.filter(
        (size) =>
          !(EU_PRESET_SIZES as readonly string[]).includes(size)
      ),
    [selectedSizes]
  );

  function handleNameChange(nextName: string) {
    setName(nextName);
    if (!isSlugManuallyEdited) {
      setSlug(slugifySlipperName(nextName));
    }
  }

  function handleSlugChange(nextSlug: string) {
    setIsSlugManuallyEdited(true);
    setSlug(nextSlug);
  }

  function handleAddHighlight() {
    const trimmed = highlightDraft.trim();
    if (!trimmed) return;
    if (!highlights.includes(trimmed)) {
      setHighlights((prev) => [...prev, trimmed]);
    }
    setHighlightDraft("");
  }

  function handleRemoveHighlight(target: string) {
    setHighlights((prev) => prev.filter((item) => item !== target));
  }

  function handleToggleColour(colourId: string) {
    setSelectedColourIds((prev) =>
      prev.includes(colourId)
        ? prev.filter((id) => id !== colourId)
        : [...prev, colourId]
    );
  }

  async function handleCreateColour() {
    setColourError(null);
    const trimmedName = newColourName.trim();
    const trimmedHex = newColourHex.trim();

    if (!trimmedName) {
      setColourError("Colour name is required.");
      return;
    }

    setIsCreatingColour(true);
    try {
      const result = await createColourAction({
        name: trimmedName,
        hex: trimmedHex,
      });

      if (!result.ok) {
        setColourError(result.error);
        return;
      }

      const created = result.data;
      setColoursList((prev) =>
        prev.some((c) => c.id === created.id) ? prev : [...prev, created]
      );
      setSelectedColourIds((prev) =>
        prev.includes(created.id) ? prev : [...prev, created.id]
      );
      setNewColourName("");
      setNewColourHex("#8C5A3C");
      setIsNewColourOpen(false);
    } catch (error) {
      setColourError(
        error instanceof Error ? error.message : "Failed to create Colour."
      );
    } finally {
      setIsCreatingColour(false);
    }
  }

  function handleToggleSize(size: string) {
    setSelectedSizes((prev) =>
      prev.includes(size)
        ? prev.filter((item) => item !== size)
        : [...prev, size]
    );
  }

  function handleAddCustomSize() {
    const trimmed = customSizeDraft.trim();
    if (!trimmed) return;
    if (!selectedSizes.includes(trimmed)) {
      setSelectedSizes((prev) => [...prev, trimmed]);
    }
    setCustomSizeDraft("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    try {
      const result = await saveSlipperAction({
        ...(initialSlipper ? { id: initialSlipper.id } : {}),
        name,
        slug,
        section,
        description,
        highlights,
        isAvailable,
        featured,
        colourIds: selectedColourIds,
        sizes: selectedSizes,
        images: images.map(({ storagePath, url, isCover, sortOrder }) => ({
          storagePath,
          url,
          isCover,
          sortOrder,
        })),
      });

      if (!result.ok) {
        setFormError(result.error);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Failed to save Slipper."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const nameId = `${baseId}-name`;
  const slugId = `${baseId}-slug`;
  const descriptionId = `${baseId}-description`;
  const highlightInputId = `${baseId}-highlight`;
  const colourNameId = `${baseId}-colour-name`;
  const colourHexId = `${baseId}-colour-hex`;
  const customSizeId = `${baseId}-custom-size`;

  return (
    <form onSubmit={handleSubmit} className="space-y-5 pb-10">
      <div className="flex items-center justify-between gap-3">
        <div>
          <Link
            href="/admin"
            className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-[#6E5C4F] transition hover:text-[#2D221B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Inventory</span>
          </Link>
          <h1 className="mt-1 text-xl font-semibold text-[#2D221B]">
            {isEditing ? "Edit Slipper" : "New Slipper"}
          </h1>
        </div>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {formError}
        </div>
      )}

      {/* Identity & Section */}
      <section className="space-y-4 rounded-2xl border border-[#E6DDD1] bg-[#FFFDF9] p-4 shadow-sm">
        <div>
          <label
            htmlFor={nameId}
            className="block text-sm font-semibold text-[#2D221B]"
          >
            Slipper Name
          </label>
          <input
            id={nameId}
            type="text"
            value={name}
            onChange={(event) => handleNameChange(event.target.value)}
            placeholder="e.g. Akoka Slide"
            className="mt-1.5 w-full rounded-xl border border-[#D8CBB9] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2D221B] placeholder:text-[#8C7A6B] focus:border-[#9A5B25] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={slugId}
            className="block text-sm font-semibold text-[#2D221B]"
          >
            Slug
          </label>
          <input
            id={slugId}
            type="text"
            value={slug}
            onChange={(event) => handleSlugChange(event.target.value)}
            placeholder="akoka-slide"
            className="mt-1.5 w-full rounded-xl border border-[#D8CBB9] bg-[#FAF7F2] px-3.5 py-2.5 font-mono text-sm text-[#2D221B] placeholder:text-[#8C7A6B] focus:border-[#9A5B25] focus:outline-none"
          />
          <p className="mt-1 text-xs text-[#6E5C4F]">
            Auto-generated from Name until you edit it manually.
          </p>
        </div>

        <div>
          <span className="block text-sm font-semibold text-[#2D221B]">
            Section
          </span>
          <div
            role="radiogroup"
            aria-label="Section"
            className="mt-2 grid grid-cols-3 gap-2"
          >
            {SECTION_OPTIONS.map((option) => {
              const checked = section === option.value;
              return (
                <label
                  key={option.value}
                  className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-3 py-2 text-sm font-medium transition ${
                    checked
                      ? "border-[#2D221B] bg-[#2D221B] text-[#FAF7F2]"
                      : "border-[#D8CBB9] bg-[#FAF7F2] text-[#2D221B] hover:bg-[#EFE7DC]"
                  }`}
                >
                  <input
                    type="radio"
                    name="section"
                    value={option.value}
                    checked={checked}
                    onChange={() => setSection(option.value)}
                    className="sr-only"
                  />
                  <span>{option.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
          <button
            type="button"
            role="switch"
            aria-checked={isAvailable}
            onClick={() => setIsAvailable((prev) => !prev)}
            className={`flex min-h-11 items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
              isAvailable
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-[#D8CBB9] bg-[#FAF7F2] text-[#6E5C4F]"
            }`}
          >
            <span>{isAvailable ? "Available" : "Out of Stock"}</span>
            <span
              className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition ${
                isAvailable ? "bg-emerald-600 justify-end" : "bg-[#C9BBA8] justify-start"
              }`}
            >
              <span className="h-4 w-4 rounded-full bg-white shadow-sm" />
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={featured}
            onClick={() => setFeatured((prev) => !prev)}
            className={`flex min-h-11 items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
              featured
                ? "border-[#9A5B25]/40 bg-[#9A5B25]/10 text-[#2D221B]"
                : "border-[#D8CBB9] bg-[#FAF7F2] text-[#6E5C4F]"
            }`}
          >
            <span>Featured</span>
            <span
              className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition ${
                featured ? "bg-[#9A5B25] justify-end" : "bg-[#C9BBA8] justify-start"
              }`}
            >
              <span className="h-4 w-4 rounded-full bg-white shadow-sm" />
            </span>
          </button>
        </div>
      </section>

      {/* Description & Highlights */}
      <section className="space-y-4 rounded-2xl border border-[#E6DDD1] bg-[#FFFDF9] p-4 shadow-sm">
        <div>
          <label
            htmlFor={descriptionId}
            className="block text-sm font-semibold text-[#2D221B]"
          >
            Description
          </label>
          <textarea
            id={descriptionId}
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the leather finish, comfort, and daily wear..."
            className="mt-1.5 w-full rounded-xl border border-[#D8CBB9] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2D221B] placeholder:text-[#8C7A6B] focus:border-[#9A5B25] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={highlightInputId}
            className="block text-sm font-semibold text-[#2D221B]"
          >
            Add Highlight
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id={highlightInputId}
              type="text"
              value={highlightDraft}
              onChange={(event) => setHighlightDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleAddHighlight();
                }
              }}
              placeholder="e.g. Handcrafted leather strap"
              className="min-w-0 flex-1 rounded-xl border border-[#D8CBB9] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2D221B] placeholder:text-[#8C7A6B] focus:border-[#9A5B25] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddHighlight}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-[#D8CBB9] bg-[#FAF7F2] px-4 py-2 text-sm font-medium text-[#2D221B] transition hover:bg-[#EFE7DC]"
            >
              Add Highlight
            </button>
          </div>

          {highlights.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D8CBB9] bg-[#FAF7F2] px-3 py-1 text-xs font-medium text-[#2D221B]"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveHighlight(item)}
                    aria-label={`Remove ${item}`}
                    className="rounded-full p-0.5 text-[#6E5C4F] hover:bg-[#E6DDD1] hover:text-[#2D221B]"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Photos */}
      <MultiImageUploader
        images={images}
        onChange={setImages}
        folderSlug={slug || "slippers"}
      />

      {/* Shared Canonical Colours */}
      <section className="space-y-3 rounded-2xl border border-[#E6DDD1] bg-[#FFFDF9] p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#2D221B]">Colours</h2>
            <p className="text-xs text-[#6E5C4F]">
              Select shared Colours for Couple Set matching.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setColourError(null);
              setIsNewColourOpen((prev) => !prev);
            }}
            className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-[#D8CBB9] bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#2D221B] transition hover:bg-[#EFE7DC]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>+ New Colour</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {coloursList.map((colour) => {
            const isSelected = selectedColourIds.includes(colour.id);
            return (
              <button
                key={colour.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleToggleColour(colour.id)}
                className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  isSelected
                    ? "border-[#2D221B] bg-[#2D221B] text-[#FAF7F2]"
                    : "border-[#D8CBB9] bg-[#FAF7F2] text-[#2D221B] hover:bg-[#EFE7DC]"
                }`}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border border-black/15"
                  style={{ backgroundColor: colour.hex }}
                  aria-hidden="true"
                />
                <span>{colour.name}</span>
                {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        {isNewColourOpen && (
          <div className="space-y-3 rounded-xl border border-[#D8CBB9] bg-[#FAF7F2] p-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={colourNameId}
                  className="block text-xs font-semibold text-[#2D221B]"
                >
                  Colour Name
                </label>
                <input
                  id={colourNameId}
                  type="text"
                  value={newColourName}
                  onChange={(event) => setNewColourName(event.target.value)}
                  placeholder="e.g. Terracotta"
                  className="mt-1 w-full rounded-xl border border-[#D8CBB9] bg-[#FFFDF9] px-3 py-2 text-sm text-[#2D221B] focus:border-[#9A5B25] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor={colourHexId}
                  className="block text-xs font-semibold text-[#2D221B]"
                >
                  Hex Code
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Pick colour swatch"
                    value={
                      /^#[0-9A-Fa-f]{6}$/.test(newColourHex)
                        ? newColourHex
                        : "#8C5A3C"
                    }
                    onChange={(event) =>
                      setNewColourHex(event.target.value.toUpperCase())
                    }
                    className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-[#D8CBB9] bg-[#FFFDF9] p-1"
                  />
                  <input
                    id={colourHexId}
                    type="text"
                    value={newColourHex}
                    onChange={(event) => setNewColourHex(event.target.value)}
                    placeholder="#8C5A3C"
                    className="min-w-0 flex-1 rounded-xl border border-[#D8CBB9] bg-[#FFFDF9] px-3 py-2 font-mono text-sm text-[#2D221B] focus:border-[#9A5B25] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {colourError && (
              <p
                role="alert"
                className="text-xs font-medium text-red-700"
              >
                {colourError}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsNewColourOpen(false)}
                className="min-h-9 rounded-xl border border-[#D8CBB9] bg-[#FFFDF9] px-3 py-1.5 text-xs font-medium text-[#2D221B] hover:bg-[#EFE7DC]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isCreatingColour}
                onClick={handleCreateColour}
                className="min-h-9 rounded-xl bg-[#9A5B25] px-3.5 py-1.5 text-xs font-semibold text-[#FAF7F2] transition hover:bg-[#824B1D] disabled:opacity-50"
              >
                {isCreatingColour ? "Creating..." : "Create Colour"}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Sizes */}
      <section className="space-y-3 rounded-2xl border border-[#E6DDD1] bg-[#FFFDF9] p-4 shadow-sm">
        <div>
          <h2 className="text-sm font-semibold text-[#2D221B]">EU Sizes</h2>
          <p className="text-xs text-[#6E5C4F]">
            Tap preset EU 37–46 sizes or add a custom size.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {EU_PRESET_SIZES.map((size) => {
            const isSelected = selectedSizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleToggleSize(size)}
                className={`min-h-11 min-w-11 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                  isSelected
                    ? "border-[#2D221B] bg-[#2D221B] text-[#FAF7F2]"
                    : "border-[#D8CBB9] bg-[#FAF7F2] text-[#2D221B] hover:bg-[#EFE7DC]"
                }`}
              >
                {size}
              </button>
            );
          })}

          {customSizes.map((size) => (
            <button
              key={size}
              type="button"
              aria-pressed={true}
              onClick={() => handleToggleSize(size)}
              className="min-h-11 min-w-11 rounded-xl border border-[#9A5B25] bg-[#9A5B25] px-3 py-2 text-sm font-semibold text-[#FAF7F2] transition hover:bg-[#824B1D]"
            >
              {size}
            </button>
          ))}
        </div>

        <div>
          <label
            htmlFor={customSizeId}
            className="block text-xs font-semibold text-[#2D221B]"
          >
            Custom Size
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id={customSizeId}
              type="text"
              value={customSizeDraft}
              onChange={(event) => setCustomSizeDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleAddCustomSize();
                }
              }}
              placeholder="e.g. 47"
              className="min-w-0 flex-1 rounded-xl border border-[#D8CBB9] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2D221B] placeholder:text-[#8C7A6B] focus:border-[#9A5B25] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddCustomSize}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-[#D8CBB9] bg-[#FAF7F2] px-4 py-2 text-sm font-medium text-[#2D221B] transition hover:bg-[#EFE7DC]"
            >
              Add Size
            </button>
          </div>
        </div>
      </section>

      <div className="pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-[#2D221B] px-5 py-3 text-sm font-semibold text-[#FAF7F2] shadow-sm transition hover:bg-[#3F3128] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? "Saving..."
            : isEditing
              ? "Save Changes"
              : "Create Slipper"}
        </button>
      </div>
    </form>
  );
}
