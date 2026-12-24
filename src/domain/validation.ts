import { z } from "zod";
import type { CoupleSetBagItem, Section, SingleBagItem } from "@/domain/types";

const SECTIONS = ["male", "female", "unisex"] as const satisfies readonly Section[];
const HEX_COLOUR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const sectionSchema = z.enum(SECTIONS);

/**
 * Normalizes Nigerian local/international and E.164 WhatsApp numbers into
 * bare digits (10–15 digits, no leading `+` or `0`), or returns `null` if invalid.
 */
export function normalizeWhatsAppNumber(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  const withoutLeadingPlus = trimmed.startsWith("+") ? trimmed.slice(1) : trimmed;
  const compact = withoutLeadingPlus.replace(/[\s\-()]+/g, "");

  if (!/^\d+$/.test(compact)) {
    return null;
  }

  let digits = compact;
  if (/^0[1-9]\d{9}$/.test(compact)) {
    digits = `234${compact.slice(1)}`;
  } else if (/^2340[1-9]\d{9}$/.test(compact)) {
    digits = `234${compact.slice(4)}`;
  }

  if (!/^[1-9]\d{9,14}$/.test(digits)) {
    return null;
  }

  return digits;
}

/**
 * Converts a Slipper name into a lowercase URL slug with single hyphens.
 */
export function slugifySlipperName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Strict validation schema for Vendor Slipper create/update payloads.
 * Accepts zero pricing or currency fields.
 */
export const slipperInputSchema = z.strictObject({
  name: z.string().trim().min(1, "Slipper name is required"),
  slug: z
    .string()
    .trim()
    .min(1, "Slipper slug is required")
    .regex(SLUG_REGEX, "Slug must contain lowercase letters, numbers, and hyphens"),
  section: sectionSchema,
  description: z.string().trim(),
  highlights: z.array(z.string().trim().min(1, "Highlight cannot be empty")),
  isAvailable: z.boolean(),
  featured: z.boolean(),
  colourIds: z.array(z.string().trim().min(1)).min(1, "Select at least one Colour"),
  sizes: z.array(z.string().trim().min(1)).min(1, "Select at least one size"),
});

/**
 * Strict validation schema for shared Colour entries (`#RRGGBB` swatch).
 */
export const colourInputSchema = z.strictObject({
  name: z.string().trim().min(1, "Colour name is required"),
  hex: z.string().trim().regex(HEX_COLOUR_REGEX, "Hex must be in #RRGGBB format"),
});

/**
 * Strict validation schema for Vendor Store Settings with WhatsApp normalization.
 */
export const storeSettingsInputSchema = z.strictObject({
  brandName: z.string().trim().min(1, "Brand name is required"),
  whatsappNumber: z.string().transform((value, ctx) => {
    const normalized = normalizeWhatsAppNumber(value);
    if (!normalized) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a valid Nigerian or international WhatsApp number",
      });
      return z.NEVER;
    }
    return normalized;
  }),
  campusTrustLine: z.string().trim().min(1, "Campus trust line is required"),
  whatsappGreeting: z.string().trim().min(1, "WhatsApp greeting is required"),
});

const bagSlipperSnapshotFields = {
  slipperId: z.string().trim().min(1).max(120),
  slipperName: z.string().trim().min(1).max(120),
  slipperSlug: z.string().trim().min(1).max(120),
  section: sectionSchema,
  colourId: z.string().trim().min(1).max(120),
  colourName: z.string().trim().min(1).max(80),
  colourHex: z.string().trim().regex(HEX_COLOUR_REGEX, "Hex must be in #RRGGBB format"),
  size: z.string().trim().min(1).max(20),
  imageUrl: z.string().trim().min(1).max(500).optional(),
};

const singleBagItemSchema: z.ZodType<SingleBagItem> = z.strictObject({
  kind: z.literal("single"),
  id: z.string().trim().min(1),
  ...bagSlipperSnapshotFields,
  quantity: z.number().int().positive(),
});

const coupleSetPartnerSchema = z.strictObject(bagSlipperSnapshotFields);

const coupleSetBagItemSchema: z.ZodType<CoupleSetBagItem> = z.strictObject({
  kind: z.literal("couple-set"),
  id: z.string().trim().min(1),
  partner1: coupleSetPartnerSchema,
  partner2: coupleSetPartnerSchema,
  quantity: z.number().int().positive(),
});

/**
 * Strict validation schema for a Single Item or Couple Set Bag entry.
 * Rejects unexpected fields such as prices or currency metadata.
 */
export const bagItemSchema = z.union([singleBagItemSchema, coupleSetBagItemSchema]);

/**
 * Strict validation schema for WhatsApp Inquiry submission payloads.
 */
export const inquiryInputSchema = z.strictObject({
  customerName: z.string().trim().min(1, "Your name is required").max(120, "Name is too long"),
  items: z
    .array(bagItemSchema)
    .min(1, "Bag must contain at least one item")
    .max(50, "Too many items in Bag"),
  messageText: z.string().trim().min(1, "Inquiry message is required").max(4000, "Inquiry message is too long"),
});

export type SlipperInput = z.infer<typeof slipperInputSchema>;
export type ColourInput = z.infer<typeof colourInputSchema>;
export type StoreSettingsInput = z.infer<typeof storeSettingsInputSchema>;
export type InquiryInput = z.infer<typeof inquiryInputSchema>;
