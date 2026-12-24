"use client";

import { Check, Share2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export interface ShareButtonProps {
  title: string;
  text: string;
  url?: string;
  className?: string;
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: string }).name === "AbortError"
  );
}

/**
 * Mobile-first Share control using the Web Share API when available,
 * falling back to clipboard copy with transient "Link copied" confirmation.
 */
export function ShareButton({
  title,
  text,
  url,
  className = "",
}: ShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const showCopiedFeedback = useCallback(() => {
    setCopied(true);
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = setTimeout(() => {
      setCopied(false);
    }, 2500);
  }, []);

  const handleShare = useCallback(async () => {
    const shareUrl =
      url ?? (typeof window !== "undefined" ? window.location.href : "");

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch (error) {
        if (isAbortError(error)) {
          return;
        }
      }
    }

    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showCopiedFeedback();
      } catch {
        // Ignore clipboard denial cleanly
      }
    }
  }, [showCopiedFeedback, text, title, url]);

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-live="polite"
      aria-label={copied ? "Link copied" : `Share ${title}`}
      className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C] ${
        copied
          ? "border-[#1E6B47]/40 bg-emerald-50 text-[#1E6B47]"
          : "border-[#E5DDD2] bg-[#FAF7F2] text-[#1F1915] hover:border-[#8C5A3C]/60 hover:bg-[#F3ECE2]"
      } ${className}`.trim()}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-[#1E6B47]" aria-hidden="true" />
          <span>Link copied</span>
        </>
      ) : (
        <>
          <Share2 className="h-4 w-4 text-[#8C5A3C]" aria-hidden="true" />
          <span>Share</span>
        </>
      )}
    </button>
  );
}
