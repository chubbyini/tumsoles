"use client";

import { ArrowLeft, Lock, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  createBrowserSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

/**
 * Mobile-first Vendor login form using Supabase Auth email/password.
 * Public signup is intentionally omitted; only allowlisted Vendor accounts in
 * `public.admin_users` may access `/admin`.
 */
export function AdminLoginForm() {
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!configured) {
      setErrorMessage(
        "Supabase environment variables are not configured yet. Follow the setup guide below to connect your project."
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage("Please enter your Vendor email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setErrorMessage(
          error.message || "Unable to sign in. Check your Vendor credentials."
        );
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to sign in right now. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-[#FAF7F2] px-4 py-8 text-[#1F1915] sm:flex sm:items-center sm:justify-center">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B5B50] transition-colors hover:text-[#1F1915]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Store</span>
          </Link>
          <span className="font-display text-lg font-semibold tracking-tight text-[#1F1915]">
            Tumssoles
          </span>
        </div>

        <section className="rounded-2xl border border-[#E5DDD2] bg-[#F3ECE2]/60 p-6 shadow-xs sm:p-7">
          <div className="mb-6 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DDD2] bg-[#FAF7F2] px-3 py-1 text-xs font-medium text-[#8C5A3C]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Vendor Workspace</span>
            </div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#1F1915]">
              Vendor Sign In
            </h1>
            <p className="text-sm text-[#6B5B50]">
              Sign in with your allowlisted Vendor account to manage Slippers,
              Colours, and Store Settings.
            </p>
          </div>

          {!configured && (
            <div
              role="status"
              className="mb-6 space-y-2.5 rounded-xl border border-[#8C5A3C]/35 bg-[#FAF7F2] p-4 text-sm text-[#1F1915]"
            >
              <div className="flex items-start gap-2.5">
                <ShieldAlert
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#8C5A3C]"
                  aria-hidden="true"
                />
                <div className="space-y-1.5">
                  <p className="font-semibold text-[#1F1915]">
                    Supabase is not configured yet
                  </p>
                  <p className="text-xs leading-relaxed text-[#6B5B50]">
                    The public storefront runs in demo mode, but Vendor CMS
                    authentication requires a live Supabase project:
                  </p>
                  <ol className="list-decimal space-y-1 pl-4 text-xs leading-relaxed text-[#6B5B50]">
                    <li>
                      Add{" "}
                      <code className="rounded bg-[#F3ECE2] px-1 py-0.5 font-mono text-[11px] text-[#1F1915]">
                        NEXT_PUBLIC_SUPABASE_URL
                      </code>{" "}
                      and{" "}
                      <code className="rounded bg-[#F3ECE2] px-1 py-0.5 font-mono text-[11px] text-[#1F1915]">
                        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
                      </code>{" "}
                      (or{" "}
                      <code className="rounded bg-[#F3ECE2] px-1 py-0.5 font-mono text-[11px] text-[#1F1915]">
                        NEXT_PUBLIC_SUPABASE_ANON_KEY
                      </code>
                      ) to{" "}
                      <code className="rounded bg-[#F3ECE2] px-1 py-0.5 font-mono text-[11px] text-[#1F1915]">
                        .env.local
                      </code>
                      .
                    </li>
                    <li>
                      Run the SQL migration in{" "}
                      <code className="rounded bg-[#F3ECE2] px-1 py-0.5 font-mono text-[11px] text-[#1F1915]">
                        supabase/migrations/
                      </code>{" "}
                      and create your Vendor user in Supabase Auth.
                    </li>
                    <li>
                      Insert that user&apos;s UUID into{" "}
                      <code className="rounded bg-[#F3ECE2] px-1 py-0.5 font-mono text-[11px] text-[#1F1915]">
                        public.admin_users
                      </code>{" "}
                      (see{" "}
                      <code className="rounded bg-[#F3ECE2] px-1 py-0.5 font-mono text-[11px] text-[#1F1915]">
                        README.md
                      </code>
                      ).
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="vendor-email"
                className="block text-sm font-medium text-[#1F1915]"
              >
                Email
              </label>
              <input
                id="vendor-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                disabled={!configured || isSubmitting}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="vendor@tumssoles.com"
                className="w-full rounded-xl border border-[#E5DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1F1915] placeholder:text-[#6B5B50]/60 focus:border-[#8C5A3C] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="vendor-password"
                className="block text-sm font-medium text-[#1F1915]"
              >
                Password
              </label>
              <input
                id="vendor-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                disabled={!configured || isSubmitting}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#E5DDD2] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1F1915] placeholder:text-[#6B5B50]/60 focus:border-[#8C5A3C] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="rounded-xl border border-[#8C5A3C]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-xs font-medium text-[#8C5A3C]"
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={!configured || isSubmitting}
              className="inline-flex w-full items-center justify-center rounded-full bg-[#1F1915] px-5 py-3 text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#8C5A3C] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
