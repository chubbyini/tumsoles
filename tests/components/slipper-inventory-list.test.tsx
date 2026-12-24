import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Colour, Slipper } from "@/domain/types";

const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: mockRefresh,
  }),
}));

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    className,
    sizes,
  }: {
    src: string;
    alt: string;
    className?: string;
    sizes?: string;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} data-sizes={sizes} />
  ),
}));

const mockToggleAvailability = vi.fn();
const mockDeleteSlipper = vi.fn();

vi.mock("@/app/admin/actions", () => ({
  toggleSlipperAvailabilityAction: (input: { id: string; isAvailable: boolean }) =>
    mockToggleAvailability(input),
  deleteSlipperAction: (input: { id: string }) => mockDeleteSlipper(input),
}));

import { SlipperInventoryList } from "@/components/admin/slipper-inventory-list";

const COLOURS: Colour[] = [
  { id: "col-1", name: "Espresso", hex: "#3B2820", sortOrder: 1 },
  { id: "col-2", name: "Sand", hex: "#D8C3A5", sortOrder: 2 },
  { id: "col-3", name: "Cognac", hex: "#8C5A3C", sortOrder: 3 },
];

const INITIAL_SLIPPERS: Slipper[] = [
  {
    id: "slip-1",
    name: "Akoka Slide",
    slug: "akoka-slide",
    section: "male",
    description: "Clean palm slide for daily campus walks.",
    highlights: ["Handcrafted leather"],
    isAvailable: true,
    featured: true,
    sortOrder: 1,
    images: [
      {
        id: "img-1",
        slipperId: "slip-1",
        storagePath: "slippers/akoka-1.jpg",
        url: "https://example.com/akoka-1.jpg",
        isCover: true,
        sortOrder: 1,
      },
    ],
    colours: [COLOURS[0], COLOURS[1]],
    sizes: ["41", "42", "43"],
  },
  {
    id: "slip-2",
    name: "Moremi Mule",
    slug: "moremi-mule",
    section: "female",
    description: "Minimalist mule with soft suede footbed.",
    highlights: ["Cushioned sole"],
    isAvailable: false,
    featured: false,
    sortOrder: 2,
    images: [
      {
        id: "img-2",
        slipperId: "slip-2",
        storagePath: "slippers/moremi-1.jpg",
        url: "https://example.com/moremi-1.jpg",
        isCover: true,
        sortOrder: 1,
      },
    ],
    colours: [COLOURS[2]],
    sizes: ["37", "38"],
  },
  {
    id: "slip-3",
    name: "Lagoon Cross",
    slug: "lagoon-cross-unisex",
    section: "unisex",
    description: "Versatile cross-strap slipper.",
    highlights: ["Water-friendly"],
    isAvailable: true,
    featured: false,
    sortOrder: 3,
    images: [],
    colours: [COLOURS[0], COLOURS[1], COLOURS[2]],
    sizes: ["39", "40", "41", "42"],
  },
];

describe("SlipperInventoryList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders Add Slipper link, search input, section pills, and slipper cards with zero prices", () => {
    const { container } = render(
      <SlipperInventoryList initialSlippers={INITIAL_SLIPPERS} />
    );

    const addLink = screen.getByRole("link", { name: /add slipper/i });
    expect(addLink).toHaveAttribute("href", "/admin/slippers/new");

    expect(screen.getByRole("searchbox")).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "All" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Male" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Female" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Unisex" })).toBeInTheDocument();

    expect(screen.getByText("Akoka Slide")).toBeInTheDocument();
    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();
    expect(screen.getByText("Lagoon Cross")).toBeInTheDocument();

    expect(screen.getByText(/2 Colours · 3 Sizes/i)).toBeInTheDocument();
    expect(screen.getByText(/1 Colour · 2 Sizes/i)).toBeInTheDocument();
    expect(screen.getByText(/3 Colours · 4 Sizes/i)).toBeInTheDocument();

    const editLinks = screen.getAllByRole("link", { name: /edit/i });
    expect(editLinks[0]).toHaveAttribute("href", "/admin/slippers/slip-1");
    expect(editLinks[1]).toHaveAttribute("href", "/admin/slippers/slip-2");

    expect(screen.getByAltText("Akoka Slide")).toHaveAttribute(
      "src",
      "https://example.com/akoka-1.jpg"
    );

    expect(container.textContent).not.toMatch(/[₦$€£]|NGN|\bprice\b|\btotal\b/i);
  });

  it("filters slippers by name or slug via search input", () => {
    render(<SlipperInventoryList initialSlippers={INITIAL_SLIPPERS} />);

    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "moremi" } });

    expect(screen.queryByText("Akoka Slide")).not.toBeInTheDocument();
    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();
    expect(screen.queryByText("Lagoon Cross")).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: "lagoon-cross-unisex" } });
    expect(screen.getByText("Lagoon Cross")).toBeInTheDocument();
    expect(screen.queryByText("Moremi Mule")).not.toBeInTheDocument();
  });

  it("filters slippers by Section pills", () => {
    render(<SlipperInventoryList initialSlippers={INITIAL_SLIPPERS} />);

    fireEvent.click(screen.getByRole("button", { name: "Male" }));
    expect(screen.getByText("Akoka Slide")).toBeInTheDocument();
    expect(screen.queryByText("Moremi Mule")).not.toBeInTheDocument();
    expect(screen.queryByText("Lagoon Cross")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Female" }));
    expect(screen.queryByText("Akoka Slide")).not.toBeInTheDocument();
    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Unisex" }));
    expect(screen.getByText("Lagoon Cross")).toBeInTheDocument();
    expect(screen.queryByText("Moremi Mule")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(screen.getByText("Akoka Slide")).toBeInTheDocument();
    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();
    expect(screen.getByText("Lagoon Cross")).toBeInTheDocument();
  });

  it("toggles availability in one tap and refreshes on success", async () => {
    mockToggleAvailability.mockResolvedValue({
      ok: true,
      data: { id: "slip-1", isAvailable: false },
    });

    render(<SlipperInventoryList initialSlippers={INITIAL_SLIPPERS} />);

    const card = screen.getByTestId("slipper-card-slip-1");
    const toggleBtn = within(card).getByRole("button", { name: /^available$/i });

    fireEvent.click(toggleBtn);

    await waitFor(() => {
      expect(mockToggleAvailability).toHaveBeenCalledWith({
        id: "slip-1",
        isAvailable: false,
      });
      expect(mockRefresh).toHaveBeenCalledTimes(1);
    });

    expect(
      within(card).getByRole("button", { name: /^out of stock$/i })
    ).toBeInTheDocument();
  });

  it("reverts availability and displays an error banner when toggle fails", async () => {
    mockToggleAvailability.mockResolvedValue({
      ok: false,
      error: "Database connection failed.",
    });

    render(<SlipperInventoryList initialSlippers={INITIAL_SLIPPERS} />);

    const card = screen.getByTestId("slipper-card-slip-1");
    fireEvent.click(within(card).getByRole("button", { name: /^available$/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Database connection failed."
      );
    });

    expect(
      within(card).getByRole("button", { name: /^available$/i })
    ).toBeInTheDocument();
    expect(mockRefresh).not.toHaveBeenCalled();
  });

  it("requires inline confirmation before deleting and removes slipper on success", async () => {
    mockDeleteSlipper.mockResolvedValue({ ok: true });

    render(<SlipperInventoryList initialSlippers={INITIAL_SLIPPERS} />);

    const card = screen.getByTestId("slipper-card-slip-2");
    fireEvent.click(within(card).getByRole("button", { name: /^delete$/i }));

    expect(mockDeleteSlipper).not.toHaveBeenCalled();
    expect(
      within(card).getByRole("button", { name: /confirm/i })
    ).toBeInTheDocument();

    // Cancel closes confirmation without deleting
    fireEvent.click(within(card).getByRole("button", { name: /cancel/i }));
    expect(mockDeleteSlipper).not.toHaveBeenCalled();
    expect(
      within(card).queryByRole("button", { name: /confirm/i })
    ).not.toBeInTheDocument();

    // Confirm deletes the slipper
    fireEvent.click(within(card).getByRole("button", { name: /^delete$/i }));
    fireEvent.click(within(card).getByRole("button", { name: /confirm/i }));

    await waitFor(() => {
      expect(mockDeleteSlipper).toHaveBeenCalledWith({ id: "slip-2" });
      expect(mockRefresh).toHaveBeenCalledTimes(1);
    });

    expect(screen.queryByText("Moremi Mule")).not.toBeInTheDocument();
  });

  it("displays an error banner when delete fails", async () => {
    mockDeleteSlipper.mockResolvedValue({
      ok: false,
      error: "Failed to delete Slipper.",
    });

    render(<SlipperInventoryList initialSlippers={INITIAL_SLIPPERS} />);

    const card = screen.getByTestId("slipper-card-slip-2");
    fireEvent.click(within(card).getByRole("button", { name: /^delete$/i }));
    fireEvent.click(within(card).getByRole("button", { name: /confirm/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Failed to delete Slipper."
      );
    });

    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();
  });
});
