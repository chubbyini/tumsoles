import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Colour, Slipper, StoreSettings } from "@/domain/types";

const mockGetFeaturedCatalogue = vi.fn();
const mockGetAllColours = vi.fn();
const mockGetStoreSettings = vi.fn();

vi.mock("@/lib/catalogue-repository", () => ({
  getFeaturedCatalogue: () => mockGetFeaturedCatalogue(),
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
    description: "Minimalist leather mule.",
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
  campusTrustLine: "Handcrafted leather footwear",
  whatsappGreeting: "Hello Tumssoles!",
};

describe("Storefront Home Page (/)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetFeaturedCatalogue.mockResolvedValue(TEST_SLIPPERS);
    mockGetAllColours.mockResolvedValue(TEST_COLOURS);
    mockGetStoreSettings.mockResolvedValue(TEST_SETTINGS);
  });

  it("renders chill editorial hero, direct WhatsApp CTA, Male & Female cards, Couple Set div, Featured collection, FAQ, and zero prices", async () => {
    const ui = await HomePage({ searchParams: Promise.resolve({}) });
    const { container } = render(ui);

    expect(mockGetFeaturedCatalogue).toHaveBeenCalledTimes(1);
    expect(mockGetAllColours).toHaveBeenCalledTimes(1);
    expect(mockGetStoreSettings).toHaveBeenCalledTimes(1);

    // Editorial hero headline, subcopy (no pill), and buttons
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /^Handcrafted leather, made for everyday ease\.$/i
    );
    expect(
      screen.getByText(
        /Refined comfort at prices that feel right\. Explore the collection, match a Couple Set, or bring us your own design\./i
      )
    ).toBeInTheDocument();
    expect(
      screen.queryByText(TEST_SETTINGS.campusTrustLine)
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /browse collection/i })
    ).toHaveAttribute("href", "#catalogue");

    const directWhatsAppLink = screen.getByRole("link", {
      name: /whatsapp a custom design/i,
    });
    expect(directWhatsAppLink.getAttribute("href")).toMatch(
      /^https:\/\/wa\.me\/2348000000000\?text=/
    );

    // Male & Female section jump cards
    const sectionRegion = screen.getByRole("region", {
      name: /shop by section/i,
    });
    expect(
      within(sectionRegion).getByRole("link", { name: /explore male/i })
    ).toHaveAttribute("href", "/male");
    expect(
      within(sectionRegion).getByRole("link", { name: /explore female/i })
    ).toHaveAttribute("href", "/female");

    // Couple Set spotlight callout & FAQ
    expect(
      screen.getByRole("heading", { name: /make it a couple set/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /questions, answered/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/do you offer delivery\?/i)).toBeInTheDocument();

    // Featured Collection section with Featured/Male/Female tabs & View All Slippers link
    const catalogueSection = container.querySelector("#catalogue");
    expect(catalogueSection).not.toBeNull();
    expect(
      screen.getByRole("heading", { name: /featured collection/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^featured$/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /view all slippers/i })
    ).toHaveAttribute("href", "/catalogue");
    expect(screen.getByText("Akoka Slide")).toBeInTheDocument();
    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();

    // Strictly zero prices, zero /admin links, and zero Lagos/UNILAG/student-pandering copy
    expect(container.textContent).not.toMatch(/[₦$€£]|NGN/i);
    expect(container.querySelector('a[href*="/admin"]')).toBeNull();
    expect(container.textContent).not.toMatch(
      /Lagos|UNILAG|campus walks|hostel|lecture|link-up/i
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
