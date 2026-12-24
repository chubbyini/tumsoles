import { describe, expect, it } from "vitest";
import type { CoupleSetBagItem, SingleBagItem, StoreSettings } from "@/domain/types";
import {
  buildDirectWhatsAppUrl,
  buildWhatsAppUrl,
  formatWhatsAppMessage,
} from "@/domain/whatsapp";

type WhatsAppSettings = Pick<StoreSettings, "brandName" | "whatsappGreeting">;

const defaultSettings: WhatsAppSettings = {
  brandName: "Tumssoles",
  whatsappGreeting: "Hello Tumssoles!",
};

function makeSingleItem(overrides: Partial<SingleBagItem> = {}): SingleBagItem {
  return {
    kind: "single",
    id: "single-1",
    slipperId: "slipper-akoka",
    slipperName: "Akoka Weave",
    slipperSlug: "akoka-weave",
    section: "male",
    colourId: "col-espresso",
    colourName: "Espresso",
    colourHex: "#3B281E",
    size: "43",
    quantity: 1,
    imageUrl: "/demo/akoka-weave-1.svg",
    ...overrides,
  };
}

function makeCoupleSetItem(overrides: Partial<CoupleSetBagItem> = {}): CoupleSetBagItem {
  return {
    kind: "couple-set",
    id: "couple-1",
    partner1: {
      slipperId: "slipper-akoka",
      slipperName: "Akoka Weave",
      slipperSlug: "akoka-weave",
      section: "male",
      colourId: "col-espresso",
      colourName: "Espresso",
      colourHex: "#3B281E",
      size: "43",
      imageUrl: "/demo/akoka-weave-1.svg",
    },
    partner2: {
      slipperId: "slipper-lekki",
      slipperName: "Lekki Strap",
      slipperSlug: "lekki-strap",
      section: "female",
      colourId: "col-espresso",
      colourName: "Espresso",
      colourHex: "#3B281E",
      size: "39",
      imageUrl: "/demo/lekki-strap-1.svg",
    },
    quantity: 2,
    ...overrides,
  };
}

describe("formatWhatsAppMessage", () => {
  it("formats Single Items and Couple Sets matching Section 6.4 with trimmed Customer Name", () => {
    const items = [
      makeSingleItem({
        slipperName: "Akoka Weave",
        section: "male",
        colourName: "Espresso",
        size: "43",
        quantity: 1,
      }),
      makeCoupleSetItem({
        quantity: 2,
      }),
    ];

    const message = formatWhatsAppMessage("  Tunde Adebayo  ", items, defaultSettings);

    expect(message).toBe(
      [
        "Hello Tumssoles! My name is Tunde Adebayo.",
        "I'd like to inquire about the following from your catalogue:",
        "",
        "1. Akoka Weave (Male)",
        "   Colour: Espresso | Size: 43 | Qty: 1",
        "",
        "2. Couple Set (Qty: 2)",
        "   • Partner 1: Akoka Weave — Espresso, Size 43",
        "   • Partner 2: Lekki Strap — Espresso, Size 39",
        "",
        "Please let me know the prices and availability. Thank you!",
      ].join("\n")
    );
  });

  it("formats female and unisex section labels cleanly", () => {
    const items = [
      makeSingleItem({
        id: "s-female",
        slipperName: "Moremi Mule",
        section: "female",
        colourName: "Terracotta",
        size: "39",
        quantity: 1,
      }),
      makeSingleItem({
        id: "s-unisex",
        slipperName: "Yaba Slide",
        section: "unisex",
        colourName: "Sand",
        size: "41",
        quantity: 3,
      }),
    ];

    const message = formatWhatsAppMessage("Zainab", items, defaultSettings);

    expect(message).toContain("1. Moremi Mule (Female)\n   Colour: Terracotta | Size: 39 | Qty: 1");
    expect(message).toContain("2. Yaba Slide (Unisex)\n   Colour: Sand | Size: 41 | Qty: 3");
  });

  it("uses custom whatsappGreeting when provided and falls back to brandName or Tumssoles when blank", () => {
    const items = [makeSingleItem()];

    const customGreeting = formatWhatsAppMessage("Chidi", items, {
      brandName: "Akoka Soles",
      whatsappGreeting: "Good afternoon, Akoka Soles!",
    });
    expect(customGreeting.startsWith("Good afternoon, Akoka Soles! My name is Chidi.\n")).toBe(
      true
    );

    const blankGreeting = formatWhatsAppMessage("Chidi", items, {
      brandName: "Akoka Soles",
      whatsappGreeting: "   ",
    });
    expect(blankGreeting.startsWith("Hello Akoka Soles! My name is Chidi.\n")).toBe(true);

    const blankBoth = formatWhatsAppMessage("Chidi", items, {
      brandName: "   ",
      whatsappGreeting: "",
    });
    expect(blankBoth.startsWith("Hello Tumssoles! My name is Chidi.\n")).toBe(true);
  });

  it("contains zero prices, currency symbols, or totals", () => {
    const message = formatWhatsAppMessage(
      "Tolu",
      [makeSingleItem({ quantity: 2 }), makeCoupleSetItem({ quantity: 1 })],
      defaultSettings
    );

    expect(message).not.toMatch(/[₦$€£]/);
    expect(message).not.toMatch(/\b(NGN|USD|EUR|GBP|total|subtotal)\b/i);
  });

  it("handles an empty Bag and blank customerName without malformed blank lines", () => {
    const message = formatWhatsAppMessage("   ", [], defaultSettings);

    expect(message).toBe(
      [
        "Hello Tumssoles!",
        "I'd like to inquire about the following from your catalogue:",
        "",
        "Please let me know the prices and availability. Thank you!",
      ].join("\n")
    );
  });
});

describe("buildWhatsAppUrl", () => {
  it("normalizes Nigerian local and international numbers and encodes message text", () => {
    const message = formatWhatsAppMessage(
      "Tunde",
      [makeSingleItem(), makeCoupleSetItem()],
      defaultSettings
    );

    const fromLocal = buildWhatsAppUrl("08031234567", message);
    const fromIntl = buildWhatsAppUrl("+234 803-123-4567", message);

    expect(fromLocal).toBe(`https://wa.me/2348031234567?text=${encodeURIComponent(message)}`);
    expect(fromIntl).toBe(fromLocal);

    const parsed = new URL(fromLocal);
    expect(parsed.origin).toBe("https://wa.me");
    expect(parsed.pathname).toBe("/2348031234567");
    expect(parsed.searchParams.get("text")).toBe(message);
  });

  it("throws an Error when whatsappNumber is invalid", () => {
    expect(() => buildWhatsAppUrl("abc", "Hello")).toThrow();
    expect(() => buildWhatsAppUrl("", "Hello")).toThrow();
    expect(() => buildWhatsAppUrl("123", "Hello")).toThrow();
  });
});

describe("buildDirectWhatsAppUrl", () => {
  it("builds a direct custom-design WhatsApp URL without requiring a Bag", () => {
    const url = buildDirectWhatsAppUrl({
      brandName: "Tumssoles",
      whatsappNumber: "08031234567",
      whatsappGreeting: "Hello Tumssoles!",
    });

    expect(url).not.toBeNull();
    const parsed = new URL(url!);
    expect(parsed.origin).toBe("https://wa.me");
    expect(parsed.pathname).toBe("/2348031234567");
    expect(parsed.searchParams.get("text")).toBe(
      "Hello Tumssoles! I have a slipper design in mind and would love to inquire about making a pair."
    );
  });

  it("returns null when whatsappNumber is invalid", () => {
    expect(
      buildDirectWhatsAppUrl({
        brandName: "Tumssoles",
        whatsappNumber: "invalid",
        whatsappGreeting: "Hello!",
      })
    ).toBeNull();
  });
});
