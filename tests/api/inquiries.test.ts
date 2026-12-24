import { beforeEach, describe, expect, it, vi } from "vitest";
import type { BagItem } from "@/domain/types";

const mockLogWhatsAppInquiry = vi.fn();

vi.mock("@/lib/catalogue-repository", () => ({
  logWhatsAppInquiry: (...args: unknown[]) => mockLogWhatsAppInquiry(...args),
}));

const VALID_SINGLE_ITEM: BagItem = {
  kind: "single",
  id: "bag-single-1",
  slipperId: "slip-lagos-palm",
  slipperName: "Lagos Palm",
  slipperSlug: "lagos-palm",
  section: "male",
  colourId: "col-espresso",
  colourName: "Espresso",
  colourHex: "#3B281E",
  size: "43",
  quantity: 1,
  imageUrl: "/demo/lagos-palm-1.svg",
};

const VALID_COUPLE_SET_ITEM: BagItem = {
  kind: "couple-set",
  id: "bag-couple-1",
  partner1: {
    slipperId: "slip-lagos-palm",
    slipperName: "Lagos Palm",
    slipperSlug: "lagos-palm",
    section: "male",
    colourId: "col-espresso",
    colourName: "Espresso",
    colourHex: "#3B281E",
    size: "43",
    imageUrl: "/demo/lagos-palm-1.svg",
  },
  partner2: {
    slipperId: "slip-yaba-cross",
    slipperName: "Yaba Cross",
    slipperSlug: "yaba-cross",
    section: "female",
    colourId: "col-espresso",
    colourName: "Espresso",
    colourHex: "#3B281E",
    size: "39",
    imageUrl: "/demo/yaba-cross-1.svg",
  },
  quantity: 2,
};

function makeInquiryRequest(body: unknown): Request {
  return new Request("http://localhost:3000/api/inquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/inquiries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLogWhatsAppInquiry.mockResolvedValue(undefined);
  });

  it("returns 201 and logs a valid WhatsApp Inquiry with Single Item and Couple Set", async () => {
    const { POST } = await import("@/app/api/inquiries/route");

    const payload = {
      customerName: "  Tunde  ",
      items: [VALID_SINGLE_ITEM, VALID_COUPLE_SET_ITEM],
      messageText: "Hello Tumssoles! My name is Tunde.",
    };

    const response = await POST(makeInquiryRequest(payload));
    const json = (await response.json()) as { ok?: boolean; persisted?: boolean };

    expect(response.status).toBe(201);
    expect(json).toEqual({ ok: true, persisted: true });
    expect(mockLogWhatsAppInquiry).toHaveBeenCalledTimes(1);
    expect(mockLogWhatsAppInquiry).toHaveBeenCalledWith({
      customerName: "Tunde",
      items: [VALID_SINGLE_ITEM, VALID_COUPLE_SET_ITEM],
      messageText: "Hello Tumssoles! My name is Tunde.",
    });
  });

  it("returns 400 when customerName is missing or blank", async () => {
    const { POST } = await import("@/app/api/inquiries/route");

    const missingResponse = await POST(
      makeInquiryRequest({
        items: [VALID_SINGLE_ITEM],
        messageText: "Hello Tumssoles!",
      })
    );
    expect(missingResponse.status).toBe(400);
    const missingJson = (await missingResponse.json()) as { error?: string };
    expect(typeof missingJson.error).toBe("string");
    expect(missingJson.error?.length).toBeGreaterThan(0);

    const blankResponse = await POST(
      makeInquiryRequest({
        customerName: "   ",
        items: [VALID_SINGLE_ITEM],
        messageText: "Hello Tumssoles!",
      })
    );
    expect(blankResponse.status).toBe(400);
    const blankJson = (await blankResponse.json()) as { error?: string };
    expect(blankJson.error).toBe("Your name is required");
    expect(mockLogWhatsAppInquiry).not.toHaveBeenCalled();
  });

  it("returns 400 when Bag items are empty", async () => {
    const { POST } = await import("@/app/api/inquiries/route");

    const response = await POST(
      makeInquiryRequest({
        customerName: "Tunde",
        items: [],
        messageText: "Hello Tumssoles!",
      })
    );
    const json = (await response.json()) as { error?: string };

    expect(response.status).toBe(400);
    expect(json.error).toBe("Bag must contain at least one item");
    expect(mockLogWhatsAppInquiry).not.toHaveBeenCalled();
  });

  it("returns 400 when messageText is missing or blank", async () => {
    const { POST } = await import("@/app/api/inquiries/route");

    const response = await POST(
      makeInquiryRequest({
        customerName: "Tunde",
        items: [VALID_SINGLE_ITEM],
        messageText: "   ",
      })
    );
    const json = (await response.json()) as { error?: string };

    expect(response.status).toBe(400);
    expect(json.error).toBe("Inquiry message is required");
    expect(mockLogWhatsAppInquiry).not.toHaveBeenCalled();
  });

  it("returns 400 when unexpected price or total fields are present", async () => {
    const { POST } = await import("@/app/api/inquiries/route");

    const response = await POST(
      makeInquiryRequest({
        customerName: "Tunde",
        items: [{ ...VALID_SINGLE_ITEM, price: 15000 }],
        messageText: "Hello Tumssoles!",
      })
    );

    expect(response.status).toBe(400);
    expect(mockLogWhatsAppInquiry).not.toHaveBeenCalled();
  });

  it("returns 400 on invalid JSON request body", async () => {
    const { POST } = await import("@/app/api/inquiries/route");

    const response = await POST(makeInquiryRequest("{not-valid-json"));
    const json = (await response.json()) as { error?: string };

    expect(response.status).toBe(400);
    expect(json.error).toBe("Invalid JSON payload");
    expect(mockLogWhatsAppInquiry).not.toHaveBeenCalled();
  });

  it("logs a warning and still returns 201 with persisted: false if logWhatsAppInquiry throws", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    mockLogWhatsAppInquiry.mockRejectedValueOnce(new Error("relation inquiry_logs does not exist"));

    const { POST } = await import("@/app/api/inquiries/route");

    const response = await POST(
      makeInquiryRequest({
        customerName: "Tunde",
        items: [VALID_SINGLE_ITEM],
        messageText: "Hello Tumssoles! My name is Tunde.",
      })
    );
    const json = (await response.json()) as { ok?: boolean; persisted?: boolean };

    expect(response.status).toBe(201);
    expect(json).toEqual({ ok: true, persisted: false });
    expect(warnSpy).toHaveBeenCalledTimes(1);

    warnSpy.mockRestore();
  });
});
