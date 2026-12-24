import type { Metadata } from "next";
import {
  resolveActiveColourId,
  SectionPageView,
  type SectionSearchParams,
} from "@/components/storefront/section-page-view";
import { getAllColours, getPublicCatalogue } from "@/lib/catalogue-repository";

export const metadata: Metadata = {
  title: "Male Slippers — Tumssoles",
  description:
    "Explore handcrafted Male and Unisex leather Slippers from Tumssoles for UNILAG campus walks. Confirm price directly via WhatsApp Inquiry.",
  openGraph: {
    title: "Male Slippers — Tumssoles",
    description:
      "Handcrafted Lagos leather palms, slides, and Unisex Slippers for UNILAG campus walks.",
    type: "website",
    url: "/male",
  },
};

interface MalePageProps {
  searchParams: Promise<SectionSearchParams>;
}

/**
 * Dedicated shareable `/male` storefront Section route displaying Male + Unisex Slippers.
 */
export default async function MalePage({ searchParams }: MalePageProps) {
  const [resolvedSearchParams, slippers, colours] = await Promise.all([
    searchParams,
    getPublicCatalogue("male"),
    getAllColours(),
  ]);

  const activeColourId = resolveActiveColourId(resolvedSearchParams.colour);

  return (
    <SectionPageView
      section="male"
      slippers={slippers}
      colours={colours}
      activeColourId={activeColourId}
    />
  );
}
