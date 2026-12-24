import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import Link from "next/link";
import { CatalogueGrid } from "@/components/storefront/catalogue-grid";
import {
  getAllColours,
  getPublicCatalogue,
  getStoreSettings,
} from "@/lib/catalogue-repository";

interface HomePageProps {
  searchParams: Promise<{
    colour?: string | string[];
  }>;
}

/**
 * Storefront Home Page (`/`) — warm minimalist Lagos luxury editorial layout
 * for UNILAG campus shoppers with Male/Female quick jumps, Couple Set
 * spotlight, and the interactive Slipper catalogue.
 */
export default async function HomePage({ searchParams }: HomePageProps) {
  const [resolvedSearchParams, slippers, colours, settings] = await Promise.all(
    [
      searchParams,
      getPublicCatalogue(),
      getAllColours(),
      getStoreSettings(),
    ]
  );

  const rawColour = resolvedSearchParams.colour;
  const activeColourId =
    typeof rawColour === "string" && rawColour.length > 0
      ? rawColour
      : Array.isArray(rawColour) && rawColour[0]
        ? rawColour[0]
        : undefined;

  const featuredCoupleSlipper = slippers.find((slipper) => slipper.featured);
  const coupleSetHref = featuredCoupleSlipper
    ? `/slipper/${featuredCoupleSlipper.slug}`
    : "#catalogue";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-6 sm:gap-12 sm:px-6 sm:py-10">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E5DDD2] bg-[#F3ECE2] px-5 py-8 sm:px-10 sm:py-12">
        <div className="max-w-2xl space-y-4 sm:space-y-5">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#E5DDD2] bg-[#FAF7F2] px-3 py-1 text-[11px] font-medium tracking-wide text-[#8C5A3C] sm:text-xs">
            <span>{settings.campusTrustLine}</span>
          </p>

          <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#1F1915] sm:text-5xl">
            Handcrafted Lagos leather, made for campus walks.
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-[#6B5B50] sm:text-base">
            Explore clean silhouettes built for UNILAG lectures, hostel runs,
            and weekend link-ups. Pick your Slipper, match a Couple Set, and{" "}
            <span className="font-medium text-[#1F1915]">
              Confirm price &amp; pay directly on WhatsApp
            </span>
            .
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#catalogue"
              className="inline-flex items-center gap-2 rounded-full bg-[#1F1915] px-5 py-2.5 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-[#8C5A3C] sm:text-sm"
            >
              <span>Browse Collection</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E6B47] sm:text-sm">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Direct WhatsApp Inquiry</span>
            </span>
          </div>
        </div>
      </section>

      {/* Male & Female Section Jump Cards */}
      <section aria-label="Shop by Section" className="grid grid-cols-2 gap-3 sm:gap-5">
        <Link
          href="/male"
          className="group flex flex-col justify-between rounded-2xl border border-[#E5DDD2] bg-[#FAF7F2] p-4 transition-colors hover:border-[#8C5A3C]/60 hover:bg-[#F3ECE2]/60 sm:p-6"
        >
          <div className="space-y-1">
            <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#8C5A3C] sm:text-xs">
              Section
            </span>
            <h2 className="font-display text-2xl font-semibold text-[#1F1915] sm:text-3xl">
              Male
            </h2>
            <p className="text-xs text-[#6B5B50] sm:text-sm">
              Structured palms, slides &amp; Unisex staples.
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#1F1915] transition-colors group-hover:text-[#8C5A3C] sm:text-sm">
            <span>Explore Male</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </Link>

        <Link
          href="/female"
          className="group flex flex-col justify-between rounded-2xl border border-[#E5DDD2] bg-[#FAF7F2] p-4 transition-colors hover:border-[#8C5A3C]/60 hover:bg-[#F3ECE2]/60 sm:p-6"
        >
          <div className="space-y-1">
            <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#8C5A3C] sm:text-xs">
              Section
            </span>
            <h2 className="font-display text-2xl font-semibold text-[#1F1915] sm:text-3xl">
              Female
            </h2>
            <p className="text-xs text-[#6B5B50] sm:text-sm">
              Minimalist mules, strappy flats &amp; Unisex pairs.
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#1F1915] transition-colors group-hover:text-[#8C5A3C] sm:text-sm">
            <span>Explore Female</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </Link>
      </section>

      {/* Couple Set Spotlight */}
      <section className="rounded-2xl border border-[#E5DDD2] bg-[#F3ECE2]/80 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-7">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#8C5A3C]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Couple Set Pairing</span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#1F1915] sm:text-3xl">
            Build a Couple Set in a matching Colour
          </h2>
          <p className="max-w-xl text-xs leading-relaxed text-[#6B5B50] sm:text-sm">
            Pair two different Slippers — typically one Male and one Female
            style — in the same warm leather Colour, each in your own Size, and
            send them together in one Bag.
          </p>
        </div>

        <Link
          href={coupleSetHref}
          className="mt-4 inline-flex shrink-0 items-center gap-2 rounded-full border border-[#8C5A3C] bg-[#FAF7F2] px-5 py-2.5 text-xs font-medium text-[#8C5A3C] transition-colors hover:bg-[#8C5A3C] hover:text-[#FAF7F2] sm:mt-0 sm:text-sm"
        >
          <span>Pair a Couple Set</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>

      {/* Interactive Catalogue */}
      <div id="catalogue" className="scroll-mt-20 space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-[#1F1915] sm:text-3xl">
            The Collection
          </h2>
          <span className="text-xs text-[#6B5B50] sm:text-sm">
            {slippers.length} {slippers.length === 1 ? "Slipper" : "Slippers"}
          </span>
        </div>

        <CatalogueGrid
          slippers={slippers}
          colours={colours}
          showSectionTabs={true}
          activeColourId={activeColourId}
        />
      </div>
    </div>
  );
}
