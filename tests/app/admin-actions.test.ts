import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetCurrentAdmin = vi.fn();
const mockCreateServerSupabaseClient = vi.fn();
const mockRevalidatePath = vi.fn();
const mockRedirect = vi.fn();

vi.mock("@/lib/supabase/auth", () => ({
  getCurrentAdmin: () => mockGetCurrentAdmin(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: () => mockCreateServerSupabaseClient(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args),
}));

vi.mock("next/navigation", () => ({
  redirect: (...args: unknown[]) => mockRedirect(...args),
}));

const VALID_SLIPPER_PAYLOAD = {
  name: "Lagos Palm",
  slug: "lagos-palm",
  section: "male" as const,
  description: "Handcrafted palm leather slipper.",
  highlights: ["Cushioned sole", "Water-resistant"],
  isAvailable: true,
  featured: true,
  colourIds: ["col-espresso"],
  sizes: ["42", "43"],
  images: [
    {
      storagePath: "slippers/lagos-palm-1.webp",
      url: "https://example.supabase.co/storage/v1/object/public/slipper-images/slippers/lagos-palm-1.webp",
      isCover: true,
      sortOrder: 0,
    },
  ],
};

function createSupabaseMock(overrides?: {
  slipperInsertResult?: { data: unknown; error: unknown };
  slipperUpdateResult?: { data: unknown; error: unknown };
  slipperDeleteResult?: { data: unknown; error: unknown };
  slipperSelectResult?: { data: unknown; error: unknown };
  colourInsertResult?: { data: unknown; error: unknown };
  colourUpdateResult?: { data: unknown; error: unknown };
  colourDeleteResult?: { error: unknown };
  storeSettingsUpsertResult?: { error: unknown };
  childOpError?: unknown;
}) {
  const calls: Array<{ table: string; op: string; payload?: unknown }> = [];

  const mockSignOut = vi.fn().mockResolvedValue({ error: null });

  const from = vi.fn((table: string) => {
    if (table === "slippers") {
      return {
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            maybeSingle: vi.fn(async () => {
              calls.push({ table, op: "select" });
              return (
                overrides?.slipperSelectResult ?? {
                  data: { id: "slip-1", slug: "lagos-palm" },
                  error: null,
                }
              );
            }),
          })),
        })),
        insert: vi.fn((payload: unknown) => {
          calls.push({ table, op: "insert", payload });
          return {
            select: vi.fn(() => ({
              single: vi.fn(
                async () =>
                  overrides?.slipperInsertResult ?? {
                    data: { id: "slip-new-1", slug: "lagos-palm" },
                    error: null,
                  }
              ),
            })),
          };
        }),
        update: vi.fn((payload: unknown) => {
          calls.push({ table, op: "update", payload });
          return {
            eq: vi.fn(() => ({
              select: vi.fn(() => ({
                single: vi.fn(
                  async () =>
                    overrides?.slipperUpdateResult ?? {
                      data: { id: "slip-1", slug: "lagos-palm" },
                      error: null,
                    }
                ),
              })),
            })),
          };
        }),
        delete: vi.fn(() => {
          calls.push({ table, op: "delete" });
          return {
            eq: vi.fn(() => ({
              select: vi.fn(() => ({
                maybeSingle: vi.fn(
                  async () =>
                    overrides?.slipperDeleteResult ?? {
                      data: { id: "slip-1", slug: "lagos-palm" },
                      error: null,
                    }
                ),
              })),
            })),
          };
        }),
      };
    }

    if (
      table === "slipper_colours" ||
      table === "slipper_sizes" ||
      table === "slipper_images"
    ) {
      return {
        delete: vi.fn(() => ({
          eq: vi.fn(async () => {
            calls.push({ table, op: "delete" });
            return { error: overrides?.childOpError ?? null };
          }),
        })),
        insert: vi.fn(async (payload: unknown) => {
          calls.push({ table, op: "insert", payload });
          return { error: overrides?.childOpError ?? null };
        }),
      };
    }

    if (table === "colours") {
      return {
        select: vi.fn(() => ({
          in: vi.fn(async (_col: string, ids: string[]) => {
            calls.push({ table, op: "select" });
            return {
              data: ids.map((id) => ({ id })),
              error: null,
            };
          }),
        })),
        insert: vi.fn((payload: unknown) => {
          calls.push({ table, op: "insert", payload });
          return {
            select: vi.fn(() => ({
              single: vi.fn(
                async () =>
                  overrides?.colourInsertResult ?? {
                    data: {
                      id: "col-1",
                      name: "Espresso",
                      hex: "#3B281E",
                      sort_order: 0,
                    },
                    error: null,
                  }
              ),
            })),
          };
        }),
        update: vi.fn((payload: unknown) => {
          calls.push({ table, op: "update", payload });
          return {
            eq: vi.fn(() => ({
              select: vi.fn(() => ({
                single: vi.fn(
                  async () =>
                    overrides?.colourUpdateResult ?? {
                      data: {
                        id: "col-1",
                        name: "Dark Espresso",
                        hex: "#2C1D15",
                        sort_order: 0,
                      },
                      error: null,
                    }
                ),
              })),
            })),
          };
        }),
        delete: vi.fn(() => ({
          eq: vi.fn(async () => {
            calls.push({ table, op: "delete" });
            return overrides?.colourDeleteResult ?? { error: null };
          }),
        })),
      };
    }

    if (table === "store_settings") {
      return {
        upsert: vi.fn(async (payload: unknown) => {
          calls.push({ table, op: "upsert", payload });
          return overrides?.storeSettingsUpsertResult ?? { error: null };
        }),
      };
    }

    throw new Error(`Unexpected table: ${table}`);
  });

  return {
    client: {
      auth: { signOut: mockSignOut },
      from,
    },
    calls,
    mockSignOut,
  };
}

describe("admin server actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetCurrentAdmin.mockResolvedValue({
      id: "admin-1",
      email: "vendor@tumssoles.com",
    });
  });

  describe("authorization guard (requireAdmin)", () => {
    beforeEach(() => {
      mockGetCurrentAdmin.mockResolvedValue(null);
    });

    it("rejects every mutation action BEFORE touching Supabase when getCurrentAdmin() returns null", async () => {
      const actions = await import("@/app/admin/actions");

      const results = await Promise.all([
        actions.saveSlipperAction(VALID_SLIPPER_PAYLOAD),
        actions.toggleSlipperAvailabilityAction({ id: "slip-1", isAvailable: false }),
        actions.deleteSlipperAction({ id: "slip-1" }),
        actions.createColourAction({ name: "Espresso", hex: "#3B281E" }),
        actions.updateColourAction({ id: "col-1", name: "Espresso", hex: "#3B281E" }),
        actions.deleteColourAction({ id: "col-1" }),
        actions.updateStoreSettingsAction({
          brandName: "Tumssoles",
          whatsappNumber: "08031234567",
          campusTrustLine: "UNILAG Campus Delivery",
          whatsappGreeting: "Hello Tumssoles!",
        }),
      ]);

      for (const res of results) {
        expect(res.ok).toBe(false);
        if (!res.ok) {
          expect(res.error.toLowerCase()).toContain("unauthorized");
        }
      }

      expect(mockCreateServerSupabaseClient).not.toHaveBeenCalled();
      expect(mockRevalidatePath).not.toHaveBeenCalled();
    });
  });

  describe("Zod payload validation", () => {
    it("rejects invalid saveSlipperAction payloads without touching Supabase", async () => {
      const actions = await import("@/app/admin/actions");

      const badName = await actions.saveSlipperAction({
        ...VALID_SLIPPER_PAYLOAD,
        name: "   ",
      });
      expect(badName.ok).toBe(false);

      const badSlug = await actions.saveSlipperAction({
        ...VALID_SLIPPER_PAYLOAD,
        slug: "Lagos Palm!",
      });
      expect(badSlug.ok).toBe(false);

      const noColours = await actions.saveSlipperAction({
        ...VALID_SLIPPER_PAYLOAD,
        colourIds: [],
      });
      expect(noColours.ok).toBe(false);

      const withPrice = await actions.saveSlipperAction({
        ...VALID_SLIPPER_PAYLOAD,
        price: 15000,
      } as unknown as typeof VALID_SLIPPER_PAYLOAD);
      expect(withPrice.ok).toBe(false);

      expect(mockCreateServerSupabaseClient).not.toHaveBeenCalled();
    });

    it("rejects invalid toggleSlipperAvailabilityAction and deleteSlipperAction payloads", async () => {
      const actions = await import("@/app/admin/actions");

      const toggleRes = await actions.toggleSlipperAvailabilityAction({
        id: "   ",
        isAvailable: true,
      });
      expect(toggleRes.ok).toBe(false);

      const deleteRes = await actions.deleteSlipperAction({ id: "" });
      expect(deleteRes.ok).toBe(false);

      expect(mockCreateServerSupabaseClient).not.toHaveBeenCalled();
    });

    it("rejects invalid Colour payloads", async () => {
      const actions = await import("@/app/admin/actions");

      const badCreate = await actions.createColourAction({
        name: "Espresso",
        hex: "brown",
      });
      expect(badCreate.ok).toBe(false);

      const badUpdate = await actions.updateColourAction({
        id: "",
        name: "Espresso",
        hex: "#3B281E",
      });
      expect(badUpdate.ok).toBe(false);

      const badDelete = await actions.deleteColourAction({ id: "  " });
      expect(badDelete.ok).toBe(false);

      expect(mockCreateServerSupabaseClient).not.toHaveBeenCalled();
    });

    it("rejects invalid Store Settings payloads", async () => {
      const actions = await import("@/app/admin/actions");

      const res = await actions.updateStoreSettingsAction({
        brandName: "Tumssoles",
        whatsappNumber: "123",
        campusTrustLine: "UNILAG Campus Delivery",
        whatsappGreeting: "Hello Tumssoles!",
      });
      expect(res.ok).toBe(false);
      expect(mockCreateServerSupabaseClient).not.toHaveBeenCalled();
    });
  });

  describe("authorized mutations & revalidation", () => {
    it("saveSlipperAction creates a new Slipper, syncs relations, and revalidates paths", async () => {
      const mock = createSupabaseMock();
      mockCreateServerSupabaseClient.mockResolvedValue(mock.client);
      const actions = await import("@/app/admin/actions");

      const res = await actions.saveSlipperAction(VALID_SLIPPER_PAYLOAD);

      expect(res.ok).toBe(true);
      expect(mock.calls.some((c) => c.table === "slippers" && c.op === "insert")).toBe(true);
      expect(
        mock.calls.some((c) => c.table === "slipper_colours" && c.op === "insert")
      ).toBe(true);
      expect(
        mock.calls.some((c) => c.table === "slipper_sizes" && c.op === "insert")
      ).toBe(true);
      expect(
        mock.calls.some((c) => c.table === "slipper_images" && c.op === "insert")
      ).toBe(true);

      expect(mockRevalidatePath).toHaveBeenCalledWith("/");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/male");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/female");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/slipper/lagos-palm");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/admin");
    });

    it("saveSlipperAction updates an existing Slipper when id is provided", async () => {
      const mock = createSupabaseMock();
      mockCreateServerSupabaseClient.mockResolvedValue(mock.client);
      const actions = await import("@/app/admin/actions");

      const res = await actions.saveSlipperAction({
        id: "slip-1",
        ...VALID_SLIPPER_PAYLOAD,
      });

      expect(res.ok).toBe(true);
      expect(mock.calls.some((c) => c.table === "slippers" && c.op === "update")).toBe(true);
      expect(mockRevalidatePath).toHaveBeenCalledWith("/slipper/lagos-palm");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/admin");
    });

    it("toggleSlipperAvailabilityAction updates availability and revalidates", async () => {
      const mock = createSupabaseMock();
      mockCreateServerSupabaseClient.mockResolvedValue(mock.client);
      const actions = await import("@/app/admin/actions");

      const res = await actions.toggleSlipperAvailabilityAction({
        id: "slip-1",
        isAvailable: false,
      });

      expect(res.ok).toBe(true);
      expect(mock.calls.some((c) => c.table === "slippers" && c.op === "update")).toBe(true);
      expect(mockRevalidatePath).toHaveBeenCalledWith("/admin");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/slipper/lagos-palm");
    });

    it("deleteSlipperAction deletes Slipper and revalidates", async () => {
      const mock = createSupabaseMock();
      mockCreateServerSupabaseClient.mockResolvedValue(mock.client);
      const actions = await import("@/app/admin/actions");

      const res = await actions.deleteSlipperAction({ id: "slip-1" });

      expect(res.ok).toBe(true);
      expect(mock.calls.some((c) => c.table === "slippers" && c.op === "delete")).toBe(true);
      expect(mockRevalidatePath).toHaveBeenCalledWith("/admin");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/");
    });

    it("createColourAction, updateColourAction, and deleteColourAction mutate colours and revalidate", async () => {
      const mock = createSupabaseMock();
      mockCreateServerSupabaseClient.mockResolvedValue(mock.client);
      const actions = await import("@/app/admin/actions");

      const created = await actions.createColourAction({
        name: "Espresso",
        hex: "#3B281E",
      });
      expect(created.ok).toBe(true);

      const updated = await actions.updateColourAction({
        id: "col-1",
        name: "Dark Espresso",
        hex: "#2C1D15",
      });
      expect(updated.ok).toBe(true);

      const deleted = await actions.deleteColourAction({ id: "col-1" });
      expect(deleted.ok).toBe(true);
      expect(mockRevalidatePath).toHaveBeenCalledWith("/admin");
    });

    it("deleteColourAction returns a friendly error when Colour is still used by a Slipper (FK restrict)", async () => {
      const mock = createSupabaseMock({
        colourDeleteResult: {
          error: {
            code: "23503",
            message:
              'update or delete on table "colours" violates foreign key constraint "slipper_colours_colour_id_fkey"',
          },
        },
      });
      mockCreateServerSupabaseClient.mockResolvedValue(mock.client);
      const actions = await import("@/app/admin/actions");

      const res = await actions.deleteColourAction({ id: "col-1" });

      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.error.toLowerCase()).toContain("colour");
        expect(res.error.toLowerCase()).toContain("slipper");
      }
      expect(mockRevalidatePath).not.toHaveBeenCalled();
    });

    it("updateStoreSettingsAction normalizes WhatsApp number, upserts settings, and revalidates", async () => {
      const mock = createSupabaseMock();
      mockCreateServerSupabaseClient.mockResolvedValue(mock.client);
      const actions = await import("@/app/admin/actions");

      const res = await actions.updateStoreSettingsAction({
        brandName: "Tumssoles",
        whatsappNumber: "0803 123 4567",
        campusTrustLine: "UNILAG Campus Delivery",
        whatsappGreeting: "Hello Tumssoles!",
      });

      expect(res.ok).toBe(true);
      const upsertCall = mock.calls.find((c) => c.table === "store_settings");
      expect(upsertCall?.payload).toMatchObject({
        id: 1,
        brand_name: "Tumssoles",
        whatsapp_number: "2348031234567",
        campus_trust_line: "UNILAG Campus Delivery",
        whatsapp_greeting: "Hello Tumssoles!",
      });
      expect(mockRevalidatePath).toHaveBeenCalledWith("/");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/bag");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/admin");
    });

    it("signOutAdminAction signs out via Supabase and redirects to /admin/login", async () => {
      const mock = createSupabaseMock();
      mockCreateServerSupabaseClient.mockResolvedValue(mock.client);
      const actions = await import("@/app/admin/actions");

      await actions.signOutAdminAction();

      expect(mock.mockSignOut).toHaveBeenCalledTimes(1);
      expect(mockRedirect).toHaveBeenCalledWith("/admin/login");
    });
  });
});
