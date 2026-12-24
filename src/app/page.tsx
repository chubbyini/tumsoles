import { ArrowRight, MessageCircle, Plus, Sparkles } from "lucide-react";
import Link from "next/link";
import { CatalogueGrid } from "@/components/storefront/catalogue-grid";
import { buildDirectWhatsAppUrl } from "@/domain/whatsapp";
import {
  getAllColours,
  getFeaturedCatalogue,
  getStoreSettings,
} from "@/lib/catalogue-repository";

interface HomePageProps {
  searchParams: Promise<{
    colour?: string | string[];
  }>;
}

const FAQ_ITEMS = [
  {
    question: "How much is a pair?",
    answer:
      "We confirm prices directly on WhatsApp once you pick your Slipper, leather Colour, and EU size — or share a custom design you have in mind.",
  },
  {
    question: "Can I order a custom design I already have in mind?",
    answer:
      "Yes. Tap WhatsApp a Custom Design above to chat with us directly without adding items to the Bag. Send a reference photo along with your preferred Colour and EU size.",
  },
  {
    question: "Do you offer delivery?",
    answer:
      "Yes. We offer convenient local doorstep delivery and reliable courier dispatch nationwide.",
  },
  {
    question: "How do I know my size?",
    answer:
      "All styles follow standard EU sizing from 37 to 46. If you are between sizes or prefer a wider fit, let us know on WhatsApp and we will guide you before crafting.",
  },
  {
    question: "How do I pay?",
    answer:
      "After we confirm availability and your price on WhatsApp, we share our transfer details so you can pay directly before crafting and dispatch.",
  },
] as const;

/**
 * Storefront Home Page (`/`) — warm minimalist Lagos luxury editorial layout
 * with Male/Female quick jumps, Couple Set spotlight, interactive Slipper catalogue,
 * direct WhatsApp custom-design CTA, and mobile-first FAQ.
 */
export default async function HomePage({ searchParams }: HomePageProps) {
  const [resolvedSearchParams, slippers, colours, settings] = await Promise.all(
    [
      searchParams,
      getFeaturedCatalogue(),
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

  const directWhatsAppHref = buildDirectWhatsAppUrl(settings);

  const featuredCoupleSlipper = slippers.find((slipper) => slipper.featured);
  const coupleSetHref = featuredCoupleSlipper
    ? `/slipper/${featuredCoupleSlipper.slug}`
    : "#catalogue";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-6 sm:gap-12 sm:px-6 sm:py-10">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E5DDD2] bg-[#F3ECE2] px-5 py-7 sm:px-10 sm:py-11">
        <div className="max-w-2xl space-y-4 sm:space-y-5">
          <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#1F1915] sm:text-5xl">
            Handcrafted leather, made for everyday ease.
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-[#6B5B50] sm:text-base">
            Refined comfort at prices that feel right. Explore the collection,
            match a Couple Set, or bring us your own design.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href="#catalogue"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1F1915] px-5 py-2.5 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-[#8C5A3C] sm:text-sm"
            >
              <span>Browse Collection</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            {directWhatsAppHref && (
              <a
                href={directWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#1E6B47]/35 bg-[#FAF7F2] px-4 py-2.5 text-xs font-medium text-[#1E6B47] transition-colors hover:bg-[#1E6B47] hover:text-[#FAF7F2] sm:text-sm"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp a Custom Design</span>
              </a>
            )}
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
            Make it a couple set
          </h2>
          <p className="max-w-xl text-xs leading-relaxed text-[#6B5B50] sm:text-sm">
            Pick two different Slippers in a matching leather Colour, each in
            your own size, and send them together in one order. Lovely for
            anniversaries and gifts.
          </p>
        </div>

        <Link
          href={coupleSetHref}
          className="mt-4 inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-[#8C5A3C] bg-[#FAF7F2] px-5 py-2.5 text-xs font-medium text-[#8C5A3C] transition-colors hover:bg-[#8C5A3C] hover:text-[#FAF7F2] sm:mt-0 sm:text-sm"
        >
          <span>Pair a Couple Set</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>

      {/* Featured Collection */}
      <div id="catalogue" className="scroll-mt-20 space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-[#1F1915] sm:text-3xl">
            Featured Collection
          </h2>
          <span className="text-xs text-[#6B5B50] sm:text-sm">
            {slippers.length} Featured
          </span>
        </div>

        {slippers.length > 0 ? (
          <CatalogueGrid
            slippers={slippers}
            colours={colours}
            showSectionTabs={true}
            allTabLabel="Featured"
            activeColourId={activeColourId}
          />
        ) : (
          <div className="rounded-2xl border border-[#E5DDD2] bg-[#F3ECE2]/60 px-6 py-10 text-center text-sm text-[#6B5B50]">
            Featured styles are being curated — browse the full collection below.
          </div>
        )}

        <div className="flex justify-center pt-2">
          <Link
            href="/catalogue"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#1F1915] bg-[#FAF7F2] px-6 py-2.5 text-xs font-medium text-[#1F1915] transition-colors hover:bg-[#1F1915] hover:text-[#FAF7F2] sm:text-sm"
          >
            <span>View All Slippers</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Mobile-First FAQ */}
      <section className="rounded-2xl border border-[#E5DDD2] bg-[#FAF7F2] p-5 sm:p-7">
        <h2 className="font-display text-2xl font-semibold text-[#1F1915] sm:text-3xl">
          Questions, answered
        </h2>

        <div className="mt-4 divide-y divide-[#E5DDD2] border-t border-[#E5DDD2]">
          {FAQ_ITEMS.map((item) => (
            <details key={item.question} className="group py-3.5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-medium text-[#1F1915] sm:text-base">
                <span>{item.question}</span>
                <Plus
                  className="h-4 w-4 shrink-0 text-[#8C5A3C] transition-transform duration-200 group-open:rotate-45"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-2 pr-6 text-xs leading-relaxed text-[#6B5B50] sm:text-sm">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
