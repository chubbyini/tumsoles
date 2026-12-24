import type { BagItem, Section, StoreSettings } from "@/domain/types";
import { normalizeWhatsAppNumber } from "@/domain/validation";

const SECTION_LABELS: Record<Section, string> = {
  male: "Male",
  female: "Female",
  unisex: "Unisex",
};

const INQUIRY_INTRO_LINE = "I'd like to inquire about the following from your catalogue:";
const INQUIRY_CLOSING_LINE = "Please let me know the prices and availability. Thank you!";

function formatBagItem(item: BagItem, index: number): string {
  const position = index + 1;

  if (item.kind === "single") {
    return [
      `${position}. ${item.slipperName} (${SECTION_LABELS[item.section]})`,
      `   Colour: ${item.colourName} | Size: ${item.size} | Qty: ${item.quantity}`,
    ].join("\n");
  }

  return [
    `${position}. Couple Set (Qty: ${item.quantity})`,
    `   • Partner 1: ${item.partner1.slipperName} — ${item.partner1.colourName}, Size ${item.partner1.size}`,
    `   • Partner 2: ${item.partner2.slipperName} — ${item.partner2.colourName}, Size ${item.partner2.size}`,
  ].join("\n");
}

/**
 * Formats a shopper's Bag and Name into a price-free WhatsApp Inquiry message
 * matching Section 6.4 of the Tumssoles specification.
 */
export function formatWhatsAppMessage(
  customerName: string,
  items: BagItem[],
  settings: Pick<StoreSettings, "brandName" | "whatsappGreeting">
): string {
  const brandName = settings.brandName.trim() || "Tumssoles";
  const greeting = settings.whatsappGreeting.trim() || `Hello ${brandName}!`;
  const trimmedName = customerName.trim();
  const openingLine = trimmedName ? `${greeting} My name is ${trimmedName}.` : greeting;

  const header = `${openingLine}\n${INQUIRY_INTRO_LINE}`;
  const itemBlocks = items.map((item, index) => formatBagItem(item, index));

  return [header, ...itemBlocks, INQUIRY_CLOSING_LINE].join("\n\n");
}

/**
 * Builds a normalized `https://wa.me/<digits>?text=...` URL for a WhatsApp Inquiry.
 * Throws if `whatsappNumber` cannot be normalized.
 */
export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const normalized = normalizeWhatsAppNumber(whatsappNumber);
  if (!normalized) {
    throw new Error("Invalid WhatsApp number");
  }

  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a direct-to-WhatsApp inquiry URL for shoppers who already have a
 * custom design in mind and want to chat without building a Bag first.
 * Returns null if `whatsappNumber` cannot be normalized.
 */
export function buildDirectWhatsAppUrl(
  settings: Pick<
    StoreSettings,
    "brandName" | "whatsappNumber" | "whatsappGreeting"
  >,
  customPrompt = "I have a slipper design in mind and would love to inquire about making a pair."
): string | null {
  const normalized = normalizeWhatsAppNumber(settings.whatsappNumber);
  if (!normalized) {
    return null;
  }

  const brandName = settings.brandName.trim() || "Tumssoles";
  const greeting = settings.whatsappGreeting.trim() || `Hello ${brandName}!`;
  const prompt = customPrompt.trim();
  const message = prompt ? `${greeting} ${prompt}` : greeting;

  return buildWhatsAppUrl(normalized, message);
}
