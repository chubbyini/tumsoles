"use client";

import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  createColourAction,
  deleteColourAction,
  updateColourAction,
} from "@/app/admin/actions";
import type { Colour } from "@/domain/types";

export interface ColourManagerProps {
  initialColours: Colour[];
}

const DEFAULT_HEX = "#8C5A3C";
const HEX_PATTERN = /^#[0-9A-Fa-f]{6}$/;

function toPickerValue(hex: string): string {
  return HEX_PATTERN.test(hex.trim()) ? hex.trim() : DEFAULT_HEX;
}

/**
 * Mobile-first (360px–430px) shared Colour CRUD manager for the Vendor CMS.
 * Supports adding a Colour, inline editing, and deleting with in-use protection.
 */
export function ColourManager({ initialColours }: ColourManagerProps) {
  const router = useRouter();
  const [colours, setColours] = useState<Colour[]>(initialColours);
  const [prevInitialColours, setPrevInitialColours] =
    useState<Colour[]>(initialColours);

  const [newName, setNewName] = useState("");
  const [newHex, setNewHex] = useState(DEFAULT_HEX);
  const [isCreating, setIsCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editHex, setEditHex] = useState(DEFAULT_HEX);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (initialColours !== prevInitialColours) {
    setPrevInitialColours(initialColours);
    setColours(initialColours);
  }

  async function handleAddColour(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsCreating(true);

    try {
      const result = await createColourAction({
        name: newName,
        hex: newHex,
      });

      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }

      setColours((prev) => [...prev, result.data]);
      setNewName("");
      setNewHex(DEFAULT_HEX);
      router.refresh();
    } catch {
      setErrorMessage("Unable to add Colour. Please try again.");
    } finally {
      setIsCreating(false);
    }
  }

  function startEdit(colour: Colour) {
    setErrorMessage(null);
    setEditingId(colour.id);
    setEditName(colour.name);
    setEditHex(colour.hex);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditName("");
    setEditHex(DEFAULT_HEX);
  }

  async function handleSaveEdit(id: string) {
    setErrorMessage(null);
    setIsSavingEdit(true);

    try {
      const result = await updateColourAction({
        id,
        name: editName,
        hex: editHex,
      });

      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }

      setColours((prev) =>
        prev.map((item) => (item.id === id ? result.data : item))
      );
      setEditingId(null);
      router.refresh();
    } catch {
      setErrorMessage("Unable to update Colour. Please try again.");
    } finally {
      setIsSavingEdit(false);
    }
  }

  async function handleDelete(colour: Colour) {
    setErrorMessage(null);
    setDeletingId(colour.id);

    try {
      const result = await deleteColourAction({ id: colour.id });
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }

      setColours((prev) => prev.filter((item) => item.id !== colour.id));
      if (editingId === colour.id) {
        setEditingId(null);
      }
      router.refresh();
    } catch {
      setErrorMessage("Unable to delete Colour. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#1F1915]">
          Shared Colours
        </h1>
        <p className="text-sm text-[#6B5B50]">
          Manage canonical leather shades shared across Slippers and Couple Sets.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-[#B42318]/30 bg-[#FEF3F2] px-4 py-3 text-sm text-[#912018]"
        >
          {errorMessage}
        </div>
      )}

      <form
        onSubmit={handleAddColour}
        className="rounded-2xl border border-[#E5DDD2] bg-[#FAF7F2] p-4 shadow-sm sm:p-5"
      >
        <h2 className="text-sm font-semibold text-[#1F1915]">Add Colour</h2>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
          <div>
            <label
              htmlFor="new-colour-name"
              className="block text-xs font-medium text-[#6B5B50]"
            >
              Colour Name
            </label>
            <input
              id="new-colour-name"
              type="text"
              required
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              placeholder="e.g. Chestnut"
              className="mt-1.5 w-full rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-sm text-[#1F1915] placeholder:text-[#6B5B50]/60 focus:border-[#8C5A3C] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="new-colour-hex"
              className="block text-xs font-medium text-[#6B5B50]"
            >
              Hex Code
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="color"
                aria-label="Pick Colour swatch"
                value={toPickerValue(newHex)}
                onChange={(event) => setNewHex(event.target.value.toUpperCase())}
                className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-[#E5DDD2] bg-white p-0.5"
              />
              <input
                id="new-colour-hex"
                type="text"
                required
                value={newHex}
                onChange={(event) => setNewHex(event.target.value)}
                placeholder="#8C5A3C"
                className="w-28 rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 font-mono text-sm text-[#1F1915] uppercase focus:border-[#8C5A3C] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isCreating}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-[#1F1915] px-5 py-2 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#3B2820] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{isCreating ? "Adding..." : "Add Colour"}</span>
          </button>
        </div>
      </form>

      {colours.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5DDD2] bg-[#F3ECE2]/40 px-4 py-10 text-center text-sm text-[#6B5B50]">
          No Colours added yet. Add your first leather shade above.
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {colours.map((colour) => {
            const isEditing = editingId === colour.id;
            const isDeleting = deletingId === colour.id;

            return (
              <li
                key={colour.id}
                data-testid={`colour-card-${colour.id}`}
                className="rounded-2xl border border-[#E5DDD2] bg-[#FAF7F2] p-4 shadow-sm"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor={`edit-colour-name-${colour.id}`}
                        className="block text-xs font-medium text-[#6B5B50]"
                      >
                        Edit Colour Name
                      </label>
                      <input
                        id={`edit-colour-name-${colour.id}`}
                        type="text"
                        value={editName}
                        onChange={(event) => setEditName(event.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-sm text-[#1F1915] focus:border-[#8C5A3C] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`edit-colour-hex-${colour.id}`}
                        className="block text-xs font-medium text-[#6B5B50]"
                      >
                        Edit Hex Code
                      </label>
                      <div className="mt-1 flex items-center gap-2">
                        <input
                          type="color"
                          aria-label={`Pick swatch for ${colour.name}`}
                          value={toPickerValue(editHex)}
                          onChange={(event) =>
                            setEditHex(event.target.value.toUpperCase())
                          }
                          className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-[#E5DDD2] bg-white p-0.5"
                        />
                        <input
                          id={`edit-colour-hex-${colour.id}`}
                          type="text"
                          value={editHex}
                          onChange={(event) => setEditHex(event.target.value)}
                          className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 font-mono text-sm text-[#1F1915] uppercase focus:border-[#8C5A3C] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={cancelEdit}
                        disabled={isSavingEdit}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E5DDD2] px-3 py-1.5 text-xs font-medium text-[#6B5B50] hover:text-[#1F1915]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Cancel</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(colour.id)}
                        disabled={isSavingEdit}
                        className="inline-flex items-center gap-1 rounded-full bg-[#1F1915] px-3.5 py-1.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#3B2820] disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isSavingEdit ? "Saving..." : "Save"}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="h-10 w-10 shrink-0 rounded-full border border-[#1F1915]/15 shadow-inner"
                        style={{ backgroundColor: colour.hex }}
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#1F1915]">
                          {colour.name}
                        </p>
                        <p className="font-mono text-xs text-[#6B5B50] uppercase">
                          {colour.hex}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(colour)}
                        aria-label={`Edit ${colour.name}`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E5DDD2] bg-[#F3ECE2]/50 px-3 py-1.5 text-xs font-medium text-[#1F1915] transition-colors hover:border-[#8C5A3C]/60"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(colour)}
                        disabled={isDeleting}
                        aria-label={`Delete ${colour.name}`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E5DDD2] bg-white px-3 py-1.5 text-xs font-medium text-[#912018] transition-colors hover:border-[#B42318]/40 hover:bg-[#FEF3F2] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isDeleting ? "Deleting..." : "Delete"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
