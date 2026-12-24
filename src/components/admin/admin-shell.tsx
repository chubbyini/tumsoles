"use client";

import { ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  createBrowserSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

export interface AdminShellProps {
  adminEmail: string;
  children: ReactNode;
}

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Slippers", exact: true },
  { href: "/admin/colours", label: "Colours", exact: false },
  { href: "/admin/inquiries", label: "Inquiries", exact: false },
  { href: "/admin/settings", label: "Settings", exact: false },
] as const;

/**
 * Mobile-first (360px–430px) warm-luxury Vendor CMS shell with horizontal
 * scrollable navigation tabs, View Store link, and Sign Out action.
 */
export function AdminShell({ adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      if (isSupabaseConfigured()) {
        const supabase = createBrowserSupabaseClient();
        await supabase.auth.signOut();
      }
      router.push("/admin/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-[#FAF7F2] text-[#1F1915]">
      <header className="sticky top-0 z-40 border-b border-[#E5DDD2] bg-[#FAF7F2]/95 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-4 pt-3 pb-2 sm:px-6">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <Link
                href="/admin"
                className="block truncate font-display text-xl font-semibold tracking-tight text-[#1F1915] sm:text-2xl"
              >
                Tumssoles Vendor CMS
              </Link>
              {adminEmail && (
                <p className="truncate text-xs text-[#6B5B50]">{adminEmail}</p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#E5DDD2] bg-[#F3ECE2]/60 px-3 py-1.5 text-xs font-medium text-[#1F1915] transition-colors hover:border-[#8C5A3C]/60 hover:bg-[#F3ECE2]"
              >
                <span>View Store</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#8C5A3C]" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#E5DDD2] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#6B5B50] transition-colors hover:border-[#8C5A3C]/60 hover:text-[#1F1915] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isSigningOut ? "Signing Out..." : "Sign Out"}</span>
              </button>
            </div>
          </div>

          <nav
            aria-label="Vendor CMS navigation"
            className="-mx-4 mt-3 flex items-center gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
          >
            {ADMIN_NAV_ITEMS.map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    isActive
                      ? "bg-[#1F1915] text-[#FAF7F2]"
                      : "border border-[#E5DDD2] bg-[#F3ECE2]/50 text-[#6B5B50] hover:border-[#8C5A3C]/50 hover:text-[#1F1915]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
        {children}
      </div>
    </div>
  );
}
