import type { Section, Slipper } from "@/domain/types";

const OPPOSITE_SECTIONS: Record<Section, readonly Section[]> = {
  male: ["female", "unisex"],
  female: ["male", "unisex"],
  unisex: ["male", "female", "unisex"],
};

/**
 * Matches Partner 2 Slipper candidates for a Couple Set given Partner 1 and a
 * chosen canonical Colour. Prefers opposite-section Slippers in the exact
 * Colour, falling back to remaining opposite-section Slippers (or any other
 * available Slippers if no opposite-section Slippers are available) while
 * always excluding Partner 1 itself and out-of-stock Slippers.
 */
export function matchCouplePartners(
  partner1: Slipper,
  chosenColourId: string,
  catalogue: Slipper[]
): { exactMatches: Slipper[]; fallbackMatches: Slipper[] } {
  const availableOthers = catalogue.filter(
    (slipper) => slipper.id !== partner1.id && slipper.isAvailable
  );

  const allowedSections = OPPOSITE_SECTIONS[partner1.section];
  const oppositeCandidates = availableOthers.filter((slipper) =>
    allowedSections.includes(slipper.section)
  );

  if (oppositeCandidates.length === 0) {
    return {
      exactMatches: [],
      fallbackMatches: availableOthers,
    };
  }

  const exactMatches: Slipper[] = [];
  const fallbackMatches: Slipper[] = [];

  for (const candidate of oppositeCandidates) {
    const hasChosenColour = candidate.colours.some(
      (colour) => colour.id === chosenColourId
    );
    if (hasChosenColour) {
      exactMatches.push(candidate);
    } else {
      fallbackMatches.push(candidate);
    }
  }

  return { exactMatches, fallbackMatches };
}

/**
 * Removes an image by id and ensures a cover image remains when possible:
 * if any remaining image already has `isCover: true`, it is preserved;
 * otherwise the remaining image with the lowest `sortOrder` is promoted.
 */
export function promoteNextCoverImage<
  T extends { id: string; isCover: boolean; sortOrder: number },
>(images: T[], removedId: string): T[] {
  const remaining = images.filter((image) => image.id !== removedId);
  if (remaining.length === 0) {
    return [];
  }

  if (remaining.some((image) => image.isCover)) {
    return remaining.map((image) => ({ ...image }));
  }

  let lowestIndex = 0;
  for (let i = 1; i < remaining.length; i++) {
    if (remaining[i].sortOrder < remaining[lowestIndex].sortOrder) {
      lowestIndex = i;
    }
  }

  return remaining.map((image, index) =>
    index === lowestIndex ? { ...image, isCover: true } : { ...image }
  );
}
