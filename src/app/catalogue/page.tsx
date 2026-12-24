import { ArrowLeft, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CatalogueGrid } from "@/components/storefront/catalogue-grid";
import {
  resolveActiveColourId,
  type SectionSearchParams,
} from "@/components/storefront/section-page-view";
import { buildDirectWhatsAppUrl } from "@/domain/whatsapp";
import {
  getAllColours,
  getPublicCatalogue,
  getStoreSettings,
} from "@/lib/catalogue-repository";

export const metadata: Metadata = {
  title: "All Slippers — Tumssoles",
  description:
    "Browse the complete Tumssoles handcrafted leather Slipper catalogue across Male, Female, and Unisex styles. Confirm price directly on WhatsApp.",
  openGraph: {
    title: "All Slippers — Tumssoles",
    description:
      "Browse all handcrafted leather Slippers across Male, Female, and Unisex styles.",
    type: "website",
    url: "/catalogue",
  },
};

interface CataloguePageProps {
  searchParams: Promise<SectionSearchParams>;
}

/**
 * Full Tumssoles catalogue route (`/catalogue`) displaying all Slippers
 * with Section tabs, Colour filters, and Load-more batching.
 */
export default async function CataloguePage({
  searchParams,
}: CataloguePageProps) {
  const [resolvedSearchParams, slippers, colours, settings] = await Promise.all(
    [
      searchParams,
      getPublicCatalogue(),
      getAllColours(),
      getStoreSettings(),
    ]
  );

  const activeColourId = resolveActiveColourId(resolvedSearchParams.colour);
  const directWhatsAppHref = buildDirectWhatsAppUrl(settings);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-7 px-4 py-6 sm:gap-10 sm:px-6 sm:py-10">
      <section className="rounded-3xl border border-[#E5DDD2] bg-[#F3ECE2] px-5 py-7 sm:px-9 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5B50] transition-colors hover:text-[#1F1915] sm:text-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Home</span>
          </Link>

          <div className="flex items-center gap-4 text-xs font-medium text-[#8C5A3C] sm:text-sm">
            <Link href="/male" className="transition-colors hover:text-[#1F1915]">
              Male Section
            </Link>
            <Link
              href="/female"
              className="transition-colors hover:text-[#1F1915]"
            >
              Female Section
            </Link>
          </div>
        </div>

        <div className="mt-5 max-w-2xl space-y-3 sm:space-y-4">
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8C5A3C] sm:text-xs">
            Full Catalogue
          </span>

          <h1 className="font-display text-3xl font-semibold leading-[1.08] tracking-tight text-[#1F1915] sm:text-5xl">
            All Slippers
          </h1>

          <p className="text-sm leading-relaxed text-[#6B5B50] sm:text-base">
            Every handcrafted silhouette across Male, Female, and Unisex styles.
            Filter by Section or Colour, add to your Bag, and confirm price
            directly on WhatsApp.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs sm:text-sm">
            <span className="font-medium text-[#1F1915]">
              {slippers.length} {slippers.length === 1 ? "Slipper" : "Slippers"}
            </span>
            {directWhatsAppHref && (
              <a
                href={directWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#1E6B47]/35 bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#1E6B47] transition-colors hover:bg-[#1E6B47] hover:text-[#FAF7F2] sm:text-sm"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Direct WhatsApp Inquiry</span>
              </a>
            )}
          </div>
        </div>
      </section>

      <CatalogueGrid
        slippers={slippers}
        colours={colours}
        showSectionTabs={true}
        activeColourId={activeColourId}
        pageSize={12}
      />
    </div>
  );
}
