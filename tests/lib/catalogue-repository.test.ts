import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BagItem } from "@/domain/types";

const mockCreateServerClient = vi.fn();
const mockCookies = vi.fn();

vi.mock("@supabase/ssr", () => ({
  createServerClient: (...args: unknown[]) => mockCreateServerClient(...args),
}));

vi.mock("next/headers", () => ({
  cookies: () => mockCookies(),
}));

const ORIGINAL_ENV = { ...process.env };

function clearSupabaseEnv() {
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}

function setSupabaseEnv() {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "pub-key";
}

describe("catalogue-repository (demo fallback)", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    clearSupabaseEnv();
    mockCookies.mockResolvedValue({
      getAll: () => [],
      set: vi.fn(),
    });
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  it("getPublicCatalogue() returns all 6 demo slippers with EU sizes 37-46 and 1 out-of-stock style", async () => {
    const { getPublicCatalogue } = await import("@/lib/catalogue-repository");
    const slippers = await getPublicCatalogue();

    expect(slippers).toHaveLength(6);
    expect(slippers.map((s) => s.slug)).toEqual([
      "lagos-palm",
      "yaba-cross",
      "ikoyi-mule",
      "marina-slide",
      "lekki-strap",
      "akoka-weave",
    ]);

    const outOfStock = slippers.filter((s) => !s.isAvailable);
    expect(outOfStock).toHaveLength(1);
    expect(outOfStock[0]?.slug).toBe("akoka-weave");

    for (const slipper of slippers) {
      expect(slipper.sizes).toEqual([
        "37",
        "38",
        "39",
        "40",
        "41",
        "42",
        "43",
        "44",
        "45",
        "46",
      ]);
      expect(slipper.images.length).toBeGreaterThanOrEqual(2);
      expect(slipper.images[0]?.isCover).toBe(true);
      expect(slipper.images[0]?.url).toBe(`/demo/${slipper.slug}-1.svg`);
      expect(slipper.images[1]?.url).toBe(`/demo/${slipper.slug}-2.svg`);
    }
    expect(mockCreateServerClient).not.toHaveBeenCalled();
  });

  it('getPublicCatalogue("male") returns only Male and Unisex slippers', async () => {
    const { getPublicCatalogue } = await import("@/lib/catalogue-repository");
    const maleSlippers = await getPublicCatalogue("male");

    expect(maleSlippers.length).toBeGreaterThan(0);
    expect(
      maleSlippers.every((s) => s.section === "male" || s.section === "unisex")
    ).toBe(true);
    expect(maleSlippers.map((s) => s.slug)).toEqual([
      "lagos-palm",
      "ikoyi-mule",
      "marina-slide",
      "akoka-weave",
    ]);
  });

  it('getPublicCatalogue("female") returns only Female and Unisex slippers', async () => {
    const { getPublicCatalogue } = await import("@/lib/catalogue-repository");
    const femaleSlippers = await getPublicCatalogue("female");

    expect(femaleSlippers.length).toBeGreaterThan(0);
    expect(
      femaleSlippers.every(
        (s) => s.section === "female" || s.section === "unisex"
      )
    ).toBe(true);
    expect(femaleSlippers.map((s) => s.slug)).toEqual([
      "yaba-cross",
      "marina-slide",
      "lekki-strap",
      "akoka-weave",
    ]);
  });

  it("getFeaturedCatalogue() returns only featured demo slippers when Supabase is unconfigured", async () => {
    const { getFeaturedCatalogue } = await import("@/lib/catalogue-repository");
    const featured = await getFeaturedCatalogue();

    expect(featured).toHaveLength(4);
    expect(featured.every((s) => s.featured)).toBe(true);
    expect(featured.map((s) => s.slug)).toEqual([
      "lagos-palm",
      "yaba-cross",
      "ikoyi-mule",
      "marina-slide",
    ]);
  });

  it("getSlipperBySlug resolves valid slugs and returns null for unknown slugs", async () => {
    const { getSlipperBySlug } = await import("@/lib/catalogue-repository");

    const found = await getSlipperBySlug("lagos-palm");
    expect(found).not.toBeNull();
    expect(found?.name).toBe("Lagos Palm");
    expect(found?.images[0]?.isCover).toBe(true);

    const missing = await getSlipperBySlug("non-existent-slipper");
    expect(missing).toBeNull();
  });

  it("getAllColours returns the 6 canonical warm-leather Colours", async () => {
    const { getAllColours } = await import("@/lib/catalogue-repository");
    const colours = await getAllColours();

    expect(colours).toHaveLength(6);
    expect(colours.map((c) => c.name)).toEqual([
      "Espresso",
      "Saddle Brown",
      "Cream",
      "Onyx Black",
      "Olive Suede",
      "Cognac",
    ]);
  });

  it("getStoreSettings returns DEMO_STORE_SETTINGS when Supabase is unconfigured", async () => {
    const { getStoreSettings } = await import("@/lib/catalogue-repository");
    const settings = await getStoreSettings();

    expect(settings).toEqual({
      brandName: "Tumssoles",
      whatsappNumber: "2349158412474",
      campusTrustLine: "Handcrafted leather footwear",
      whatsappGreeting: "Hello Tumssoles!",
    });
  });

  it("getAdminSlippers and getSlipperById work against demo data", async () => {
    const { getAdminSlippers, getSlipperById } = await import(
      "@/lib/catalogue-repository"
    );
    const all = await getAdminSlippers();
    expect(all).toHaveLength(6);

    const first = await getSlipperById(all[0]!.id);
    expect(first?.slug).toBe(all[0]!.slug);

    const missing = await getSlipperById("unknown-id");
    expect(missing).toBeNull();
  });

  it("getInquiryLogs returns [] and logWhatsAppInquiry is a no-op when unconfigured", async () => {
    const { getInquiryLogs, logWhatsAppInquiry } = await import(
      "@/lib/catalogue-repository"
    );

    await expect(getInquiryLogs()).resolves.toEqual([]);
    await expect(
      logWhatsAppInquiry({
        customerName: "Tunde",
        items: [],
        messageText: "Hello Tumssoles!",
      })
    ).resolves.toBeUndefined();
    expect(mockCreateServerClient).not.toHaveBeenCalled();
  });
});

describe("catalogue-repository (Supabase configured)", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    setSupabaseEnv();
    mockCookies.mockResolvedValue({
      getAll: () => [],
      set: vi.fn(),
    });
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  it("maps Supabase slipper rows and orders images with cover first then sortOrder", async () => {
    const supabaseSlipperRow = {
      id: "supa-1",
      name: "Lagos Palm",
      slug: "lagos-palm",
      section: "male",
      description: "Handcrafted palm.",
      highlights: ["Full-grain leather"],
      is_available: true,
      featured: true,
      sort_order: 1,
      slipper_images: [
        {
          id: "img-2",
          slipper_id: "supa-1",
          storage_path: "demo/lagos-palm-2.svg",
          url: "/demo/lagos-palm-2.svg",
          is_cover: false,
          sort_order: 1,
        },
        {
          id: "img-1",
          slipper_id: "supa-1",
          storage_path: "demo/lagos-palm-1.svg",
          url: "/demo/lagos-palm-1.svg",
          is_cover: true,
          sort_order: 2,
        },
      ],
      slipper_colours: [
        {
          colour: {
            id: "col-1",
            name: "Espresso",
            hex: "#3B2820",
            sort_order: 1,
          },
        },
      ],
      slipper_sizes: [
        { label: "42", sort_order: 6 },
        { label: "40", sort_order: 4 },
      ],
    };

    const mockOrder = vi.fn().mockResolvedValue({
      data: [supabaseSlipperRow],
      error: null,
    });
    const mockIn = vi.fn().mockReturnValue({ order: mockOrder });
    const mockSelect = vi.fn().mockReturnValue({
      in: mockIn,
      order: mockOrder,
    });
    mockCreateServerClient.mockReturnValue({
      from: vi.fn().mockReturnValue({ select: mockSelect }),
    });

    const { getPublicCatalogue } = await import("@/lib/catalogue-repository");
    const result = await getPublicCatalogue("male");

    expect(mockIn).toHaveBeenCalledWith("section", ["male", "unisex"]);
    expect(result).toHaveLength(1);
    expect(result[0]!.images.map((i) => i.id)).toEqual(["img-1", "img-2"]);
    expect(result[0]!.images[0]!.isCover).toBe(true);
    expect(result[0]!.colours).toEqual([
      { id: "col-1", name: "Espresso", hex: "#3B2820", sortOrder: 1 },
    ]);
    expect(result[0]!.sizes).toEqual(["40", "42"]);
  });

  it("getSlipperBySlug returns mapped slipper or null from Supabase", async () => {
    const mockMaybeSingle = vi.fn().mockResolvedValue({
      data: null,
      error: null,
    });
    const mockEq = vi.fn().mockReturnValue({ maybeSingle: mockMaybeSingle });
    const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
    mockCreateServerClient.mockReturnValue({
      from: vi.fn().mockReturnValue({ select: mockSelect }),
    });

    const { getSlipperBySlug } = await import("@/lib/catalogue-repository");
    const res = await getSlipperBySlug("missing-slug");
    expect(mockEq).toHaveBeenCalledWith("slug", "missing-slug");
    expect(res).toBeNull();
  });

  it("getAllColours, getStoreSettings, getInquiryLogs, and logWhatsAppInquiry interact with Supabase tables", async () => {
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    const mockColoursOrder = vi.fn().mockResolvedValue({
      data: [{ id: "c1", name: "Espresso", hex: "#3B2820", sort_order: 1 }],
      error: null,
    });
    const mockSettingsMaybeSingle = vi.fn().mockResolvedValue({
      data: {
        id: 1,
        brand_name: "Tumssoles Live",
        whatsapp_number: "2348011111111",
        campus_trust_line: "UNILAG Delivery",
        whatsapp_greeting: "Hi Tumssoles!",
      },
      error: null,
    });
    const mockLogsOrder = vi.fn().mockResolvedValue({
      data: [
        {
          id: "log-1",
          customer_name: "Ada",
          items_json: [],
          message_text: "Hello",
          created_at: "2026-12-24T00:00:00Z",
        },
      ],
      error: null,
    });

    const mockFrom = vi.fn((table: string) => {
      if (table === "colours") {
        return { select: vi.fn().mockReturnValue({ order: mockColoursOrder }) };
      }
      if (table === "store_settings") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              maybeSingle: mockSettingsMaybeSingle,
            }),
          }),
        };
      }
      if (table === "inquiry_logs") {
        return {
          select: vi.fn().mockReturnValue({ order: mockLogsOrder }),
          insert: mockInsert,
        };
      }
      return {};
    });

    mockCreateServerClient.mockReturnValue({ from: mockFrom });

    const {
      getAllColours,
      getStoreSettings,
      getInquiryLogs,
      logWhatsAppInquiry,
    } = await import("@/lib/catalogue-repository");

    const colours = await getAllColours();
    expect(colours).toEqual([
      { id: "c1", name: "Espresso", hex: "#3B2820", sortOrder: 1 },
    ]);

    const settings = await getStoreSettings();
    expect(settings).toEqual({
      brandName: "Tumssoles Live",
      whatsappNumber: "2348011111111",
      campusTrustLine: "UNILAG Delivery",
      whatsappGreeting: "Hi Tumssoles!",
    });

    const logs = await getInquiryLogs();
    expect(logs).toEqual([
      {
        id: "log-1",
        customerName: "Ada",
        items: [],
        messageText: "Hello",
        createdAt: "2026-12-24T00:00:00Z",
      },
    ]);

    const sampleItems: BagItem[] = [
      {
        kind: "single",
        id: "item-1",
        slipperId: "s1",
        slipperName: "Lagos Palm",
        slipperSlug: "lagos-palm",
        section: "male",
        colourId: "c1",
        colourName: "Espresso",
        colourHex: "#3B2820",
        size: "42",
        quantity: 1,
      },
    ];

    await logWhatsAppInquiry({
      customerName: "Tunde",
      items: sampleItems,
      messageText: "Hello Tumssoles!",
    });

    expect(mockInsert).toHaveBeenCalledWith({
      customer_name: "Tunde",
      items_json: sampleItems,
      message_text: "Hello Tumssoles!",
    });
  });

  it("isMissingTableError detects Supabase/PostgREST missing-table codes and messages", async () => {
    const { isMissingTableError } = await import("@/lib/catalogue-repository");

    expect(isMissingTableError(null)).toBe(false);
    expect(isMissingTableError(undefined)).toBe(false);
    expect(isMissingTableError({ code: "PGRST205" })).toBe(true);
    expect(isMissingTableError({ code: "42P01" })).toBe(true);
    expect(
      isMissingTableError({
        message: "Could not find the table 'public.slippers' in the schema cache",
      })
    ).toBe(true);
    expect(
      isMissingTableError({
        message: 'relation "public.colours" does not exist',
      })
    ).toBe(true);
    expect(
      isMissingTableError({
        code: "42501",
        message: "permission denied for table slippers",
      })
    ).toBe(false);
    expect(isMissingTableError({ message: "TypeError: fetch failed" })).toBe(
      false
    );
  });

  it("falls back to demo data and logs migration warning on missing-table errors", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const missingTableError = {
      code: "PGRST205",
      message: "Could not find the table 'public.slippers' in the schema cache",
    };

    const mockOrder = vi.fn().mockResolvedValue({
      data: null,
      error: missingTableError,
    });
    const mockIn = vi.fn().mockReturnValue({ order: mockOrder });
    const mockMaybeSingle = vi.fn().mockResolvedValue({
      data: null,
      error: { code: "42P01", message: 'relation "public.slippers" does not exist' },
    });

    const mockFrom = vi.fn((table: string) => {
      if (table === "slippers") {
        return {
          select: vi.fn().mockReturnValue({
            in: mockIn,
            order: mockOrder,
            eq: vi.fn().mockReturnValue({ maybeSingle: mockMaybeSingle }),
          }),
        };
      }
      if (table === "colours") {
        return {
          select: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({
              data: null,
              error: { message: "Could not find the table 'public.colours'" },
            }),
          }),
        };
      }
      if (table === "store_settings") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              maybeSingle: vi.fn().mockResolvedValue({
                data: null,
                error: { message: 'relation "public.store_settings" does not exist' },
              }),
            }),
          }),
        };
      }
      return {};
    });

    mockCreateServerClient.mockReturnValue({ from: mockFrom });

    const {
      getPublicCatalogue,
      getSlipperBySlug,
      getAllColours,
      getStoreSettings,
    } = await import("@/lib/catalogue-repository");

    const maleSlippers = await getPublicCatalogue("male");
    expect(maleSlippers.map((s) => s.slug)).toEqual([
      "lagos-palm",
      "ikoyi-mule",
      "marina-slide",
      "akoka-weave",
    ]);

    const slipper = await getSlipperBySlug("lagos-palm");
    expect(slipper?.name).toBe("Lagos Palm");

    const colours = await getAllColours();
    expect(colours).toHaveLength(6);

    const settings = await getStoreSettings();
    expect(settings.brandName).toBe("Tumssoles");

    expect(warnSpy).toHaveBeenCalledTimes(4);
    for (const call of warnSpy.mock.calls) {
      expect(String(call[0])).toContain(
        "supabase/migrations/20261223000001_initial_schema.sql"
      );
    }

    warnSpy.mockRestore();
  });

  it("still throws on non-schema Supabase errors (network/permission/syntax)", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const realError = {
      code: "42501",
      message: "permission denied for table slippers",
    };

    const mockOrder = vi.fn().mockResolvedValue({
      data: null,
      error: realError,
    });
    const mockMaybeSingle = vi.fn().mockResolvedValue({
      data: null,
      error: { message: "network timeout" },
    });

    const mockFrom = vi.fn((table: string) => {
      if (table === "slippers") {
        return {
          select: vi.fn().mockReturnValue({
            order: mockOrder,
            eq: vi.fn().mockReturnValue({ maybeSingle: mockMaybeSingle }),
          }),
        };
      }
      if (table === "colours") {
        return {
          select: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({
              data: null,
              error: { code: "XX000", message: "internal error" },
            }),
          }),
        };
      }
      if (table === "store_settings") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              maybeSingle: vi.fn().mockResolvedValue({
                data: null,
                error: { code: "42501", message: "permission denied" },
              }),
            }),
          }),
        };
      }
      return {};
    });

    mockCreateServerClient.mockReturnValue({ from: mockFrom });

    const {
      getPublicCatalogue,
      getSlipperBySlug,
      getAllColours,
      getStoreSettings,
    } = await import("@/lib/catalogue-repository");

    await expect(getPublicCatalogue()).rejects.toThrow(
      "Failed to load catalogue: permission denied for table slippers"
    );
    await expect(getSlipperBySlug("lagos-palm")).rejects.toThrow(
      "Failed to load slipper by slug: network timeout"
    );
    await expect(getAllColours()).rejects.toThrow(
      "Failed to load colours: internal error"
    );
    await expect(getStoreSettings()).rejects.toThrow(
      "Failed to load store settings: permission denied"
    );

    expect(warnSpy).not.toHaveBeenCalled();
    warnSpy.mockRestore();
  });
});
