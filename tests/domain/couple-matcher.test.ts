import { describe, expect, it } from "vitest";
import {
  matchCouplePartners,
  promoteNextCoverImage,
} from "@/domain/couple-matcher";
import type { Colour, Section, Slipper } from "@/domain/types";

const ESPRESSO: Colour = {
  id: "col-espresso",
  name: "Espresso",
  hex: "#3B281E",
  sortOrder: 1,
};

const TAN: Colour = {
  id: "col-tan",
  name: "Warm Tan",
  hex: "#C68B59",
  sortOrder: 2,
};

const OLIVE: Colour = {
  id: "col-olive",
  name: "Olive",
  hex: "#556B2F",
  sortOrder: 3,
};

function makeSlipper(
  overrides: Partial<Slipper> & { id: string; section: Section }
): Slipper {
  return {
    name: `Slipper ${overrides.id}`,
    slug: `slipper-${overrides.id}`,
    description: "Handcrafted palm slipper.",
    highlights: ["Cushioned footbed"],
    isAvailable: true,
    featured: false,
    sortOrder: 0,
    images: [],
    colours: [ESPRESSO],
    sizes: ["39", "40", "41", "42"],
    ...overrides,
  };
}

describe("matchCouplePartners", () => {
  it("matches Male partner 1 to available Female and Unisex slippers in the chosen Colour, putting other opposite-section slippers in fallbackMatches", () => {
    const partner1 = makeSlipper({
      id: "slip-male-1",
      section: "male",
      colours: [ESPRESSO, TAN],
    });
    const maleOther = makeSlipper({
      id: "slip-male-2",
      section: "male",
      colours: [ESPRESSO],
    });
    const femaleExact = makeSlipper({
      id: "slip-female-exact",
      section: "female",
      colours: [ESPRESSO, OLIVE],
    });
    const unisexExact = makeSlipper({
      id: "slip-unisex-exact",
      section: "unisex",
      colours: [ESPRESSO],
    });
    const femaleOtherColour = makeSlipper({
      id: "slip-female-tan",
      section: "female",
      colours: [TAN],
    });
    const unisexOtherColour = makeSlipper({
      id: "slip-unisex-olive",
      section: "unisex",
      colours: [OLIVE],
    });

    const result = matchCouplePartners(partner1, ESPRESSO.id, [
      partner1,
      maleOther,
      femaleExact,
      unisexExact,
      femaleOtherColour,
      unisexOtherColour,
    ]);

    expect(result.exactMatches.map((s) => s.id)).toEqual([
      "slip-female-exact",
      "slip-unisex-exact",
    ]);
    expect(result.fallbackMatches.map((s) => s.id)).toEqual([
      "slip-female-tan",
      "slip-unisex-olive",
    ]);
  });

  it("matches Female partner 1 to available Male and Unisex slippers", () => {
    const partner1 = makeSlipper({
      id: "slip-female-1",
      section: "female",
      colours: [TAN],
    });
    const maleExact = makeSlipper({
      id: "slip-male-exact",
      section: "male",
      colours: [TAN],
    });
    const unisexExact = makeSlipper({
      id: "slip-unisex-exact",
      section: "unisex",
      colours: [TAN],
    });
    const femaleOther = makeSlipper({
      id: "slip-female-2",
      section: "female",
      colours: [TAN],
    });

    const result = matchCouplePartners(partner1, TAN.id, [
      partner1,
      maleExact,
      unisexExact,
      femaleOther,
    ]);

    expect(result.exactMatches.map((s) => s.id)).toEqual([
      "slip-male-exact",
      "slip-unisex-exact",
    ]);
    expect(result.fallbackMatches).toEqual([]);
  });

  it("matches Unisex partner 1 to Male, Female, and other Unisex slippers while excluding partner 1 itself", () => {
    const partner1 = makeSlipper({
      id: "slip-unisex-1",
      section: "unisex",
      colours: [ESPRESSO],
    });
    const maleExact = makeSlipper({
      id: "slip-male-1",
      section: "male",
      colours: [ESPRESSO],
    });
    const femaleExact = makeSlipper({
      id: "slip-female-1",
      section: "female",
      colours: [ESPRESSO],
    });
    const unisexOther = makeSlipper({
      id: "slip-unisex-2",
      section: "unisex",
      colours: [TAN],
    });

    const result = matchCouplePartners(partner1, ESPRESSO.id, [
      partner1,
      maleExact,
      femaleExact,
      unisexOther,
    ]);

    expect(result.exactMatches.map((s) => s.id)).toEqual([
      "slip-male-1",
      "slip-female-1",
    ]);
    expect(result.fallbackMatches.map((s) => s.id)).toEqual(["slip-unisex-2"]);
  });

  it("falls back to all opposite-section available slippers when zero exact Colour matches exist", () => {
    const partner1 = makeSlipper({
      id: "slip-male-1",
      section: "male",
      colours: [OLIVE],
    });
    const femaleTan = makeSlipper({
      id: "slip-female-tan",
      section: "female",
      colours: [TAN],
    });
    const unisexEspresso = makeSlipper({
      id: "slip-unisex-espresso",
      section: "unisex",
      colours: [ESPRESSO],
    });

    const result = matchCouplePartners(partner1, OLIVE.id, [
      partner1,
      femaleTan,
      unisexEspresso,
    ]);

    expect(result.exactMatches).toEqual([]);
    expect(result.fallbackMatches.map((s) => s.id)).toEqual([
      "slip-female-tan",
      "slip-unisex-espresso",
    ]);
  });

  it("falls back to other available slippers excluding partner 1 when no opposite-section slippers are available", () => {
    const partner1 = makeSlipper({
      id: "slip-male-1",
      section: "male",
      colours: [ESPRESSO],
    });
    const maleOther = makeSlipper({
      id: "slip-male-2",
      section: "male",
      colours: [TAN],
    });
    const femaleUnavailable = makeSlipper({
      id: "slip-female-oos",
      section: "female",
      isAvailable: false,
      colours: [ESPRESSO],
    });

    const result = matchCouplePartners(partner1, ESPRESSO.id, [
      partner1,
      maleOther,
      femaleUnavailable,
    ]);

    expect(result.exactMatches).toEqual([]);
    expect(result.fallbackMatches.map((s) => s.id)).toEqual(["slip-male-2"]);
  });

  it("excludes out-of-stock slippers from both exactMatches and fallbackMatches", () => {
    const partner1 = makeSlipper({
      id: "slip-male-1",
      section: "male",
      colours: [ESPRESSO],
    });
    const femaleUnavailableExact = makeSlipper({
      id: "slip-female-oos-exact",
      section: "female",
      isAvailable: false,
      colours: [ESPRESSO],
    });
    const unisexUnavailableFallback = makeSlipper({
      id: "slip-unisex-oos-fallback",
      section: "unisex",
      isAvailable: false,
      colours: [TAN],
    });
    const femaleAvailableFallback = makeSlipper({
      id: "slip-female-avail",
      section: "female",
      isAvailable: true,
      colours: [TAN],
    });

    const result = matchCouplePartners(partner1, ESPRESSO.id, [
      partner1,
      femaleUnavailableExact,
      unisexUnavailableFallback,
      femaleAvailableFallback,
    ]);

    expect(result.exactMatches).toEqual([]);
    expect(result.fallbackMatches.map((s) => s.id)).toEqual([
      "slip-female-avail",
    ]);
  });
});

describe("promoteNextCoverImage", () => {
  it("promotes the remaining image with the lowest sortOrder when the current cover image is removed", () => {
    const images = [
      { id: "img-cover", isCover: true, sortOrder: 0, url: "/cover.svg" },
      { id: "img-high", isCover: false, sortOrder: 5, url: "/high.svg" },
      { id: "img-low", isCover: false, sortOrder: 1, url: "/low.svg" },
    ];

    const result = promoteNextCoverImage(images, "img-cover");

    expect(result).toEqual([
      { id: "img-high", isCover: false, sortOrder: 5, url: "/high.svg" },
      { id: "img-low", isCover: true, sortOrder: 1, url: "/low.svg" },
    ]);
    // Input objects must not be mutated
    expect(images[2].isCover).toBe(false);
  });

  it("keeps the existing cover image unchanged when a non-cover image is removed", () => {
    const images = [
      { id: "img-1", isCover: false, sortOrder: 0 },
      { id: "img-2", isCover: true, sortOrder: 2 },
      { id: "img-3", isCover: false, sortOrder: 1 },
    ];

    const result = promoteNextCoverImage(images, "img-1");

    expect(result).toEqual([
      { id: "img-2", isCover: true, sortOrder: 2 },
      { id: "img-3", isCover: false, sortOrder: 1 },
    ]);
  });

  it("returns an empty array when the last remaining image is removed", () => {
    const images = [{ id: "img-only", isCover: true, sortOrder: 0 }];

    expect(promoteNextCoverImage(images, "img-only")).toEqual([]);
  });
});
