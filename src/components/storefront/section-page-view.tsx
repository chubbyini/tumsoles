import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { CatalogueGrid } from "@/components/storefront/catalogue-grid";
import type { Colour, Slipper } from "@/domain/types";

export interface SectionSearchParams {
  colour?: string | string[];
}

export interface SectionPageViewProps {
  section: "male" | "female";
  slippers: Slipper[];
  colours: Colour[];
  activeColourId?: string;
  directWhatsAppHref?: string | null;
}

const SECTION_COPY: Record<
  "male" | "female",
  {
    eyebrow: string;
    title: string;
    description: string;
    alternateHref: "/male" | "/female";
    alternateLabel: string;
  }
> = {
  male: {
    eyebrow: "Male Section",
    title: "Male Slippers",
    description:
      "Structured leather palms, clean slides, and Unisex staples handcrafted in full-grain leather. Pick your Colour, add to your Bag, and confirm price & pay directly on WhatsApp.",
    alternateHref: "/female",
    alternateLabel: "Female Section",
  },
  female: {
    eyebrow: "Female Section",
    title: "Female Slippers",
    description:
      "Minimalist leather mules, strappy flats, and Unisex pairs handcrafted in full-grain leather. Pick your Colour, add to your Bag, and confirm price & pay directly on WhatsApp.",
    alternateHref: "/male",
    alternateLabel: "Male Section",
  },
};

/**
 * Normalizes the `?colour=` query parameter from Next.js `searchParams`.
 */
export function resolveActiveColourId(
  colourParam?: string | string[]
): string | undefined {
  if (typeof colourParam === "string" && colourParam.length > 0) {
    return colourParam;
  }
  if (Array.isArray(colourParam) && colourParam[0]) {
    return colourParam[0];
  }
  return undefined;
}

/**
 * Shared warm minimalist editorial layout for `/male` and `/female` Section pages,
 * rendering section header copy and `CatalogueGrid` with `showSectionTabs={false}`.
 */
export function SectionPageView({
  section,
  slippers,
  colours,
  activeColourId,
  directWhatsAppHref,
}: SectionPageViewProps) {
  const copy = SECTION_COPY[section];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-7 px-4 py-6 sm:gap-10 sm:px-6 sm:py-10">
      <section className="rounded-3xl border border-[#E5DDD2] bg-[#F3ECE2] px-5 py-7 sm:px-9 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5B50] transition-colors hover:text-[#1F1915] sm:text-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Slippers</span>
          </Link>

          <Link
            href={copy.alternateHref}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C5A3C] transition-colors hover:text-[#1F1915] sm:text-sm"
          >
            <span>{copy.alternateLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5 max-w-2xl space-y-3 sm:space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8C5A3C] sm:text-xs">
              {copy.eyebrow}
            </span>
            <span className="rounded-full border border-[#E5DDD2] bg-[#FAF7F2] px-2.5 py-0.5 text-[11px] font-medium text-[#6B5B50]">
              Includes Unisex
            </span>
          </div>

          <h1 className="font-display text-3xl font-semibold leading-[1.08] tracking-tight text-[#1F1915] sm:text-5xl">
            {copy.title}
          </h1>

          <p className="text-sm leading-relaxed text-[#6B5B50] sm:text-base">
            {copy.description}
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
        initialSection={section}
        activeColourId={activeColourId}
        showSectionTabs={false}
      />
    </div>
  );
}
