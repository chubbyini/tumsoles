import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockCreateServerClient = vi.fn();
const mockCreateBrowserClient = vi.fn();
const mockCookies = vi.fn();

vi.mock("@supabase/ssr", () => ({
  createServerClient: (...args: unknown[]) => mockCreateServerClient(...args),
  createBrowserClient: (...args: unknown[]) => mockCreateBrowserClient(...args),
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

describe("supabase config & auth", () => {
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

  it("isSupabaseConfigured() returns false when env vars are missing", async () => {
    const { isSupabaseConfigured, getSupabasePublicEnv } = await import(
      "@/lib/supabase/config"
    );
    expect(isSupabaseConfigured()).toBe(false);
    expect(getSupabasePublicEnv()).toBeNull();
  });

  it("isSupabaseConfigured() returns false when URL is set but keys are missing or blank", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "   ";
    const { isSupabaseConfigured, getSupabasePublicEnv } = await import(
      "@/lib/supabase/config"
    );
    expect(isSupabaseConfigured()).toBe(false);
    expect(getSupabasePublicEnv()).toBeNull();
  });

  it("supports NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and falls back to NEXT_PUBLIC_SUPABASE_ANON_KEY", async () => {
    const { isSupabaseConfigured, getSupabasePublicEnv } = await import(
      "@/lib/supabase/config"
    );

    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    expect(isSupabaseConfigured()).toBe(true);
    expect(getSupabasePublicEnv()).toEqual({
      url: "https://example.supabase.co",
      key: "anon-key",
    });

    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "publishable-key";
    expect(getSupabasePublicEnv()).toEqual({
      url: "https://example.supabase.co",
      key: "publishable-key",
    });
  });

  it("getCurrentAdmin() returns null safely when Supabase env vars are missing", async () => {
    const { getCurrentAdmin, isSupabaseConfigured } = await import(
      "@/lib/supabase/auth"
    );
    expect(isSupabaseConfigured()).toBe(false);
    await expect(getCurrentAdmin()).resolves.toBeNull();
    expect(mockCreateServerClient).not.toHaveBeenCalled();
  });

  it("getCurrentAdmin() returns null when user is not authenticated", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "pub-key";

    mockCreateServerClient.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: null },
          error: null,
        }),
      },
      from: vi.fn(),
    });

    const { getCurrentAdmin } = await import("@/lib/supabase/auth");
    await expect(getCurrentAdmin()).resolves.toBeNull();
  });

  it("getCurrentAdmin() returns null when authenticated user is not in admin_users", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "pub-key";

    const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
    const eq = vi.fn().mockReturnValue({ maybeSingle });
    const select = vi.fn().mockReturnValue({ eq });
    const from = vi.fn().mockReturnValue({ select });

    mockCreateServerClient.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: "user-123", email: "shopper@unilag.edu.ng" } },
          error: null,
        }),
      },
      from,
    });

    const { getCurrentAdmin } = await import("@/lib/supabase/auth");
    await expect(getCurrentAdmin()).resolves.toBeNull();
    expect(from).toHaveBeenCalledWith("admin_users");
    expect(select).toHaveBeenCalledWith("user_id");
    expect(eq).toHaveBeenCalledWith("user_id", "user-123");
  });

  it("getCurrentAdmin() returns { id, email } when user is authenticated and in admin_users", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "pub-key";

    const maybeSingle = vi.fn().mockResolvedValue({
      data: { user_id: "admin-1" },
      error: null,
    });
    const eq = vi.fn().mockReturnValue({ maybeSingle });
    const select = vi.fn().mockReturnValue({ eq });
    const from = vi.fn().mockReturnValue({ select });

    mockCreateServerClient.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: "admin-1", email: "vendor@tumssoles.com" } },
          error: null,
        }),
      },
      from,
    });

    const { getCurrentAdmin } = await import("@/lib/supabase/auth");
    await expect(getCurrentAdmin()).resolves.toEqual({
      id: "admin-1",
      email: "vendor@tumssoles.com",
    });
  });
});

describe("src/proxy.ts admin route guard", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    clearSupabaseEnv();
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  it("exports matcher for /admin/:path*", async () => {
    const { config } = await import("@/proxy");
    expect(config).toEqual({ matcher: ["/admin/:path*"] });
  });

  it("allows /admin/login through cleanly when Supabase env vars are missing", async () => {
    const { proxy } = await import("@/proxy");
    const request = new NextRequest("http://localhost:3000/admin/login");
    const response = await proxy(request);
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });

  it("redirects /admin and /admin/slippers to /admin/login without throwing when Supabase env vars are missing", async () => {
    const { proxy } = await import("@/proxy");

    const adminRes = await proxy(new NextRequest("http://localhost:3000/admin"));
    expect(adminRes.status).toBe(307);
    expect(adminRes.headers.get("location")).toBe(
      "http://localhost:3000/admin/login"
    );

    const slippersRes = await proxy(
      new NextRequest("http://localhost:3000/admin/slippers")
    );
    expect(slippersRes.status).toBe(307);
    expect(slippersRes.headers.get("location")).toBe(
      "http://localhost:3000/admin/login"
    );
  });

  it("redirects /admin/slippers to /admin/login when user is authenticated but not in admin_users", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";

    const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
    const eq = vi.fn().mockReturnValue({ maybeSingle });
    const select = vi.fn().mockReturnValue({ eq });

    mockCreateServerClient.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: "user-123", email: "user@example.com" } },
          error: null,
        }),
      },
      from: vi.fn().mockReturnValue({ select }),
    });

    const { proxy } = await import("@/proxy");
    const res = await proxy(
      new NextRequest("http://localhost:3000/admin/slippers")
    );
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/admin/login"
    );
  });

  it("allows /admin/slippers when user is authenticated and in admin_users", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "pub-key";

    const maybeSingle = vi.fn().mockResolvedValue({
      data: { user_id: "admin-1" },
      error: null,
    });
    const eq = vi.fn().mockReturnValue({ maybeSingle });
    const select = vi.fn().mockReturnValue({ eq });

    mockCreateServerClient.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: "admin-1", email: "vendor@tumssoles.com" } },
          error: null,
        }),
      },
      from: vi.fn().mockReturnValue({ select }),
    });

    const { proxy } = await import("@/proxy");
    const res = await proxy(
      new NextRequest("http://localhost:3000/admin/slippers")
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
  });
});
