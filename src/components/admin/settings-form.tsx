"use client";

import { CheckCircle2, ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { updateStoreSettingsAction } from "@/app/admin/actions";
import type { StoreSettings } from "@/domain/types";
import { normalizeWhatsAppNumber } from "@/domain/validation";

export interface SettingsFormProps {
  initialSettings: StoreSettings;
}

/**
 * Mobile-first (360px–430px) Store Settings form for the Vendor CMS with
 * live normalized https://wa.me/<digits> preview.
 */
export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const router = useRouter();
  const [prevInitialSettings, setPrevInitialSettings] =
    useState<StoreSettings>(initialSettings);

  const [brandName, setBrandName] = useState(initialSettings.brandName);
  const [whatsappNumber, setWhatsappNumber] = useState(
    initialSettings.whatsappNumber
  );
  const [campusTrustLine, setCampusTrustLine] = useState(
    initialSettings.campusTrustLine
  );
  const [whatsappGreeting, setWhatsappGreeting] = useState(
    initialSettings.whatsappGreeting
  );

  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  if (initialSettings !== prevInitialSettings) {
    setPrevInitialSettings(initialSettings);
    setBrandName(initialSettings.brandName);
    setWhatsappNumber(initialSettings.whatsappNumber);
    setCampusTrustLine(initialSettings.campusTrustLine);
    setWhatsappGreeting(initialSettings.whatsappGreeting);
  }

  const normalizedDigits = normalizeWhatsAppNumber(whatsappNumber);
  const previewUrl = normalizedDigits
    ? `https://wa.me/${normalizedDigits}`
    : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setIsSaving(true);

    try {
      const result = await updateStoreSettingsAction({
        brandName,
        whatsappNumber,
        campusTrustLine,
        whatsappGreeting,
      });

      if (!result.ok) {
        setFeedback({ type: "error", message: result.error });
        return;
      }

      setBrandName(result.data.brandName);
      setWhatsappNumber(result.data.whatsappNumber);
      setCampusTrustLine(result.data.campusTrustLine);
      setWhatsappGreeting(result.data.whatsappGreeting);
      setFeedback({ type: "success", message: "Store settings saved." });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "Unable to save settings. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#1F1915]">
          Store Settings
        </h1>
        <p className="text-sm text-[#6B5B50]">
          Configure your storefront identity and WhatsApp Inquiry destination.
        </p>
      </div>

      {feedback?.type === "error" && (
        <div
          role="alert"
          className="rounded-xl border border-[#B42318]/30 bg-[#FEF3F2] px-4 py-3 text-sm text-[#912018]"
        >
          {feedback.message}
        </div>
      )}

      {feedback?.type === "success" && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[#2E6F40]/30 bg-[#ECFDF3] px-4 py-3 text-sm text-[#1E5631]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{feedback.message}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-[#E5DDD2] bg-[#FAF7F2] p-4 shadow-sm sm:p-6"
      >
        <div>
          <label
            htmlFor="store-brand-name"
            className="block text-xs font-medium text-[#6B5B50]"
          >
            Brand Name
          </label>
          <input
            id="store-brand-name"
            type="text"
            required
            value={brandName}
            onChange={(event) => setBrandName(event.target.value)}
            placeholder="Tumssoles"
            className="mt-1.5 w-full rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2.5 text-sm text-[#1F1915] focus:border-[#8C5A3C] focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="store-whatsapp-number"
            className="block text-xs font-medium text-[#6B5B50]"
          >
            WhatsApp Number
          </label>
          <input
            id="store-whatsapp-number"
            type="tel"
            required
            value={whatsappNumber}
            onChange={(event) => setWhatsappNumber(event.target.value)}
            placeholder="08012345678 or +2348012345678"
            className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2.5 text-sm text-[#1F1915] focus:border-[#8C5A3C] focus:outline-none"
          />

          <div className="rounded-xl border border-[#E5DDD2] bg-[#F3ECE2]/60 px-3.5 py-2.5 text-xs">
            <p className="font-medium text-[#6B5B50]">Live WhatsApp Link Preview</p>
            {previewUrl ? (
              <p className="mt-1 flex items-center gap-1.5 font-mono text-xs text-[#1F1915] break-all">
                <ExternalLink
                  className="h-3.5 w-3.5 shrink-0 text-[#8C5A3C]"
                  aria-hidden="true"
                />
                <span>{previewUrl}</span>
              </p>
            ) : (
              <p className="mt-1 text-[#912018]">
                Enter a valid Nigerian (e.g. 08012345678) or international
                WhatsApp number.
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="store-campus-trust-line"
            className="block text-xs font-medium text-[#6B5B50]"
          >
            Store Tagline
          </label>
          <input
            id="store-campus-trust-line"
            type="text"
            required
            value={campusTrustLine}
            onChange={(event) => setCampusTrustLine(event.target.value)}
            placeholder="Handcrafted in Lagos · UNILAG on-campus & Lagos delivery"
            className="mt-1.5 w-full rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2.5 text-sm text-[#1F1915] focus:border-[#8C5A3C] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="store-whatsapp-greeting"
            className="block text-xs font-medium text-[#6B5B50]"
          >
            WhatsApp Greeting
          </label>
          <textarea
            id="store-whatsapp-greeting"
            rows={3}
            required
            value={whatsappGreeting}
            onChange={(event) => setWhatsappGreeting(event.target.value)}
            placeholder="Hello Tumssoles! I'd like to inquire about:"
            className="mt-1.5 w-full rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2.5 text-sm text-[#1F1915] focus:border-[#8C5A3C] focus:outline-none"
          />
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex min-h-[42px] w-full items-center justify-center rounded-full bg-[#1F1915] px-6 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#3B2820] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isSaving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </section>
  );
}
