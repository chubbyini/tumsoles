import { describe, expect, it } from "vitest";
import {
  bagReducer,
  countBagUnits,
  deserializeBag,
  serializeBag,
  type BagState,
} from "@/domain/bag";
import type { CoupleSetBagItem, SingleBagItem } from "@/domain/types";

function makeSingleItem(overrides: Partial<SingleBagItem> = {}): SingleBagItem {
  return {
    kind: "single",
    id: "single-1",
    slipperId: "slipper-akoka",
    slipperName: "Akoka Weave",
    slipperSlug: "akoka-weave",
    section: "male",
    colourId: "col-espresso",
    colourName: "Espresso",
    colourHex: "#3B281E",
    size: "42",
    quantity: 1,
    imageUrl: "/images/akoka-weave.png",
    ...overrides,
  };
}

function makeCoupleSetItem(overrides: Partial<CoupleSetBagItem> = {}): CoupleSetBagItem {
  return {
    kind: "couple-set",
    id: "couple-1",
    partner1: {
      slipperId: "slipper-akoka",
      slipperName: "Akoka Weave",
      slipperSlug: "akoka-weave",
      section: "male",
      colourId: "col-espresso",
      colourName: "Espresso",
      colourHex: "#3B281E",
      size: "43",
      imageUrl: "/images/akoka-weave.png",
    },
    partner2: {
      slipperId: "slipper-lekki",
      slipperName: "Lekki Strap",
      slipperSlug: "lekki-strap",
      section: "female",
      colourId: "col-espresso",
      colourName: "Espresso",
      colourHex: "#3B281E",
      size: "39",
      imageUrl: "/images/lekki-strap.png",
    },
    quantity: 1,
    ...overrides,
  };
}

describe("bagReducer", () => {
  it("appends a new Single Item and merges identical Single Items by slipperId + colourId + size", () => {
    const initial: BagState = { items: [] };
    const first = makeSingleItem({ id: "entry-1", quantity: 2 });
    const duplicate = makeSingleItem({ id: "entry-2", quantity: 3 });

    const afterFirst = bagReducer(initial, { type: "ADD_ITEM", item: first });
    expect(afterFirst.items).toHaveLength(1);
    expect(afterFirst.items[0]).toEqual(first);

    const afterMerge = bagReducer(afterFirst, { type: "ADD_ITEM", item: duplicate });
    expect(afterMerge.items).toHaveLength(1);
    expect(afterMerge.items[0]).toMatchObject({
      id: "entry-1",
      quantity: 5,
    });
    // Ensures input state was not mutated
    expect(afterFirst.items[0].quantity).toBe(2);
  });

  it("keeps Single Items separate when size, colourId, or slipperId differs", () => {
    const initial: BagState = {
      items: [makeSingleItem({ id: "entry-1", size: "42", colourId: "col-espresso" })],
    };

    const differentSize = makeSingleItem({ id: "entry-2", size: "43" });
    const differentColour = makeSingleItem({
      id: "entry-3",
      colourId: "col-sand",
      colourName: "Sand",
      colourHex: "#D6C3A5",
    });
    const differentSlipper = makeSingleItem({
      id: "entry-4",
      slipperId: "slipper-yaba",
      slipperName: "Yaba Slide",
      slipperSlug: "yaba-slide",
    });

    let state = bagReducer(initial, { type: "ADD_ITEM", item: differentSize });
    state = bagReducer(state, { type: "ADD_ITEM", item: differentColour });
    state = bagReducer(state, { type: "ADD_ITEM", item: differentSlipper });

    expect(state.items).toHaveLength(4);
  });

  it("merges identical Couple Sets and separates distinct partner configurations", () => {
    const baseCouple = makeCoupleSetItem({ id: "couple-1", quantity: 1 });
    const duplicateCouple = makeCoupleSetItem({ id: "couple-2", quantity: 2 });
    const differentPartner2Size = makeCoupleSetItem({
      id: "couple-3",
      partner2: {
        ...baseCouple.partner2,
        size: "40",
      },
    });
    const differentPartner1Colour = makeCoupleSetItem({
      id: "couple-4",
      partner1: {
        ...baseCouple.partner1,
        colourId: "col-sand",
        colourName: "Sand",
        colourHex: "#D6C3A5",
      },
    });
    const swappedPartners = makeCoupleSetItem({
      id: "couple-5",
      partner1: baseCouple.partner2,
      partner2: baseCouple.partner1,
    });

    let state: BagState = { items: [] };
    state = bagReducer(state, { type: "ADD_ITEM", item: baseCouple });
    state = bagReducer(state, { type: "ADD_ITEM", item: duplicateCouple });
    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toMatchObject({ id: "couple-1", quantity: 3 });

    state = bagReducer(state, { type: "ADD_ITEM", item: differentPartner2Size });
    state = bagReducer(state, { type: "ADD_ITEM", item: differentPartner1Colour });
    state = bagReducer(state, { type: "ADD_ITEM", item: swappedPartners });
    expect(state.items).toHaveLength(4);
  });

  it("clamps quantities to at least 1 on ADD_ITEM and UPDATE_QTY", () => {
    const addedZero = bagReducer(
      { items: [] },
      { type: "ADD_ITEM", item: makeSingleItem({ id: "s1", quantity: 0 }) }
    );
    expect(addedZero.items[0].quantity).toBe(1);

    const addedNegative = bagReducer(
      { items: [] },
      { type: "ADD_ITEM", item: makeSingleItem({ id: "s2", quantity: -4 }) }
    );
    expect(addedNegative.items[0].quantity).toBe(1);

    const mergedWithZero = bagReducer(addedZero, {
      type: "ADD_ITEM",
      item: makeSingleItem({ id: "s3", quantity: 0 }),
    });
    expect(mergedWithZero.items[0].quantity).toBeGreaterThanOrEqual(1);

    const updatedZero = bagReducer(addedZero, {
      type: "UPDATE_QTY",
      id: "s1",
      quantity: 0,
    });
    expect(updatedZero.items[0].quantity).toBe(1);

    const updatedNegative = bagReducer(addedZero, {
      type: "UPDATE_QTY",
      id: "s1",
      quantity: -10,
    });
    expect(updatedNegative.items[0].quantity).toBe(1);

    const updatedFraction = bagReducer(addedZero, {
      type: "UPDATE_QTY",
      id: "s1",
      quantity: 3.8,
    });
    expect(updatedFraction.items[0].quantity).toBe(3);

    const updatedNaN = bagReducer(addedZero, {
      type: "UPDATE_QTY",
      id: "s1",
      quantity: Number.NaN,
    });
    expect(updatedNaN.items[0].quantity).toBe(1);
  });

  it("removes items by id, clears the Bag, and hydrates state safely", () => {
    const itemA = makeSingleItem({ id: "a", quantity: 1 });
    const itemB = makeCoupleSetItem({ id: "b", quantity: 2 });
    const populated: BagState = { items: [itemA, itemB] };

    const afterRemove = bagReducer(populated, { type: "REMOVE_ITEM", id: "a" });
    expect(afterRemove.items).toEqual([itemB]);

    const afterUnknownRemove = bagReducer(afterRemove, { type: "REMOVE_ITEM", id: "missing" });
    expect(afterUnknownRemove.items).toEqual([itemB]);

    const afterClear = bagReducer(populated, { type: "CLEAR_BAG" });
    expect(afterClear).toEqual({ items: [] });

    const afterHydrate = bagReducer(afterClear, {
      type: "HYDRATE",
      state: { items: [makeSingleItem({ id: "h1", quantity: 0 })] },
    });
    expect(afterHydrate.items).toHaveLength(1);
    expect(afterHydrate.items[0].quantity).toBe(1);
  });
});

describe("countBagUnits", () => {
  it("returns 0 for an empty Bag and sums item.quantity across Single Items and Couple Sets", () => {
    expect(countBagUnits({ items: [] })).toBe(0);

    const state: BagState = {
      items: [
        makeSingleItem({ id: "s1", quantity: 2 }),
        makeCoupleSetItem({ id: "c1", quantity: 3 }),
      ],
    };
    expect(countBagUnits(state)).toBe(5);
  });
});

describe("serializeBag & deserializeBag", () => {
  it("round-trips valid Single Items and Couple Sets", () => {
    const state: BagState = {
      items: [
        makeSingleItem({ id: "s1", quantity: 2 }),
        makeCoupleSetItem({ id: "c1", quantity: 1 }),
      ],
    };

    const raw = serializeBag(state);
    expect(deserializeBag(raw)).toEqual(state);
  });

  it("recovers safely to empty Bag on null, empty, malformed, or wrong-shape JSON without throwing", () => {
    const malformedInputs: Array<string | null> = [
      null,
      "",
      "   ",
      "{not valid json",
      "[]",
      "null",
      "42",
      '"bag"',
      "{}",
      JSON.stringify({ items: "not-an-array" }),
    ];

    for (const raw of malformedInputs) {
      expect(() => deserializeBag(raw)).not.toThrow();
      expect(deserializeBag(raw)).toEqual({ items: [] });
    }
  });

  it("falls back to empty Bag on outdated schema version or corrupted/priced item payloads", () => {
    const outdatedVersion = JSON.stringify({
      version: 99,
      items: [makeSingleItem()],
    });

    const missingFields = JSON.stringify({
      version: 1,
      items: [{ kind: "single", id: "old-1", name: "Old Slipper" }],
    });

    const invalidQuantity = JSON.stringify({
      version: 1,
      items: [makeSingleItem({ quantity: 0 })],
    });

    const unexpectedPriceField = JSON.stringify({
      version: 1,
      items: [{ ...makeSingleItem(), price: 15000 }],
    });

    for (const raw of [outdatedVersion, missingFields, invalidQuantity, unexpectedPriceField]) {
      expect(() => deserializeBag(raw)).not.toThrow();
      expect(deserializeBag(raw)).toEqual({ items: [] });
    }
  });
});
