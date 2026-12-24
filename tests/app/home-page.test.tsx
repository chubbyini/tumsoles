import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Colour, Slipper, StoreSettings } from "@/domain/types";

const mockGetPublicCatalogue = vi.fn();
const mockGetAllColours = vi.fn();
const mockGetStoreSettings = vi.fn();

vi.mock("@/lib/catalogue-repository", () => ({
  getPublicCatalogue: () => mockGetPublicCatalogue(),
  getAllColours: () => mockGetAllColours(),
  getStoreSettings: () => mockGetStoreSettings(),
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

import HomePage from "@/app/page";

const TEST_COLOURS: Colour[] = [
  { id: "col-espresso", name: "Espresso", hex: "#3B2820", sortOrder: 1 },
  { id: "col-saddle", name: "Saddle Brown", hex: "#8C5A3C", sortOrder: 2 },
];

const TEST_SLIPPERS: Slipper[] = [
  {
    id: "slip-1",
    name: "Akoka Slide",
    slug: "akoka-slide",
    section: "male",
    description: "Handcrafted palm slide.",
    highlights: ["Full-grain leather"],
    isAvailable: true,
    featured: true,
    sortOrder: 1,
    images: [],
    colours: [TEST_COLOURS[0]],
    sizes: ["41", "42", "43"],
  },
  {
    id: "slip-2",
    name: "Moremi Mule",
    slug: "moremi-mule",
    section: "female",
    description: "Minimalist campus mule.",
    highlights: ["Soft suede footbed"],
    isAvailable: true,
    featured: true,
    sortOrder: 2,
    images: [],
    colours: [TEST_COLOURS[0], TEST_COLOURS[1]],
    sizes: ["38", "39", "40"],
  },
];

const TEST_SETTINGS: StoreSettings = {
  brandName: "Tumssoles",
  whatsappNumber: "2348000000000",
  campusTrustLine: "Handcrafted in Lagos • Made to Order",
  whatsappGreeting: "Hello Tumssoles!",
};

describe("Storefront Home Page (/)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetPublicCatalogue.mockResolvedValue(TEST_SLIPPERS);
    mockGetAllColours.mockResolvedValue(TEST_COLOURS);
    mockGetStoreSettings.mockResolvedValue(TEST_SETTINGS);
  });

  it("renders editorial hero, Male & Female section cards, Couple Set callout, and zero prices", async () => {
    const ui = await HomePage({ searchParams: Promise.resolve({}) });
    const { container } = render(ui);

    expect(mockGetPublicCatalogue).toHaveBeenCalledTimes(1);
    expect(mockGetAllColours).toHaveBeenCalledTimes(1);
    expect(mockGetStoreSettings).toHaveBeenCalledTimes(1);

    // Editorial hero trust & WhatsApp guidance
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(
      screen.getByText(TEST_SETTINGS.campusTrustLine)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/confirm price & pay directly on whatsapp/i)
    ).toBeInTheDocument();

    // Male & Female section jump cards
    const sectionRegion = screen.getByRole("region", {
      name: /shop by section/i,
    });
    const maleLink = within(sectionRegion).getByRole("link", {
      name: /explore male/i,
    });
    expect(maleLink).toHaveAttribute("href", "/male");

    const femaleLink = within(sectionRegion).getByRole("link", {
      name: /explore female/i,
    });
    expect(femaleLink).toHaveAttribute("href", "/female");

    // Couple Set spotlight callout
    expect(
      screen.getByRole("heading", { name: /couple set/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/matching colour/i)).toBeInTheDocument();

    // Catalogue section with Section tabs & Slipper cards
    const catalogueSection = container.querySelector("#catalogue");
    expect(catalogueSection).not.toBeNull();
    expect(
      screen.getByRole("group", { name: /filter by section/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Akoka Slide")).toBeInTheDocument();
    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();

    // Strictly zero prices or currency symbols, and no overt student/campus copy
    expect(container.textContent).not.toMatch(/[₦$€£]|NGN/i);
    expect(container.textContent).not.toMatch(
      /UNILAG|campus|hostel|lecture|link-up/i
    );
  });

  it("passes optional ?colour= searchParam to CatalogueGrid for pre-selection", async () => {
    const ui = await HomePage({
      searchParams: Promise.resolve({ colour: "col-saddle" }),
    });
    render(ui);

    const saddleButton = screen.getByRole("button", { name: /saddle brown/i });
    expect(saddleButton).toHaveAttribute("aria-pressed", "true");

    // Only Moremi Mule has Saddle Brown
    expect(screen.queryByText("Akoka Slide")).not.toBeInTheDocument();
    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();
  });
});
