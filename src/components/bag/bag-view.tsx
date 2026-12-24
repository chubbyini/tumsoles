"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useBag } from "@/components/bag/bag-provider";
import type {
  BagItem,
  CoupleSetBagItem,
  CoupleSetPartner,
  Section,
  SingleBagItem,
  StoreSettings,
} from "@/domain/types";
import { buildWhatsAppUrl, formatWhatsAppMessage } from "@/domain/whatsapp";

const SECTION_LABELS: Record<Section, string> = {
  male: "Male",
  female: "Female",
  unisex: "Unisex",
};

interface BagViewProps {
  settings: StoreSettings;
}

function SlipperThumbnail({
  imageUrl,
  alt,
  sizeClass = "h-20 w-20",
}: {
  imageUrl?: string;
  alt: string;
  sizeClass?: string;
}) {
  if (!imageUrl) {
    return (
      <div
        aria-hidden="true"
        className={`${sizeClass} shrink-0 rounded-xl border border-[#E5DDD2] bg-[#F3ECE2]`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} relative shrink-0 overflow-hidden rounded-xl border border-[#E5DDD2] bg-[#F3ECE2]`}
    >
      <Image
        src={imageUrl}
        alt={alt}
        fill
        sizes="80px"
        className="object-cover"
      />
    </div>
  );
}

function QuantityControls({
  itemId,
  quantity,
  onDecrement,
  onIncrement,
  onRemove,
}: {
  itemId: string;
  quantity: number;
  onDecrement: () => void;
  onIncrement: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
      <div className="inline-flex items-center rounded-full border border-[#E5DDD2] bg-[#FAF7F2]">
        <button
          type="button"
          onClick={onDecrement}
          aria-label="Decrease quantity"
          className="flex h-8 w-8 items-center justify-center rounded-l-full text-sm font-medium text-[#1F1915] transition hover:bg-[#F3ECE2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C]"
        >
          −
        </button>
        <span
          data-testid={`qty-value-${itemId}`}
          className="min-w-[2rem] text-center text-sm font-medium text-[#1F1915]"
        >
          {quantity}
        </span>
        <button
          type="button"
          onClick={onIncrement}
          aria-label="Increase quantity"
          className="flex h-8 w-8 items-center justify-center rounded-r-full text-sm font-medium text-[#1F1915] transition hover:bg-[#F3ECE2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C]"
        >
          +
        </button>
      </div>

      <button
        type="button"
        onClick={onRemove}
        className="rounded text-xs font-medium text-[#6B5B50] underline underline-offset-4 transition hover:text-[#1F1915] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C]"
      >
        Remove
      </button>
    </div>
  );
}

function SingleBagItemCard({
  item,
  onUpdateQuantity,
  onRemove,
}: {
  item: SingleBagItem;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <article
      data-testid={`bag-item-${item.id}`}
      className="rounded-2xl border border-[#E5DDD2] bg-[#FAF7F2] p-4 sm:p-5"
    >
      <div className="flex gap-4">
        <SlipperThumbnail imageUrl={item.imageUrl} alt={item.slipperName} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
                {SECTION_LABELS[item.section]}
              </p>
              <Link
                href={`/slipper/${item.slipperSlug}`}
                className="font-display text-xl font-medium text-[#1F1915] hover:underline"
              >
                {item.slipperName}
              </Link>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#6B5B50]">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full border border-[#1F1915]/15"
                style={{ backgroundColor: item.colourHex }}
              />
              <span>{item.colourName}</span>
            </span>
            <span>Size {item.size}</span>
          </div>

          <QuantityControls
            itemId={item.id}
            quantity={item.quantity}
            onDecrement={() => onUpdateQuantity(item.id, item.quantity - 1)}
            onIncrement={() => onUpdateQuantity(item.id, item.quantity + 1)}
            onRemove={() => onRemove(item.id)}
          />
        </div>
      </div>
    </article>
  );
}

function PartnerRow({
  label,
  partner,
}: {
  label: string;
  partner: CoupleSetPartner;
}) {
  return (
    <div className="flex gap-3 rounded-xl bg-[#F3ECE2]/60 p-3">
      <SlipperThumbnail
        imageUrl={partner.imageUrl}
        alt={partner.slipperName}
        sizeClass="h-16 w-16"
      />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#6B5B50]">
          {label} • {SECTION_LABELS[partner.section]}
        </p>
        <Link
          href={`/slipper/${partner.slipperSlug}`}
          className="font-display text-lg font-medium text-[#1F1915] hover:underline"
        >
          {partner.slipperName}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B5B50]">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full border border-[#1F1915]/15"
              style={{ backgroundColor: partner.colourHex }}
            />
            <span>{partner.colourName}</span>
          </span>
          <span>Size {partner.size}</span>
        </div>
      </div>
    </div>
  );
}

function CoupleSetBagItemCard({
  item,
  onUpdateQuantity,
  onRemove,
}: {
  item: CoupleSetBagItem;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <article
      data-testid={`bag-item-${item.id}`}
      className="rounded-2xl border border-[#E5DDD2] bg-[#FAF7F2] p-4 sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center rounded-full bg-[#F3ECE2] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
          Couple Set
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <PartnerRow label="Partner 1" partner={item.partner1} />
        <PartnerRow label="Partner 2" partner={item.partner2} />
      </div>

      <QuantityControls
        itemId={item.id}
        quantity={item.quantity}
        onDecrement={() => onUpdateQuantity(item.id, item.quantity - 1)}
        onIncrement={() => onUpdateQuantity(item.id, item.quantity + 1)}
        onRemove={() => onRemove(item.id)}
      />
    </article>
  );
}

function renderBagItem(
  item: BagItem,
  onUpdateQuantity: (id: string, quantity: number) => void,
  onRemove: (id: string) => void
) {
  if (item.kind === "single") {
    return (
      <SingleBagItemCard
        key={item.id}
        item={item}
        onUpdateQuantity={onUpdateQuantity}
        onRemove={onRemove}
      />
    );
  }

  return (
    <CoupleSetBagItemCard
      key={item.id}
      item={item}
      onUpdateQuantity={onUpdateQuantity}
      onRemove={onRemove}
    />
  );
}

/**
 * Shopper Bag view showing Single Items and Couple Sets, a Name-only
 * WhatsApp Inquiry form, and a sticky WhatsApp handoff bar.
 */
export function BagView({ settings }: BagViewProps) {
  const { items, unitCount, isHydrated, updateQuantity, removeItem } = useBag();
  const [customerName, setCustomerName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [submittedWaUrl, setSubmittedWaUrl] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = customerName.trim();
    if (!trimmedName) {
      setNameError("Please enter your name to continue on WhatsApp.");
      return;
    }

    setNameError(null);

    const message = formatWhatsAppMessage(trimmedName, items, settings);
    const waUrl = buildWhatsAppUrl(settings.whatsappNumber, message);
    setSubmittedWaUrl(waUrl);

    void fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: trimmedName,
        items,
        messageText: message,
      }),
      keepalive: true,
    }).catch(() => undefined);

    const opened = window.open(waUrl, "_blank", "noopener,noreferrer");
    if (!opened) {
      window.location.assign(waUrl);
    }
  }

  if (!isHydrated) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <h1 className="font-display text-3xl font-medium text-[#1F1915] sm:text-4xl">
          Your Bag
        </h1>
        <p className="mt-4 text-sm text-[#6B5B50]">Loading your Bag...</p>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#8C5A3C]">
          Bag
        </p>
        <h1 className="mt-2 font-display text-3xl font-medium text-[#1F1915] sm:text-4xl">
          Your Bag is empty
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#6B5B50]">
          Select any Slipper or build a matching Couple Set, then send your Bag
          directly to our Vendor on WhatsApp for availability and delivery
          details.
        </p>
        <div className="mt-8">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-[#1F1915] px-7 py-3.5 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#3A3029] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C5A3C]"
          >
            Explore Slippers
          </Link>
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto max-w-4xl px-4 pt-8 pb-28 sm:px-6 sm:pt-12"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DDD2] pb-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#8C5A3C]">
            WhatsApp Inquiry
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium text-[#1F1915] sm:text-4xl">
            Your Bag
          </h1>
        </div>
        <p className="text-sm text-[#6B5B50]">
          {unitCount} {unitCount === 1 ? "pair" : "pairs"} selected
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {items.map((item) => renderBagItem(item, updateQuantity, removeItem))}
      </div>

      <section className="mt-8 rounded-2xl border border-[#E5DDD2] bg-[#F3ECE2]/70 p-5 sm:p-6">
        <label
          htmlFor="customer-name"
          className="block text-sm font-medium text-[#1F1915]"
        >
          Your Name
        </label>
        <p className="mt-1 text-xs text-[#6B5B50]">
          Only your name is needed so we can greet you and reply on WhatsApp.
        </p>
        <input
          id="customer-name"
          name="customerName"
          type="text"
          required
          autoComplete="name"
          placeholder="e.g. Adebayo"
          value={customerName}
          onChange={(event) => {
            setCustomerName(event.target.value);
            if (nameError && event.target.value.trim()) {
              setNameError(null);
            }
          }}
          aria-invalid={nameError ? "true" : "false"}
          aria-describedby={nameError ? "customer-name-error" : undefined}
          className="mt-3 w-full rounded-xl border border-[#E5DDD2] bg-[#FAF7F2] px-4 py-3 text-sm text-[#1F1915] placeholder:text-[#6B5B50]/60 focus:border-[#8C5A3C] focus:outline-none"
        />
        {nameError ? (
          <p
            id="customer-name-error"
            role="alert"
            className="mt-2 text-xs font-medium text-[#9B2C2C]"
          >
            {nameError}
          </p>
        ) : null}

        {submittedWaUrl ? (
          <p className="mt-4 text-xs text-[#6B5B50]">
            If WhatsApp did not open automatically,{" "}
            <a
              href={submittedWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#1E6B47] underline underline-offset-4"
            >
              Open WhatsApp Chat
            </a>
            .
          </p>
        ) : null}
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E5DDD2] bg-[#FAF7F2]/95 px-4 py-3 backdrop-blur-sm sm:static sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0">
        <div className="mx-auto max-w-4xl">
          <button
            type="submit"
            className="flex w-full items-center justify-center rounded-full bg-[#1E6B47] px-6 py-3.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#175538] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E6B47]"
          >
            Order on WhatsApp
          </button>
        </div>
      </div>
    </form>
  );
}
