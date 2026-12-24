"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";

export interface TrustStripProps {
  campusTrustLine?: string;
}

/**
 * Top storefront reassurance strip.
 * Skips rendering on /admin/* routes.
 */
export function TrustStrip({}: TrustStripProps) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <div className="w-full border-b border-[#E5DDD2] bg-[#F3ECE2] text-[#6B5B50]">
      <div className="mx-auto flex max-w-5xl items-center justify-center px-4 py-1.5 text-center text-[11px] leading-snug sm:px-6 sm:text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#1F1915]">
          <MessageCircle
            className="h-3.5 w-3.5 shrink-0 text-[#1E6B47]"
            aria-hidden="true"
          />
          <span>Confirm price &amp; custom pairs on WhatsApp</span>
        </span>
      </div>
    </div>
  );
}
