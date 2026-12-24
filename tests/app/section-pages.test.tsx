import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Colour, Slipper } from "@/domain/types";

const mockGetPublicCatalogue = vi.fn();
const mockGetAllColours = vi.fn();
const mockGetStoreSettings = vi.fn();

vi.mock("@/lib/catalogue-repository", () => ({
  getPublicCatalogue: (section?: "male" | "female") =>
    mockGetPublicCatalogue(section),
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

import MalePage, { metadata as maleMetadata } from "@/app/male/page";
import FemalePage, { metadata as femaleMetadata } from "@/app/female/page";

const TEST_COLOURS: Colour[] = [
  { id: "col-espresso", name: "Espresso", hex: "#3B2820", sortOrder: 1 },
  { id: "col-saddle", name: "Saddle Brown", hex: "#8C5A3C", sortOrder: 2 },
  { id: "col-cream", name: "Cream", hex: "#EDE3D2", sortOrder: 3 },
];

const TEST_SLIPPERS: Slipper[] = [
  {
    id: "slip-male",
    name: "Lagos Palm",
    slug: "lagos-palm",
    section: "male",
    description: "Structured palm slide for daily campus walks.",
    highlights: ["Full-grain leather"],
    isAvailable: true,
    featured: true,
    sortOrder: 1,
    images: [],
    colours: [TEST_COLOURS[0], TEST_COLOURS[1]],
    sizes: ["41", "42", "43"],
  },
  {
    id: "slip-female",
    name: "Moremi Mule",
    slug: "moremi-mule",
    section: "female",
    description: "Minimalist mule with soft suede footbed.",
    highlights: ["Soft suede footbed"],
    isAvailable: true,
    featured: true,
    sortOrder: 2,
    images: [],
    colours: [TEST_COLOURS[2], TEST_COLOURS[1]],
    sizes: ["38", "39", "40"],
  },
  {
    id: "slip-unisex",
    name: "UNILAG Slide",
    slug: "unilag-slide",
    section: "unisex",
    description: "Unisex crossover slipper for both sections.",
    highlights: ["Couple Set favourite"],
    isAvailable: true,
    featured: true,
    sortOrder: 3,
    images: [],
    colours: [TEST_COLOURS[0]],
    sizes: ["39", "40", "41", "42"],
  },
];

describe("Male Section Page (/male)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetStoreSettings.mockResolvedValue({
      brandName: "Tumssoles",
      whatsappNumber: "2348000000000",
      campusTrustLine: "Handcrafted leather footwear",
      whatsappGreeting: "Hello Tumssoles!",
    });
    mockGetPublicCatalogue.mockImplementation(
      async (section?: "male" | "female") =>
        TEST_SLIPPERS.filter(
          (slipper) =>
            !section ||
            slipper.section === section ||
            slipper.section === "unisex"
        )
    );
    mockGetAllColours.mockResolvedValue(TEST_COLOURS);
  });

  it("exports warm editorial metadata and OpenGraph tags with zero prices", () => {
    expect(maleMetadata.title).toBeTruthy();
    expect(maleMetadata.description).toBeTruthy();
    expect(maleMetadata.openGraph?.title).toBeTruthy();
    expect(maleMetadata.openGraph?.description).toBeTruthy();

    const metaText = JSON.stringify(maleMetadata);
    expect(metaText).toMatch(/male/i);
    expect(metaText).not.toMatch(/[₦$€£]|NGN/i);
  });

  it("fetches male catalogue + colours, renders Male + Unisex Slippers without section tabs, and shows zero prices", async () => {
    const ui = await MalePage({ searchParams: Promise.resolve({}) });
    const { container } = render(ui);

    expect(mockGetPublicCatalogue).toHaveBeenCalledWith("male");
    expect(mockGetAllColours).toHaveBeenCalledTimes(1);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /male/i
    );
    expect(
      screen.queryByRole("group", { name: /filter by section/i })
    ).not.toBeInTheDocument();

    expect(screen.getByText("Lagos Palm")).toBeInTheDocument();
    expect(screen.getByText("UNILAG Slide")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /direct whatsapp inquiry/i }).getAttribute("href")
    ).toMatch(/^https:\/\/wa\.me\/2348000000000\?text=/);
    expect(screen.queryByText("Moremi Mule")).not.toBeInTheDocument();

    expect(container.textContent).not.toMatch(/[₦$€£]|NGN/i);
  });

  it("filters Male + Unisex Slippers cleanly by ?colour= searchParam", async () => {
    const ui = await MalePage({
      searchParams: Promise.resolve({ colour: "col-saddle" }),
    });
    render(ui);

    const saddleButton = screen.getByRole("button", { name: /saddle brown/i });
    expect(saddleButton).toHaveAttribute("aria-pressed", "true");

    expect(screen.getByText("Lagos Palm")).toBeInTheDocument();
    expect(screen.queryByText("UNILAG Slide")).not.toBeInTheDocument();
    expect(screen.queryByText("Moremi Mule")).not.toBeInTheDocument();
  });
});

describe("Female Section Page (/female)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetStoreSettings.mockResolvedValue({
      brandName: "Tumssoles",
      whatsappNumber: "2348000000000",
      campusTrustLine: "Handcrafted leather footwear",
      whatsappGreeting: "Hello Tumssoles!",
    });
    mockGetPublicCatalogue.mockImplementation(
      async (section?: "male" | "female") =>
        TEST_SLIPPERS.filter(
          (slipper) =>
            !section ||
            slipper.section === section ||
            slipper.section === "unisex"
        )
    );
    mockGetAllColours.mockResolvedValue(TEST_COLOURS);
  });

  it("exports warm editorial metadata and OpenGraph tags with zero prices", () => {
    expect(femaleMetadata.title).toBeTruthy();
    expect(femaleMetadata.description).toBeTruthy();
    expect(femaleMetadata.openGraph?.title).toBeTruthy();
    expect(femaleMetadata.openGraph?.description).toBeTruthy();

    const metaText = JSON.stringify(femaleMetadata);
    expect(metaText).toMatch(/female/i);
    expect(metaText).not.toMatch(/[₦$€£]|NGN/i);
  });

  it("fetches female catalogue + colours, renders Female + Unisex Slippers without section tabs, and shows zero prices", async () => {
    const ui = await FemalePage({ searchParams: Promise.resolve({}) });
    const { container } = render(ui);

    expect(mockGetPublicCatalogue).toHaveBeenCalledWith("female");
    expect(mockGetAllColours).toHaveBeenCalledTimes(1);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /female/i
    );
    expect(
      screen.queryByRole("group", { name: /filter by section/i })
    ).not.toBeInTheDocument();

    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();
    expect(screen.getByText("UNILAG Slide")).toBeInTheDocument();
    expect(screen.queryByText("Lagos Palm")).not.toBeInTheDocument();

    expect(container.textContent).not.toMatch(/[₦$€£]|NGN/i);
  });

  it("filters Female + Unisex Slippers cleanly by ?colour= searchParam", async () => {
    const ui = await FemalePage({
      searchParams: Promise.resolve({ colour: ["col-cream"] }),
    });
    render(ui);

    const creamButton = screen.getByRole("button", { name: /cream/i });
    expect(creamButton).toHaveAttribute("aria-pressed", "true");

    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();
    expect(screen.queryByText("UNILAG Slide")).not.toBeInTheDocument();
    expect(screen.queryByText("Lagos Palm")).not.toBeInTheDocument();
  });
});
