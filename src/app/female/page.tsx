import type { Metadata } from "next";
import {
  resolveActiveColourId,
  SectionPageView,
  type SectionSearchParams,
} from "@/components/storefront/section-page-view";
import { getAllColours, getPublicCatalogue } from "@/lib/catalogue-repository";

export const metadata: Metadata = {
  title: "Female Slippers — Tumssoles",
  description:
    "Explore handcrafted Female and Unisex leather Slippers from Tumssoles for UNILAG campus walks. Confirm price directly via WhatsApp Inquiry.",
  openGraph: {
    title: "Female Slippers — Tumssoles",
    description:
      "Handcrafted Lagos leather mules, strappy flats, and Unisex Slippers for UNILAG campus walks.",
    type: "website",
    url: "/female",
  },
};

interface FemalePageProps {
  searchParams: Promise<SectionSearchParams>;
}

/**
 * Dedicated shareable `/female` storefront Section route displaying Female + Unisex Slippers.
 */
export default async function FemalePage({ searchParams }: FemalePageProps) {
  const [resolvedSearchParams, slippers, colours] = await Promise.all([
    searchParams,
    getPublicCatalogue("female"),
    getAllColours(),
  ]);

  const activeColourId = resolveActiveColourId(resolvedSearchParams.colour);

  return (
    <SectionPageView
      section="female"
      slippers={slippers}
      colours={colours}
      activeColourId={activeColourId}
    />
  );
}
