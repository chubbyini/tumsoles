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
  title: "Male Slippers — Tumssoles",
  description:
    "Explore handcrafted Male and Unisex leather Slippers from Tumssoles. Confirm price directly via WhatsApp Inquiry.",
  openGraph: {
    title: "Male Slippers — Tumssoles",
    description:
      "Handcrafted leather palms, slides, and Unisex Slippers.",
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
  const [resolvedSearchParams, slippers, colours, settings] = await Promise.all(
    [
      searchParams,
      getPublicCatalogue("male"),
      getAllColours(),
      getStoreSettings(),
    ]
  );

  const activeColourId = resolveActiveColourId(resolvedSearchParams.colour);
  const directWhatsAppHref = buildDirectWhatsAppUrl(
    settings,
    "I'd like to inquire about Male Slippers from your catalogue."
  );

  return (
    <SectionPageView
      section="male"
      slippers={slippers}
      colours={colours}
      activeColourId={activeColourId}
      directWhatsAppHref={directWhatsAppHref}
    />
  );
}
