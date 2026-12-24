import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Colour, Slipper } from "@/domain/types";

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

import CataloguePage from "@/app/catalogue/page";

const TEST_COLOURS: Colour[] = [
  { id: "col-espresso", name: "Espresso", hex: "#3B2820", sortOrder: 1 },
  { id: "col-cream", name: "Cream", hex: "#EDE3D2", sortOrder: 2 },
];

const TEST_SLIPPERS: Slipper[] = [
  {
    id: "slip-1",
    name: "Lagos Palm",
    slug: "lagos-palm",
    section: "male",
    description: "Wide-strap palm.",
    highlights: ["Full-grain leather"],
    isAvailable: true,
    featured: true,
    sortOrder: 1,
    images: [],
    colours: [TEST_COLOURS[0]],
    sizes: ["41", "42"],
  },
  {
    id: "slip-2",
    name: "Lekki Strap",
    slug: "lekki-strap",
    section: "female",
    description: "Double-strap sandal.",
    highlights: ["Cushioned sole"],
    isAvailable: true,
    featured: false,
    sortOrder: 2,
    images: [],
    colours: [TEST_COLOURS[1]],
    sizes: ["38", "39"],
  },
];

describe("Full Catalogue Page (/catalogue)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetPublicCatalogue.mockResolvedValue(TEST_SLIPPERS);
    mockGetAllColours.mockResolvedValue(TEST_COLOURS);
    mockGetStoreSettings.mockResolvedValue({
      brandName: "Tumssoles",
      whatsappNumber: "2348000000000",
      campusTrustLine: "Handcrafted leather footwear",
      whatsappGreeting: "Hello Tumssoles!",
    });
  });

  it("renders all Slippers (featured and non-featured) with All/Male/Female tabs and zero prices", async () => {
    const ui = await CataloguePage({ searchParams: Promise.resolve({}) });
    const { container } = render(ui);

    expect(mockGetPublicCatalogue).toHaveBeenCalledTimes(1);
    expect(mockGetAllColours).toHaveBeenCalledTimes(1);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /all slippers/i
    );
    expect(screen.getByRole("button", { name: /^all$/i })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /direct whatsapp inquiry/i }).getAttribute("href")
    ).toMatch(/^https:\/\/wa\.me\/2348000000000\?text=/);
    expect(screen.getByText("Lagos Palm")).toBeInTheDocument();
    expect(screen.getByText("Lekki Strap")).toBeInTheDocument();

    expect(container.textContent).not.toMatch(/[₦$€£]|NGN/i);
    expect(container.querySelector('a[href*="/admin"]')).toBeNull();
  });

  it("pre-selects ?colour= query parameter on /catalogue", async () => {
    const ui = await CataloguePage({
      searchParams: Promise.resolve({ colour: "col-cream" }),
    });
    render(ui);

    expect(screen.getByRole("button", { name: /cream/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.queryByText("Lagos Palm")).not.toBeInTheDocument();
    expect(screen.getByText("Lekki Strap")).toBeInTheDocument();
  });
});
