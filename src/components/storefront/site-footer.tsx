"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface SiteFooterProps {
  brandName?: string;
}

/**
 * Warm minimalist storefront footer with Section links and Bag link.
 * Skips rendering on /admin/* routes.
 */
export function SiteFooter({ brandName = "Tumssoles" }: SiteFooterProps) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="w-full border-t border-[#E5DDD2] bg-[#FAF7F2]">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <p className="font-display text-xl font-semibold tracking-tight text-[#1F1915]">
            {brandName}
          </p>
          <p className="text-xs text-[#6B5B50]">
            Handcrafted leather footwear • Confirm price &amp; custom pairs on WhatsApp
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#6B5B50]"
        >
          <Link
            href="/catalogue"
            className="transition-colors hover:text-[#1F1915]"
          >
            All
          </Link>
          <Link href="/male" className="transition-colors hover:text-[#1F1915]">
            Male
          </Link>
          <Link href="/female" className="transition-colors hover:text-[#1F1915]">
            Female
          </Link>
          <Link href="/bag" className="transition-colors hover:text-[#1F1915]">
            Bag
          </Link>
        </nav>
      </div>
    </footer>
  );
}
