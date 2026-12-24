"use client";

import { MessageCircle, ShieldCheck } from "lucide-react";
import { usePathname } from "next/navigation";

export interface TrustStripProps {
  campusTrustLine: string;
}

/**
 * Warm campus reassurance strip displayed above the storefront header.
 * Skips rendering on /admin/* routes.
 */
export function TrustStrip({ campusTrustLine }: TrustStripProps) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <div className="w-full border-b border-[#E5DDD2] bg-[#F3ECE2] text-[#6B5B50]">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-0.5 px-4 py-1.5 text-center text-[11px] leading-snug sm:flex-row sm:gap-3 sm:px-6 sm:text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#1F1915]">
          <ShieldCheck
            className="h-3.5 w-3.5 shrink-0 text-[#8C5A3C]"
            aria-hidden="true"
          />
          <span>{campusTrustLine}</span>
        </span>
        <span className="hidden text-[#E5DDD2] sm:inline" aria-hidden="true">
          •
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#6B5B50]">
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
