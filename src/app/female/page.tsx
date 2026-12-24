import type { Metadata } from "next";
import {
  resolveActiveColourId,
  SectionPageView,
  type SectionSearchParams,
} from "@/components/storefront/section-page-view";
import { buildDirectWhatsAppUrl } from "@/domain/whatsapp";
import {
  getAllColours,
  getPublicCatalogue,
  getStoreSettings,
} from "@/lib/catalogue-repository";

export const metadata: Metadata = {
  title: "Female Slippers — Tumssoles",
  description:
    "Explore handcrafted Female and Unisex leather Slippers from Tumssoles. Confirm price directly via WhatsApp Inquiry.",
  openGraph: {
    title: "Female Slippers — Tumssoles",
    description:
      "Handcrafted leather mules, strappy flats, and Unisex Slippers.",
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
  const [resolvedSearchParams, slippers, colours, settings] = await Promise.all(
    [
      searchParams,
      getPublicCatalogue("female"),
      getAllColours(),
      getStoreSettings(),
    ]
  );

  const activeColourId = resolveActiveColourId(resolvedSearchParams.colour);
  const directWhatsAppHref = buildDirectWhatsAppUrl(
    settings,
    "I'd like to inquire about Female Slippers from your catalogue."
  );

  return (
    <SectionPageView
      section="female"
      slippers={slippers}
      colours={colours}
      activeColourId={activeColourId}
      directWhatsAppHref={directWhatsAppHref}
    />
  );
}
