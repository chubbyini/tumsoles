import fs from "node:fs";
import path from "node:path";
import { describe, expect, expectTypeOf, it } from "vitest";
import type {
  BagItem,
  Colour,
  CoupleSetBagItem,
  CoupleSetPartner,
  InquiryLog,
  InquiryLogItem,
  Section,
  SingleBagItem,
  Slipper,
  SlipperImage,
  StoreSettings,
} from "@/domain/types";

const TYPES_FILE_PATH = path.resolve(process.cwd(), "src/domain/types.ts");

function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
}

describe("Tumssoles domain types (GLOSSARY-aligned, zero-price invariant)", () => {
  it("contains zero price, currency, discount, or amount fields in src/domain/types.ts", () => {
    const rawSource = fs.readFileSync(TYPES_FILE_PATH, "utf8");
    const codeOnly = stripComments(rawSource);

    const forbiddenTerms = [
      "price",
      "prices",
      "currency",
      "discount",
      "amount",
      "subtotal",
      "total",
      "cost",
      "ngn",
      "₦",
      "$",
    ];

    for (const term of forbiddenTerms) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = /^[a-z]+$/i.test(term)
        ? new RegExp(`\\b${escaped}\\b`, "i")
        : new RegExp(escaped, "i");
      expect(codeOnly, `Unexpected forbidden term "${term}" in domain types`).not.toMatch(pattern);
    }
  });

  it("defines canonical GLOSSARY terms and avoids deprecated synonyms", () => {
    const rawSource = fs.readFileSync(TYPES_FILE_PATH, "utf8");
    const codeOnly = stripComments(rawSource);

    const avoidedTerms = [
      "cart",
      "basket",
      "checkout",
      "sku",
      "bundle",
      "combo",
      "invoice",
      "department",
      "gender",
    ];

    for (const term of avoidedTerms) {
      expect(codeOnly, `Avoided term "${term}" found in domain types`).not.toMatch(
        new RegExp(`\\b${term}\\b`, "i")
      );
    }
  });

  it("matches the exact Section, Colour, SlipperImage, Slipper, and StoreSettings contracts", () => {
    expectTypeOf<Section>().toEqualTypeOf<"male" | "female" | "unisex">();

    const colour: Colour = {
      id: "col-espresso",
      name: "Espresso",
      hex: "#3B281E",
      sortOrder: 1,
    };

    const image: SlipperImage = {
      id: "img-1",
      slipperId: "slip-1",
      storagePath: "slippers/akoka-weave-1.svg",
      url: "/demo/akoka-weave-1.svg",
      isCover: true,
      sortOrder: 0,
    };

    const slipper: Slipper = {
      id: "slip-1",
      name: "Akoka Weave",
      slug: "akoka-weave",
      section: "male",
      description: "Handcrafted cross-strap palm slipper.",
      highlights: ["Cushioned leather footbed", "Durable rubber outsole"],
      isAvailable: true,
      featured: true,
      sortOrder: 1,
      images: [image],
      colours: [colour],
      sizes: ["40", "41", "42", "43"],
    };

    const settings: StoreSettings = {
      brandName: "Tumssoles",
      whatsappNumber: "2348012345678",
      campusTrustLine: "Handcrafted in Lagos • UNILAG Campus & Hostel Delivery",
      whatsappGreeting: "Hello Tumssoles!",
    };

    expect(slipper.section).toBe("male");
    expect(settings.brandName).toBe("Tumssoles");
  });

  it("supports SingleBagItem, CoupleSetBagItem, BagItem union, and InquiryLog", () => {
    const single: SingleBagItem = {
      kind: "single",
      id: "bag-single-1",
      slipperId: "slip-1",
      slipperName: "Akoka Weave",
      slipperSlug: "akoka-weave",
      section: "male",
      colourId: "col-espresso",
      colourName: "Espresso",
      colourHex: "#3B281E",
      size: "43",
      quantity: 1,
      imageUrl: "/demo/akoka-weave-1.svg",
    };

    const partner1: CoupleSetPartner = {
      slipperId: "slip-1",
      slipperName: "Akoka Weave",
      slipperSlug: "akoka-weave",
      section: "male",
      colourId: "col-espresso",
      colourName: "Espresso",
      colourHex: "#3B281E",
      size: "43",
      imageUrl: "/demo/akoka-weave-1.svg",
    };

    const partner2: CoupleSetPartner = {
      slipperId: "slip-2",
      slipperName: "Lekki Strap",
      slipperSlug: "lekki-strap",
      section: "female",
      colourId: "col-espresso",
      colourName: "Espresso",
      colourHex: "#3B281E",
      size: "39",
      imageUrl: "/demo/lekki-strap-1.svg",
    };

    const coupleSet: CoupleSetBagItem = {
      kind: "couple-set",
      id: "bag-couple-1",
      partner1,
      partner2,
      quantity: 1,
    };

    const bagItems: BagItem[] = [single, coupleSet];
    const inquiryItems: InquiryLogItem[] = bagItems;

    const inquiry: InquiryLog = {
      id: "inq-1",
      customerName: "Tunde",
      items: inquiryItems,
      messageText: "Hello Tumssoles! My name is Tunde.",
      createdAt: "2026-12-23T12:00:00.000Z",
    };

    expect(inquiry.items).toHaveLength(2);
    expect(inquiry.items[0].kind).toBe("single");
    expect(inquiry.items[1].kind).toBe("couple-set");
  });
});
