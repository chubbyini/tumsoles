import { z } from "zod";
import type { BagItem, CoupleSetPartner } from "@/domain/types";
import { bagItemSchema } from "@/domain/validation";

const BAG_STORAGE_VERSION = 1 as const;

const storedBagSchema = z.strictObject({
  version: z.literal(BAG_STORAGE_VERSION).optional(),
  items: z.array(bagItemSchema),
});

/**
 * Shopper's working Bag state holding Single Items and Couple Sets.
 */
export type BagState = {
  items: BagItem[];
};

/**
 * Reducer actions supported by the Tumssoles Bag state machine.
 */
export type BagAction =
  | { type: "ADD_ITEM"; item: BagItem }
  | { type: "UPDATE_QTY"; id: string; quantity: number }
  | { type: "REMOVE_ITEM"; id: string }
  | { type: "CLEAR_BAG" }
  | { type: "HYDRATE"; state: BagState };

function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) {
    return 1;
  }
  return Math.max(1, Math.floor(quantity));
}

function isSamePartner(a: CoupleSetPartner, b: CoupleSetPartner): boolean {
  return (
    a.slipperId === b.slipperId &&
    a.colourId === b.colourId &&
    a.size === b.size
  );
}

function isSameBagConfiguration(a: BagItem, b: BagItem): boolean {
  if (a.kind === "single" && b.kind === "single") {
    return (
      a.slipperId === b.slipperId &&
      a.colourId === b.colourId &&
      a.size === b.size
    );
  }
  if (a.kind === "couple-set" && b.kind === "couple-set") {
    return (
      isSamePartner(a.partner1, b.partner1) &&
      isSamePartner(a.partner2, b.partner2)
    );
  }
  return false;
}

function cloneBagItem(item: BagItem, quantity: number): BagItem {
  if (item.kind === "single") {
    return { ...item, quantity };
  }
  return {
    ...item,
    partner1: { ...item.partner1 },
    partner2: { ...item.partner2 },
    quantity,
  };
}

/**
 * Pure reducer managing Single Items and Couple Sets in the shopper's Bag.
 * Merges identical configurations on ADD_ITEM and clamps quantities to >= 1.
 */
export function bagReducer(state: BagState, action: BagAction): BagState {
  switch (action.type) {
    case "ADD_ITEM": {
      const incomingQty = clampQuantity(action.item.quantity);
      const matchIndex = state.items.findIndex((existing) =>
        isSameBagConfiguration(existing, action.item)
      );

      if (matchIndex !== -1) {
        const items = state.items.map((existing, index) =>
          index === matchIndex
            ? cloneBagItem(
                existing,
                clampQuantity(existing.quantity) + incomingQty
              )
            : existing
        );
        return { items };
      }

      return {
        items: [...state.items, cloneBagItem(action.item, incomingQty)],
      };
    }

    case "UPDATE_QTY": {
      const hasTarget = state.items.some((item) => item.id === action.id);
      if (!hasTarget) {
        return state;
      }

      const nextQty = clampQuantity(action.quantity);
      return {
        items: state.items.map((item) =>
          item.id === action.id ? cloneBagItem(item, nextQty) : item
        ),
      };
    }

    case "REMOVE_ITEM": {
      const nextItems = state.items.filter((item) => item.id !== action.id);
      if (nextItems.length === state.items.length) {
        return state;
      }
      return { items: nextItems };
    }

    case "CLEAR_BAG": {
      return state.items.length === 0 ? state : { items: [] };
    }

    case "HYDRATE": {
      return {
        items: action.state.items.map((item) =>
          cloneBagItem(item, clampQuantity(item.quantity))
        ),
      };
    }
  }
}

/**
 * Serializes BagState into a versioned JSON payload for localStorage persistence.
 */
export function serializeBag(state: BagState): string {
  return JSON.stringify({
    version: BAG_STORAGE_VERSION,
    items: state.items,
  });
}

/**
 * Safely parses and validates serialized Bag JSON from localStorage.
 * Never throws; returns `{ items: [] }` on null, malformed, or stale payloads.
 */
export function deserializeBag(raw: string | null): BagState {
  if (!raw || !raw.trim()) {
    return { items: [] };
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    const result = storedBagSchema.safeParse(parsed);
    if (!result.success) {
      return { items: [] };
    }
    return { items: result.data.items };
  } catch {
    return { items: [] };
  }
}

/**
 * Returns total unit/set count across all Bag entries (`sum(item.quantity)`).
 */
export function countBagUnits(state: BagState): number {
  return state.items.reduce(
    (total, item) =>
      total +
      (Number.isFinite(item.quantity)
        ? Math.max(0, Math.floor(item.quantity))
        : 0),
    0
  );
}
