import { ArrowLeft, Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PhotoGallery } from "@/components/storefront/photo-gallery";
import { ShareButton } from "@/components/storefront/share-button";
import { SlipperConfigurator } from "@/components/storefront/slipper-configurator";
import type { Section } from "@/domain/types";
import {
  getPublicCatalogue,
  getSlipperBySlug,
} from "@/lib/catalogue-repository";

interface SlipperDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

const SECTION_LABELS: Record<Section, string> = {
  male: "Male",
  female: "Female",
  unisex: "Unisex",
};

/**
 * Generates OpenGraph metadata for rich WhatsApp link previews on `/slipper/[slug]`.
 */
export async function generateMetadata({
  params,
}: SlipperDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const slipper = await getSlipperBySlug(slug);

  if (!slipper) {
    return {
      title: "Slipper Not Found — Tumssoles",
    };
  }

  const coverImage =
    slipper.images.find((image) => image.isCover) ?? slipper.images[0];
  const title = `${slipper.name} — Tumssoles`;
  const description =
    slipper.description ||
    `Explore ${slipper.name} from Tumssoles. Pick your Colour, EU size, or Couple Set and inquire on WhatsApp.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: coverImage ? [{ url: coverImage.url, alt: slipper.name }] : [],
    },
  };
}

/**
 * Slipper Detail Page (`/slipper/[slug]`) with 4:5 photo gallery, ShareButton,
 * editorial details, highlights, and interactive SlipperConfigurator.
 */
export default async function SlipperDetailPage({
  params,
}: SlipperDetailPageProps) {
  const { slug } = await params;
  const [slipper, catalogue] = await Promise.all([
    getSlipperBySlug(slug),
    getPublicCatalogue(),
  ]);

  if (!slipper) {
    notFound();
  }

  const backHref =
    slipper.section === "male"
      ? "/male"
      : slipper.section === "female"
        ? "/female"
        : "/";

  const shareText = `Check out ${slipper.name} from Tumssoles — pick your Colour and EU size.`;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-28 pt-5 sm:px-6 sm:pt-8 md:pb-12">
      <div className="mb-5">
        <Link
          href={backHref}
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#6B5B50] transition-colors hover:text-[#1F1915] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to {SECTION_LABELS[slipper.section]} Collection</span>
        </Link>
      </div>

      <div className="grid gap-8 md:grid-cols-2 md:items-start md:gap-10">
        <PhotoGallery images={slipper.images} slipperName={slipper.name} />

        <div className="space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8C5A3C]">
                {SECTION_LABELS[slipper.section]}
              </p>
              <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-[#1F1915] sm:text-4xl">
                {slipper.name}
              </h1>
            </div>

            <ShareButton title={slipper.name} text={shareText} />
          </div>

          {slipper.description && (
            <p className="text-sm leading-relaxed text-[#6B5B50] sm:text-base">
              {slipper.description}
            </p>
          )}

          {slipper.highlights.length > 0 && (
            <ul
              aria-label="Slipper highlights"
              className="space-y-2 rounded-2xl border border-[#E5DDD2] bg-[#F3ECE2]/60 p-4"
            >
              {slipper.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-start gap-2.5 text-sm text-[#1F1915]"
                >
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#8C5A3C]"
                    aria-hidden="true"
                  />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          )}

          <SlipperConfigurator slipper={slipper} catalogue={catalogue} />
        </div>
      </div>
    </div>
  );
}
