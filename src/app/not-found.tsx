import { ArrowRight, Compass } from "lucide-react";
import Link from "next/link";

/**
 * Branded global 404 recovery page in Tumssoles' warm luxury aesthetic.
 */
export default function GlobalNotFound() {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-14 text-center sm:px-6 sm:py-20"
    >
      <div className="w-full rounded-3xl border border-[#E5DDD2] bg-[#F3ECE2] px-6 py-12 sm:px-12 sm:py-16">
        <span className="mx-auto mb-5 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#E5DDD2] bg-[#FAF7F2] text-[#8C5A3C]">
          <Compass className="h-5 w-5" aria-hidden="true" />
        </span>

        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8C5A3C]">
          404 • Page Not Found
        </p>

        <h1
          id="not-found-heading"
          className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1F1915] sm:text-5xl"
        >
          We couldn&apos;t find that page.
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#6B5B50] sm:text-base">
          The Slipper or Section you looked for may have moved or is no longer in
          the current Tumssoles collection.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1F1915] px-6 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#8C5A3C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3ECE2]"
          >
            <span>Explore Catalogue</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Link
            href="/male"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#E5DDD2] bg-[#FAF7F2] px-5 py-2.5 text-sm font-medium text-[#1F1915] transition-colors hover:border-[#8C5A3C] hover:text-[#8C5A3C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C]"
          >
            Male Section
          </Link>

          <Link
            href="/female"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#E5DDD2] bg-[#FAF7F2] px-5 py-2.5 text-sm font-medium text-[#1F1915] transition-colors hover:border-[#8C5A3C] hover:text-[#8C5A3C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C]"
          >
            Female Section
          </Link>
        </div>
      </div>
    </section>
  );
}
