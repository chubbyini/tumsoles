import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BagProvider, useBag } from "@/components/bag/bag-provider";
import { SlipperConfigurator } from "@/components/storefront/slipper-configurator";
import type { Colour, Slipper } from "@/domain/types";

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    className,
  }: {
    src: string;
    alt: string;
    className?: string;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} />
  ),
}));

const ESPRESSO: Colour = {
  id: "col-espresso",
  name: "Espresso",
  hex: "#3B2820",
  sortOrder: 1,
};

const SAND: Colour = {
  id: "col-sand",
  name: "Sand",
  hex: "#D8C3A5",
  sortOrder: 2,
};

const TAN: Colour = {
  id: "col-tan",
  name: "Tan",
  hex: "#B57B4C",
  sortOrder: 3,
};

function makeSlipper(
  overrides: Partial<Slipper> & { id: string; name: string }
): Slipper {
  return {
    slug: overrides.id,
    section: "male",
    description: "Handcrafted Lagos leather slipper.",
    highlights: ["Soft cushioned footbed", "Hand-stitched upper"],
    isAvailable: true,
    featured: false,
    sortOrder: 1,
    images: [
      {
        id: `img-${overrides.id}`,
        slipperId: overrides.id,
        storagePath: `slippers/${overrides.id}.jpg`,
        url: `https://example.com/${overrides.id}.jpg`,
        isCover: true,
        sortOrder: 1,
      },
    ],
    colours: [ESPRESSO, SAND],
    sizes: ["41", "42", "43"],
    ...overrides,
  };
}

const MALE_SLIPPER = makeSlipper({
  id: "slip-akoka",
  name: "Akoka Slide",
  section: "male",
  colours: [ESPRESSO, SAND],
  sizes: ["41", "42", "43"],
});

const FEMALE_PARTNER = makeSlipper({
  id: "slip-moremi",
  name: "Moremi Mule",
  section: "female",
  colours: [ESPRESSO, TAN],
  sizes: ["38", "39", "40"],
});

const OUT_OF_STOCK_SLIPPER = makeSlipper({
  id: "slip-oos",
  name: "Kofo Sandal",
  section: "female",
  isAvailable: false,
  colours: [ESPRESSO],
  sizes: ["38", "39"],
});

function BagStateProbe() {
  const { items, unitCount } = useBag();
  return (
    <div data-testid="bag-probe" data-unit-count={unitCount}>
      {JSON.stringify(items)}
    </div>
  );
}

function renderWithBag(slipper: Slipper, catalogue: Slipper[] = [MALE_SLIPPER, FEMALE_PARTNER]) {
  return render(
    <BagProvider>
      <SlipperConfigurator slipper={slipper} catalogue={catalogue} />
      <BagStateProbe />
    </BagProvider>
  );
}

describe("SlipperConfigurator", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("adds a configured Single Item to the Bag and shows inline View Bag feedback without prices", () => {
    const { container } = renderWithBag(MALE_SLIPPER);

    // Defaults to first available colour and renders EU size pills with >= 44px touch target
    const espressoBtn = screen.getByRole("button", { name: /Select Colour: Espresso/i });
    expect(espressoBtn).toHaveAttribute("aria-pressed", "true");

    const sandBtn = screen.getByRole("button", { name: /Select Colour: Sand/i });
    fireEvent.click(sandBtn);
    expect(sandBtn).toHaveAttribute("aria-pressed", "true");

    const size42Btn = screen.getByRole("button", { name: "EU 42" });
    expect(size42Btn.className).toContain("min-h-[44px]");
    fireEvent.click(size42Btn);
    expect(size42Btn).toHaveAttribute("aria-pressed", "true");

    // Quantity stepper starts at 1, cannot go below 1, and increments cleanly
    const decreaseBtn = screen.getByRole("button", { name: /Decrease quantity/i });
    const increaseBtn = screen.getByRole("button", { name: /Increase quantity/i });
    expect(decreaseBtn).toBeDisabled();

    fireEvent.click(increaseBtn);
    expect(screen.getByTestId("quantity-value")).toHaveTextContent("2");
    expect(decreaseBtn).not.toBeDisabled();

    const addBtn = screen.getByRole("button", { name: "Add to Bag" });
    fireEvent.click(addBtn);

    const probe = screen.getByTestId("bag-probe");
    expect(probe).toHaveAttribute("data-unit-count", "2");
    const bagItems = JSON.parse(probe.textContent ?? "[]");
    expect(bagItems).toHaveLength(1);
    expect(bagItems[0]).toMatchObject({
      kind: "single",
      slipperId: "slip-akoka",
      slipperName: "Akoka Slide",
      colourId: "col-sand",
      colourName: "Sand",
      size: "42",
      quantity: 2,
    });

    // Inline feedback + View Bag link
    expect(screen.getByText("Added to Bag")).toBeInTheDocument();
    const viewBagLink = screen.getByRole("link", { name: /View Bag/i });
    expect(viewBagLink).toHaveAttribute("href", "/bag");

    // Zero prices or currency symbols
    expect(container.textContent).not.toMatch(/₦|\$|NGN|USD|\bPrice\b/i);
  });

  it("toggles Make it a Couple Set, matches Partner 2, and adds a Couple Set to the Bag", () => {
    renderWithBag(MALE_SLIPPER);

    const coupleToggle = screen.getByRole("button", {
      name: /Make it a Couple Set/i,
    });
    fireEvent.click(coupleToggle);
    expect(coupleToggle).toHaveAttribute("aria-pressed", "true");

    // CTA switches to Add Couple Set to Bag and stays disabled until Partner 2 is chosen
    const addCoupleBtn = screen.getByRole("button", {
      name: "Add Couple Set to Bag",
    });
    expect(addCoupleBtn).toBeDisabled();

    const picker = screen.getByRole("region", { name: "Couple Set Partner 2" });
    const partner2Card = within(picker).getByRole("button", {
      name: /Moremi Mule/i,
    });
    fireEvent.click(partner2Card);

    // Choose Partner 2 EU size
    const partner2Size39 = within(picker).getByRole("button", { name: "39" });
    fireEvent.click(partner2Size39);

    expect(addCoupleBtn).not.toBeDisabled();
    fireEvent.click(addCoupleBtn);

    const probe = screen.getByTestId("bag-probe");
    expect(probe).toHaveAttribute("data-unit-count", "1");
    const bagItems = JSON.parse(probe.textContent ?? "[]");
    expect(bagItems).toHaveLength(1);
    expect(bagItems[0]).toMatchObject({
      kind: "couple-set",
      quantity: 1,
      partner1: {
        slipperId: "slip-akoka",
        colourId: "col-espresso",
        size: "41",
      },
      partner2: {
        slipperId: "slip-moremi",
        colourId: "col-espresso",
        size: "39",
      },
    });

    expect(screen.getByText("Added to Bag")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /View Bag/i })).toHaveAttribute(
      "href",
      "/bag"
    );
  });

  it("displays Out of Stock badge and disables Add to Bag when slipper is unavailable", () => {
    renderWithBag(OUT_OF_STOCK_SLIPPER, [OUT_OF_STOCK_SLIPPER, MALE_SLIPPER]);

    expect(screen.getByTestId("availability-badge")).toHaveTextContent(
      "Out of Stock"
    );

    const addBtn = screen.getByRole("button", { name: "Out of Stock" });
    expect(addBtn).toBeDisabled();
  });
});
