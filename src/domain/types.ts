/**
 * Canonical catalogue audience grouping for a Slipper.
 * "unisex" styles appear in both Male and Female storefront views.
 */
export type Section = "male" | "female" | "unisex";

/**
 * Shared canonical shade with a name and swatch shared across Slippers
 * so Couple Sets can be colour-matched reliably.
 */
export interface Colour {
  id: string;
  name: string;
  hex: string;
  sortOrder: number;
}

/**
 * Gallery photograph belonging to a Slipper.
 */
export interface SlipperImage {
  id: string;
  slipperId: string;
  storagePath: string;
  url: string;
  isCover: boolean;
  sortOrder: number;
}

/**
 * Footwear style offered by Tumssoles with its gallery, available Colours,
 * available EU sizes, and availability status.
 */
export interface Slipper {
  id: string;
  name: string;
  slug: string;
  section: Section;
  description: string;
  highlights: string[];
  isAvailable: boolean;
  featured: boolean;
  sortOrder: number;
  images: SlipperImage[];
  colours: Colour[];
  sizes: string[];
}

/**
 * Vendor-editable storefront and WhatsApp Inquiry configuration.
 */
export interface StoreSettings {
  brandName: string;
  whatsappNumber: string;
  campusTrustLine: string;
  whatsappGreeting: string;
}

/**
 * Bag entry for one Slipper in a chosen Colour, Size, and unit quantity.
 */
export interface SingleBagItem {
  kind: "single";
  id: string;
  slipperId: string;
  slipperName: string;
  slipperSlug: string;
  section: Section;
  colourId: string;
  colourName: string;
  colourHex: string;
  size: string;
  quantity: number;
  imageUrl?: string;
}

/**
 * Configuration for one half of a Couple Set Bag entry.
 */
export interface CoupleSetPartner {
  slipperId: string;
  slipperName: string;
  slipperSlug: string;
  section: Section;
  colourId: string;
  colourName: string;
  colourHex: string;
  size: string;
  imageUrl?: string;
}

/**
 * Bag entry pairing two Slippers (Partner 1 and Partner 2), usually matched
 * in the same Colour, each with its own Size, plus a set quantity.
 */
export interface CoupleSetBagItem {
  kind: "couple-set";
  id: string;
  partner1: CoupleSetPartner;
  partner2: CoupleSetPartner;
  quantity: number;
}

/**
 * Discriminated union of entries stored in the shopper's Bag.
 */
export type BagItem = SingleBagItem | CoupleSetBagItem;

/**
 * Bag entry snapshot persisted inside a WhatsApp Inquiry log.
 */
export type InquiryLogItem = BagItem;

/**
 * Read-only record of a WhatsApp Inquiry initiated by a shopper.
 */
export interface InquiryLog {
  id: string;
  customerName: string;
  items: InquiryLogItem[];
  messageText: string;
  createdAt: string;
}
