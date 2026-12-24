import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CatalogueGrid } from "@/components/storefront/catalogue-grid";
import { SlipperCard } from "@/components/storefront/slipper-card";
import type { Colour, Slipper } from "@/domain/types";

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

const COLOURS: Colour[] = [
  { id: "col-espresso", name: "Espresso", hex: "#3B2820", sortOrder: 1 },
  { id: "col-sand", name: "Sand", hex: "#D8C3A5", sortOrder: 2 },
  { id: "col-olive", name: "Olive", hex: "#5F6B4E", sortOrder: 3 },
];

const SLIPPERS: Slipper[] = [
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
    images: [],
    colours: [COLOURS[1]],
    sizes: ["38", "39", "40"],
  },
  {
    id: "slip-3",
    name: "Lagoon Cross",
    slug: "lagoon-cross",
    section: "unisex",
    description: "Unisex crossover strap slipper.",
    highlights: ["Couple Set favourite"],
    isAvailable: true,
    featured: true,
    sortOrder: 3,
    images: [
      {
        id: "img-3",
        slipperId: "slip-3",
        storagePath: "slippers/lagoon-1.jpg",
        url: "https://example.com/lagoon-1.jpg",
        isCover: true,
        sortOrder: 1,
      },
    ],
    colours: [COLOURS[0]],
    sizes: ["39", "40", "41", "42"],
  },
];

describe("SlipperCard", () => {
  it("links to /slipper/[slug], renders cover image, availability, section eyebrow, colour dots, and zero prices", () => {
    const { container } = render(<SlipperCard slipper={SLIPPERS[0]} />);

    const link = screen.getByRole("link", { name: /akoka slide/i });
    expect(link).toHaveAttribute("href", "/slipper/akoka-slide");

    const img = screen.getByRole("img", { name: /akoka slide/i });
    expect(img).toHaveAttribute("src", "https://example.com/akoka-1.jpg");
    expect(img).toHaveAttribute("data-sizes", "(max-width: 768px) 50vw, 25vw");

    expect(screen.getByText("Available")).toBeInTheDocument();
    expect(screen.getByText("Male")).toBeInTheDocument();
    expect(screen.getByText("Akoka Slide")).toBeInTheDocument();

    const swatches = screen.getAllByTestId("colour-swatch-dot");
    expect(swatches).toHaveLength(2);

    expect(container.textContent).not.toMatch(/[₦$£€]|NGN|\bprice\b/i);
  });

  it("shows Out of Stock badge and graceful fallback when images are empty", () => {
    render(<SlipperCard slipper={SLIPPERS[1]} />);

    expect(screen.getByText("Out of Stock")).toBeInTheDocument();
    expect(screen.getByText("Female")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByTestId("slipper-image-fallback")).toBeInTheDocument();
  });
});

describe("CatalogueGrid", () => {
  it("renders a 2-column mobile grid with zero prices", () => {
    const { container } = render(
      <CatalogueGrid slippers={SLIPPERS} colours={COLOURS} />
    );

    const grid = screen.getByTestId("catalogue-grid");
    expect(grid.className).toContain("grid-cols-2");
    expect(grid.className).toContain("gap-3");
    expect(grid.className).toContain("md:grid-cols-3");
    expect(grid.className).toContain("lg:grid-cols-4");

    expect(screen.getByText("Akoka Slide")).toBeInTheDocument();
    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();
    expect(screen.getByText("Lagoon Cross")).toBeInTheDocument();

    expect(container.textContent).not.toMatch(/[₦$£€]|NGN|\bprice\b/i);
  });

  it("filters by Section (including Unisex in Male and Female views)", () => {
    render(<CatalogueGrid slippers={SLIPPERS} colours={COLOURS} />);

    fireEvent.click(screen.getByRole("button", { name: /^male$/i }));
    expect(screen.getByText("Akoka Slide")).toBeInTheDocument();
    expect(screen.getByText("Lagoon Cross")).toBeInTheDocument();
    expect(screen.queryByText("Moremi Mule")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^female$/i }));
    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();
    expect(screen.getByText("Lagoon Cross")).toBeInTheDocument();
    expect(screen.queryByText("Akoka Slide")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^all$/i }));
    expect(screen.getByText("Akoka Slide")).toBeInTheDocument();
    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();
    expect(screen.getByText("Lagoon Cross")).toBeInTheDocument();
  });

  it("filters by Colour pill and shows empty state with Reset filters when no Slipper matches", () => {
    render(<CatalogueGrid slippers={SLIPPERS} colours={COLOURS} />);

    fireEvent.click(screen.getByRole("button", { name: /sand/i }));
    expect(screen.getByText("Akoka Slide")).toBeInTheDocument();
    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();
    expect(screen.queryByText("Lagoon Cross")).not.toBeInTheDocument();

    // Olive has no matching slippers
    fireEvent.click(screen.getByRole("button", { name: /olive/i }));
    expect(screen.queryByText("Akoka Slide")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /reset filters/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /reset filters/i }));
    expect(screen.getByText("Akoka Slide")).toBeInTheDocument();
    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();
    expect(screen.getByText("Lagoon Cross")).toBeInTheDocument();
  });

  it("respects initialSection and showSectionTabs={false}", () => {
    render(
      <CatalogueGrid
        slippers={SLIPPERS}
        colours={COLOURS}
        initialSection="female"
        showSectionTabs={false}
      />
    );

    expect(
      screen.queryByRole("button", { name: /^all$/i })
    ).not.toBeInTheDocument();
    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();
    expect(screen.getByText("Lagoon Cross")).toBeInTheDocument();
    expect(screen.queryByText("Akoka Slide")).not.toBeInTheDocument();
  });

  it("supports custom allTabLabel='Featured' and pageSize Load more batching", () => {
    render(
      <CatalogueGrid
        slippers={SLIPPERS}
        colours={COLOURS}
        allTabLabel="Featured"
        pageSize={2}
      />
    );

    expect(
      screen.getByRole("button", { name: /^featured$/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Akoka Slide")).toBeInTheDocument();
    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();
    expect(screen.queryByText("Lagoon Cross")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /load more slippers \(1 more\)/i })
    );
    expect(screen.getByText("Lagoon Cross")).toBeInTheDocument();
  });
});
