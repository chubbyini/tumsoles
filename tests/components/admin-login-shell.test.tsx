import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockPush = vi.fn();
const mockRefresh = vi.fn();
const mockPathname = vi.fn<() => string | null>(() => "/admin");

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
  usePathname: () => mockPathname(),
}));

const mockSignInWithPassword = vi.fn();
const mockSignOut = vi.fn();
const mockIsSupabaseConfigured = vi.fn(() => false);

vi.mock("@/lib/supabase/client", () => ({
  isSupabaseConfigured: () => mockIsSupabaseConfigured(),
  createBrowserSupabaseClient: () => ({
    auth: {
      signInWithPassword: mockSignInWithPassword,
      signOut: mockSignOut,
    },
  }),
}));

import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { AdminShell } from "@/components/admin/admin-shell";
import AdminLoginPage from "@/app/admin/login/page";

describe("AdminLoginForm & /admin/login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsSupabaseConfigured.mockReturnValue(false);
    mockPathname.mockReturnValue("/admin/login");
  });

  it("renders no signup link and displays setup notice when Supabase is unconfigured", () => {
    const { container } = render(<AdminLoginPage />);

    expect(
      screen.getByRole("heading", { name: /vendor sign in/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();

    // Zero public signup links or registration prompts
    expect(screen.queryByRole("link", { name: /sign up|register|create account/i })).not.toBeInTheDocument();
    expect(container.textContent).not.toMatch(/sign\s*up|create\s*account|register/i);

    // Clear setup guidance when unconfigured
    expect(
      screen.getByText(/NEXT_PUBLIC_SUPABASE_URL/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/admin_users/i)).toBeInTheDocument();

    // Submit button is disabled when unconfigured
    expect(screen.getByRole("button", { name: /sign in/i })).toBeDisabled();
  });

  it("signs in with email and password and redirects to /admin when configured", async () => {
    mockIsSupabaseConfigured.mockReturnValue(true);
    mockSignInWithPassword.mockResolvedValue({
      data: { user: { id: "user-1" } },
      error: null,
    });

    render(<AdminLoginForm />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "vendor@tumssoles.com" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "super-secret-123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(mockSignInWithPassword).toHaveBeenCalledWith({
        email: "vendor@tumssoles.com",
        password: "super-secret-123",
      });
      expect(mockPush).toHaveBeenCalledWith("/admin");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  it("displays an inline error when signInWithPassword returns an error", async () => {
    mockIsSupabaseConfigured.mockReturnValue(true);
    mockSignInWithPassword.mockResolvedValue({
      data: { user: null },
      error: { message: "Invalid login credentials" },
    });

    render(<AdminLoginForm />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "vendor@tumssoles.com" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "wrong-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/invalid login credentials/i)
      ).toBeInTheDocument();
    });
    expect(mockPush).not.toHaveBeenCalled();
  });
});

describe("AdminShell", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsSupabaseConfigured.mockReturnValue(true);
    mockPathname.mockReturnValue("/admin");
    mockSignOut.mockResolvedValue({ error: null });
  });

  it("renders brand title, CMS nav links, View Store link, and Sign Out button", () => {
    render(
      <AdminShell adminEmail="vendor@tumssoles.com">
        <div>CMS Content</div>
      </AdminShell>
    );

    expect(screen.getByText(/tumssoles vendor cms/i)).toBeInTheDocument();
    expect(screen.getByText("vendor@tumssoles.com")).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /^slippers$/i })).toHaveAttribute(
      "href",
      "/admin"
    );
    expect(screen.getByRole("link", { name: /^colours$/i })).toHaveAttribute(
      "href",
      "/admin/colours"
    );
    expect(screen.getByRole("link", { name: /^inquiries$/i })).toHaveAttribute(
      "href",
      "/admin/inquiries"
    );
    expect(screen.getByRole("link", { name: /^settings$/i })).toHaveAttribute(
      "href",
      "/admin/settings"
    );
    expect(
      screen.getByRole("link", { name: /view store/i })
    ).toHaveAttribute("href", "/");

    expect(screen.getByText("CMS Content")).toBeInTheDocument();
  });

  it("signs out and redirects to /admin/login", async () => {
    render(
      <AdminShell adminEmail="vendor@tumssoles.com">
        <div>CMS Content</div>
      </AdminShell>
    );

    fireEvent.click(screen.getByRole("button", { name: /sign out/i }));

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith("/admin/login");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });
});
