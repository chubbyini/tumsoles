"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBag } from "@/components/bag/bag-provider";

export interface SiteHeaderProps {
  brandName?: string;
}

/**
 * Sticky mobile-first storefront header with brand mark, Section links, and live Bag badge.
 * Skips rendering on /admin/* routes so the Vendor workspace has its own chrome.
 */
export function SiteHeader({ brandName = "Tumssoles" }: SiteHeaderProps) {
  const pathname = usePathname();
  const { unitCount, isHydrated } = useBag();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const displayCount = isHydrated ? unitCount : 0;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E5DDD2] bg-[#FAF7F2]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6">
        <Link
          href="/"
          className="shrink-0 rounded-md font-display text-2xl font-semibold tracking-tight text-[#1F1915] transition-colors hover:text-[#8C5A3C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] sm:text-[26px]"
        >
          {brandName}
        </Link>

        <nav
          aria-label="Catalogue sections"
          className="flex min-w-0 items-center gap-3 sm:gap-6"
        >
          <Link
            href="/male"
            className={`whitespace-nowrap rounded-md px-1 py-0.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] ${
              pathname === "/male"
                ? "text-[#8C5A3C]"
                : "text-[#6B5B50] hover:text-[#1F1915]"
            }`}
          >
            Male
          </Link>
          <Link
            href="/female"
            className={`whitespace-nowrap rounded-md px-1 py-0.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] ${
              pathname === "/female"
                ? "text-[#8C5A3C]"
                : "text-[#6B5B50] hover:text-[#1F1915]"
            }`}
          >
            Female
          </Link>
          <Link
            href="/bag"
            aria-label={`Bag (${displayCount})`}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] sm:px-3 ${
              pathname === "/bag"
                ? "border-[#8C5A3C] bg-[#F3ECE2] text-[#1F1915]"
                : "border-[#E5DDD2] bg-[#FAF7F2] text-[#1F1915] hover:border-[#8C5A3C]/60 hover:bg-[#F3ECE2]"
            }`}
          >
            <ShoppingBag className="h-4 w-4 text-[#8C5A3C]" aria-hidden="true" />
            <span>Bag</span>
            <span
              data-testid="bag-unit-count"
              className={`inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
                displayCount > 0
                  ? "bg-[#8C5A3C] text-[#FAF7F2]"
                  : "bg-[#E5DDD2] text-[#6B5B50]"
              }`}
            >
              {displayCount}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
