import { describe, expect, it } from "vitest";
import {
  colourInputSchema,
  inquiryInputSchema,
  normalizeWhatsAppNumber,
  slipperInputSchema,
  slugifySlipperName,
  storeSettingsInputSchema,
} from "@/domain/validation";

describe("normalizeWhatsAppNumber", () => {
  it("normalizes formatted Nigerian international numbers", () => {
    expect(normalizeWhatsAppNumber("+234 803-123-4567")).toBe("2348031234567");
    expect(normalizeWhatsAppNumber("+234 (803) 123 4567")).toBe("2348031234567");
    expect(normalizeWhatsAppNumber("  234 803 123 4567  ")).toBe("2348031234567");
  });

  it("normalizes Nigerian local 11-digit mobile numbers to 234...", () => {
    expect(normalizeWhatsAppNumber("08031234567")).toBe("2348031234567");
    expect(normalizeWhatsAppNumber("(0803) 123-4567")).toBe("2348031234567");
    expect(normalizeWhatsAppNumber("0701 234 5678")).toBe("2347012345678");
    expect(normalizeWhatsAppNumber("0901-234-5678")).toBe("2349012345678");
  });

  it("normalizes +234 0803... redundant trunk-zero Nigerian numbers", () => {
    expect(normalizeWhatsAppNumber("+234 0803 123 4567")).toBe("2348031234567");
    expect(normalizeWhatsAppNumber("23408031234567")).toBe("2348031234567");
    expect(normalizeWhatsAppNumber("+234 (0) 803-123-4567")).toBe("2348031234567");
  });

  it("keeps standard international E.164 digits between 10 and 15 digits", () => {
    expect(normalizeWhatsAppNumber("+44 7911 123456")).toBe("447911123456");
    expect(normalizeWhatsAppNumber("+1 (415) 555-2671")).toBe("14155552671");
    expect(normalizeWhatsAppNumber("1234567890")).toBe("1234567890");
    expect(normalizeWhatsAppNumber("123456789012345")).toBe("123456789012345");
  });

  it("returns null for non-numeric, empty, too-short, or too-long inputs", () => {
    expect(normalizeWhatsAppNumber("abc")).toBeNull();
    expect(normalizeWhatsAppNumber("123")).toBeNull();
    expect(normalizeWhatsAppNumber("")).toBeNull();
    expect(normalizeWhatsAppNumber("   ")).toBeNull();
    expect(normalizeWhatsAppNumber("+234 803 abc 4567")).toBeNull();
    expect(normalizeWhatsAppNumber("0123456789")).toBeNull();
    expect(normalizeWhatsAppNumber("002348031234567")).toBeNull();
    expect(normalizeWhatsAppNumber("1234567890123456")).toBeNull();
    expect(normalizeWhatsAppNumber("234+8031234567")).toBeNull();
  });
});

describe("slugifySlipperName", () => {
  it("lowercases, trims, replaces non-alphanumerics, collapses repeats, and trims edge hyphens", () => {
    expect(slugifySlipperName("Akoka Weave")).toBe("akoka-weave");
    expect(slugifySlipperName("  Akoka   Weave (Male)! ")).toBe("akoka-weave-male");
    expect(slugifySlipperName("---Lekki & Strap---")).toBe("lekki-strap");
    expect(slugifySlipperName("Yaba  Slide  2026")).toBe("yaba-slide-2026");
    expect(slugifySlipperName("   ")).toBe("");
  });
});

describe("slipperInputSchema", () => {
  const validSlipper = {
    name: "Akoka Weave",
    slug: "akoka-weave",
    section: "male" as const,
    description: "Handcrafted cross-strap palm slipper.",
    highlights: ["Cushioned leather footbed", "Durable rubber outsole"],
    isAvailable: true,
    featured: true,
    colourIds: ["col-espresso"],
    sizes: ["41", "42", "43"],
  };

  it("accepts valid Slipper inputs across male, female, and unisex sections", () => {
    expect(slipperInputSchema.safeParse(validSlipper).success).toBe(true);
    expect(slipperInputSchema.safeParse({ ...validSlipper, section: "female" }).success).toBe(true);
    expect(slipperInputSchema.safeParse({ ...validSlipper, section: "unisex" }).success).toBe(true);
  });

  it("rejects invalid section, blank name, invalid slug, or empty colours/sizes", () => {
    expect(slipperInputSchema.safeParse({ ...validSlipper, section: "kids" }).success).toBe(false);
    expect(slipperInputSchema.safeParse({ ...validSlipper, name: "   " }).success).toBe(false);
    expect(slipperInputSchema.safeParse({ ...validSlipper, slug: "Akoka Weave" }).success).toBe(false);
    expect(slipperInputSchema.safeParse({ ...validSlipper, colourIds: [] }).success).toBe(false);
    expect(slipperInputSchema.safeParse({ ...validSlipper, sizes: [] }).success).toBe(false);
  });

  it("rejects any price or currency fields (zero-price invariant)", () => {
    expect(slipperInputSchema.safeParse({ ...validSlipper, price: 15000 }).success).toBe(false);
    expect(slipperInputSchema.safeParse({ ...validSlipper, currency: "NGN" }).success).toBe(false);
    expect(slipperInputSchema.safeParse({ ...validSlipper, amount: 12000 }).success).toBe(false);
  });
});

describe("colourInputSchema", () => {
  it("accepts valid Colour name and #RRGGBB hex", () => {
    expect(colourInputSchema.safeParse({ name: "Espresso", hex: "#3B281E" }).success).toBe(true);
    expect(colourInputSchema.safeParse({ name: "Sand", hex: "#d6c3a5" }).success).toBe(true);
  });

  it("rejects invalid hex codes, blank names, or extra fields", () => {
    expect(colourInputSchema.safeParse({ name: " ", hex: "#3B281E" }).success).toBe(false);
    expect(colourInputSchema.safeParse({ name: "Espresso", hex: "#FFF" }).success).toBe(false);
    expect(colourInputSchema.safeParse({ name: "Espresso", hex: "3B281E" }).success).toBe(false);
    expect(colourInputSchema.safeParse({ name: "Espresso", hex: "#GGGGGG" }).success).toBe(false);
    expect(colourInputSchema.safeParse({ name: "Espresso", hex: "#3B281E", price: 500 }).success).toBe(
      false
    );
  });
});

describe("storeSettingsInputSchema", () => {
  const validSettings = {
    brandName: "Tumssoles",
    whatsappNumber: "+234 803-123-4567",
    campusTrustLine: "Handcrafted in Lagos • UNILAG Campus & Hostel Delivery",
    whatsappGreeting: "Hello Tumssoles!",
  };

  it("validates and normalizes Nigerian local and international WhatsApp numbers", () => {
    const intlResult = storeSettingsInputSchema.safeParse(validSettings);
    expect(intlResult.success).toBe(true);
    if (intlResult.success) {
      expect(intlResult.data.whatsappNumber).toBe("2348031234567");
    }

    const localResult = storeSettingsInputSchema.safeParse({
      ...validSettings,
      whatsappNumber: "08031234567",
    });
    expect(localResult.success).toBe(true);
    if (localResult.success) {
      expect(localResult.data.whatsappNumber).toBe("2348031234567");
    }
  });

  it("rejects invalid WhatsApp numbers and blank required fields", () => {
    expect(
      storeSettingsInputSchema.safeParse({ ...validSettings, whatsappNumber: "abc" }).success
    ).toBe(false);
    expect(
      storeSettingsInputSchema.safeParse({ ...validSettings, whatsappNumber: "123" }).success
    ).toBe(false);
    expect(
      storeSettingsInputSchema.safeParse({ ...validSettings, brandName: " " }).success
    ).toBe(false);
    expect(
      storeSettingsInputSchema.safeParse({ ...validSettings, campusTrustLine: "" }).success
    ).toBe(false);
    expect(
      storeSettingsInputSchema.safeParse({ ...validSettings, whatsappGreeting: "" }).success
    ).toBe(false);
  });
});

describe("inquiryInputSchema", () => {
  const singleItem = {
    kind: "single" as const,
    id: "bag-single-1",
    slipperId: "slip-1",
    slipperName: "Akoka Weave",
    slipperSlug: "akoka-weave",
    section: "male" as const,
    colourId: "col-espresso",
    colourName: "Espresso",
    colourHex: "#3B281E",
    size: "43",
    quantity: 1,
    imageUrl: "/demo/akoka-weave-1.svg",
  };

  const coupleSetItem = {
    kind: "couple-set" as const,
    id: "bag-couple-1",
    partner1: {
      slipperId: "slip-1",
      slipperName: "Akoka Weave",
      slipperSlug: "akoka-weave",
      section: "male" as const,
      colourId: "col-espresso",
      colourName: "Espresso",
      colourHex: "#3B281E",
      size: "43",
      imageUrl: "/demo/akoka-weave-1.svg",
    },
    partner2: {
      slipperId: "slip-2",
      slipperName: "Lekki Strap",
      slipperSlug: "lekki-strap",
      section: "female" as const,
      colourId: "col-espresso",
      colourName: "Espresso",
      colourHex: "#3B281E",
      size: "39",
      imageUrl: "/demo/lekki-strap-1.svg",
    },
    quantity: 2,
  };

  it("accepts valid WhatsApp Inquiry payloads with Single Items and Couple Sets", () => {
    const result = inquiryInputSchema.safeParse({
      customerName: "Tunde",
      items: [singleItem, coupleSetItem],
      messageText: "Hello Tumssoles! My name is Tunde.",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty customerName, empty items, invalid quantity, or injected price fields", () => {
    expect(
      inquiryInputSchema.safeParse({
        customerName: "   ",
        items: [singleItem],
        messageText: "Hello",
      }).success
    ).toBe(false);

    expect(
      inquiryInputSchema.safeParse({
        customerName: "Tunde",
        items: [],
        messageText: "Hello",
      }).success
    ).toBe(false);

    expect(
      inquiryInputSchema.safeParse({
        customerName: "Tunde",
        items: [{ ...singleItem, quantity: 0 }],
        messageText: "Hello",
      }).success
    ).toBe(false);

    expect(
      inquiryInputSchema.safeParse({
        customerName: "Tunde",
        items: [{ ...singleItem, price: 15000 }],
        messageText: "Hello",
      }).success
    ).toBe(false);

    expect(
      inquiryInputSchema.safeParse({
        customerName: "Tunde",
        items: [singleItem],
        messageText: "Hello",
        total: 15000,
      }).success
    ).toBe(false);
  });
});
