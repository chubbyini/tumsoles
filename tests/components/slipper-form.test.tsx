import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Colour, Slipper } from "@/domain/types";

const mockPush = vi.fn();
const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
}));

const mockSaveSlipperAction = vi.fn();
const mockCreateColourAction = vi.fn();

vi.mock("@/app/admin/actions", () => ({
  saveSlipperAction: (input: unknown) => mockSaveSlipperAction(input),
  createColourAction: (input: unknown) => mockCreateColourAction(input),
}));

vi.mock("@/lib/supabase/client", () => ({
  isSupabaseConfigured: () => false,
  createBrowserSupabaseClient: vi.fn(),
}));

import { SlipperForm } from "@/components/admin/slipper-form";

const SAMPLE_COLOURS: Colour[] = [
  { id: "col-1", name: "Espresso", hex: "#3B2820", sortOrder: 1 },
  { id: "col-2", name: "Sand", hex: "#D8C3A5", sortOrder: 2 },
];

const EXISTING_SLIPPER: Slipper = {
  id: "slip-1",
  name: "Akoka Slide",
  slug: "akoka-slide",
  section: "male",
  description: "Clean palm slide for daily campus walks.",
  highlights: ["Handcrafted leather", "Cushioned sole"],
  isAvailable: true,
  featured: false,
  sortOrder: 1,
  images: [
    {
      id: "img-1",
      slipperId: "slip-1",
      storagePath: "akoka-slide/photo-1.webp",
      url: "https://cdn.example.com/akoka-slide/photo-1.webp",
      isCover: true,
      sortOrder: 0,
    },
  ],
  colours: [SAMPLE_COLOURS[0]],
  sizes: ["41", "42"],
};

describe("SlipperForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSaveSlipperAction.mockResolvedValue({
      ok: true,
      data: { id: "slip-new", slug: "moremi-mule" },
    });
    mockCreateColourAction.mockResolvedValue({
      ok: true,
      data: { id: "col-3", name: "Terracotta", hex: "#B55D3D", sortOrder: 3 },
    });
  });

  it("auto-generates slug from Name until manually edited", () => {
    render(<SlipperForm availableColours={SAMPLE_COLOURS} />);

    const nameInput = screen.getByLabelText(/slipper name/i);
    const slugInput = screen.getByLabelText(/slug/i);

    fireEvent.change(nameInput, { target: { value: "Moremi Mule" } });
    expect(slugInput).toHaveValue("moremi-mule");

    // Manually edit slug
    fireEvent.change(slugInput, { target: { value: "custom-moremi" } });
    expect(slugInput).toHaveValue("custom-moremi");

    // Changing name again should NOT overwrite manually edited slug
    fireEvent.change(nameInput, { target: { value: "Moremi Mule V2" } });
    expect(slugInput).toHaveValue("custom-moremi");
  });

  it("toggles EU 37-46 preset size pills and adds custom sizes", () => {
    render(<SlipperForm availableColours={SAMPLE_COLOURS} />);

    const size40 = screen.getByRole("button", { name: "40" });
    const size42 = screen.getByRole("button", { name: "42" });

    expect(size40).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(size40);
    expect(size40).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(size42);
    expect(size42).toHaveAttribute("aria-pressed", "true");

    // Toggle 40 back off
    fireEvent.click(size40);
    expect(size40).toHaveAttribute("aria-pressed", "false");

    // Add custom size
    const customSizeInput = screen.getByLabelText(/custom size/i);
    fireEvent.change(customSizeInput, { target: { value: "47" } });
    fireEvent.click(screen.getByRole("button", { name: /add size/i }));

    const custom47 = screen.getByRole("button", { name: "47" });
    expect(custom47).toHaveAttribute("aria-pressed", "true");
    expect(customSizeInput).toHaveValue("");
  });

  it("creates a new Colour inline via createColourAction and auto-selects it", async () => {
    render(<SlipperForm availableColours={SAMPLE_COLOURS} />);

    fireEvent.click(screen.getByRole("button", { name: /\+ new colour/i }));

    const colourNameInput = screen.getByLabelText(/colour name/i);
    const colourHexInput = screen.getByLabelText(/hex code/i);

    fireEvent.change(colourNameInput, { target: { value: "Terracotta" } });
    fireEvent.change(colourHexInput, { target: { value: "#B55D3D" } });

    fireEvent.click(screen.getByRole("button", { name: /create colour/i }));

    await waitFor(() => {
      expect(mockCreateColourAction).toHaveBeenCalledWith({
        name: "Terracotta",
        hex: "#B55D3D",
      });
    });

    const newColourChip = await screen.findByRole("button", {
      name: /terracotta/i,
    });
    expect(newColourChip).toHaveAttribute("aria-pressed", "true");
  });

  it("submits saveSlipperAction with form state and navigates to /admin on success", async () => {
    render(<SlipperForm availableColours={SAMPLE_COLOURS} />);

    fireEvent.change(screen.getByLabelText(/slipper name/i), {
      target: { value: "Moremi Mule" },
    });
    fireEvent.click(screen.getByRole("radio", { name: /female/i }));
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: "Soft suede footbed." },
    });

    // Add a highlight
    const highlightInput = screen.getByLabelText(/add highlight/i);
    fireEvent.change(highlightInput, { target: { value: "Hand-stitched" } });
    fireEvent.click(screen.getByRole("button", { name: /add highlight/i }));

    // Select Colour and Size
    fireEvent.click(screen.getByRole("button", { name: /espresso/i }));
    fireEvent.click(screen.getByRole("button", { name: "38" }));

    fireEvent.click(screen.getByRole("button", { name: /create slipper/i }));

    await waitFor(() => {
      expect(mockSaveSlipperAction).toHaveBeenCalledWith({
        name: "Moremi Mule",
        slug: "moremi-mule",
        section: "female",
        description: "Soft suede footbed.",
        highlights: ["Hand-stitched"],
        isAvailable: true,
        featured: false,
        colourIds: ["col-1"],
        sizes: ["38"],
        images: [],
      });
    });

    expect(mockPush).toHaveBeenCalledWith("/admin");
    expect(mockRefresh).toHaveBeenCalled();
  });

  it("renders a role=alert error banner when saveSlipperAction returns an error", async () => {
    mockSaveSlipperAction.mockResolvedValue({
      ok: false,
      error: "A Slipper with this slug already exists.",
    });

    render(
      <SlipperForm
        initialSlipper={EXISTING_SLIPPER}
        availableColours={SAMPLE_COLOURS}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /save changes/i }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("A Slipper with this slug already exists.");
    expect(mockPush).not.toHaveBeenCalled();
  });
});
