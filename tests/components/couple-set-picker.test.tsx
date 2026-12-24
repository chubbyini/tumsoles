import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CoupleSetPicker } from "@/components/storefront/couple-set-picker";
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

const OLIVE: Colour = {
  id: "col-olive",
  name: "Olive",
  hex: "#5F6B4E",
  sortOrder: 3,
};

function makeSlipper(overrides: Partial<Slipper> & { id: string; name: string }): Slipper {
  return {
    slug: overrides.id,
    section: "female",
    description: "Handcrafted campus slipper.",
    highlights: ["Soft footbed"],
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
    sizes: ["38", "39", "40"],
    ...overrides,
  };
}

const PARTNER_1 = makeSlipper({
  id: "slip-male-1",
  name: "Akoka Slide",
  section: "male",
  colours: [ESPRESSO, SAND],
  sizes: ["41", "42", "43"],
});

const EXACT_FEMALE = makeSlipper({
  id: "slip-female-exact",
  name: "Moremi Mule",
  section: "female",
  colours: [ESPRESSO, OLIVE],
  sizes: ["38", "39", "40"],
});

const EXACT_UNISEX = makeSlipper({
  id: "slip-unisex-exact",
  name: "Lagoon Cross",
  section: "unisex",
  colours: [ESPRESSO],
  sizes: ["39", "40", "41"],
});

const FALLBACK_FEMALE = makeSlipper({
  id: "slip-female-fallback",
  name: "Jaja Loafer",
  section: "female",
  colours: [SAND, OLIVE],
  sizes: ["37", "38", "39"],
});

const SAME_SECTION_MALE = makeSlipper({
  id: "slip-male-2",
  name: "Yaba Palm",
  section: "male",
  colours: [ESPRESSO],
  sizes: ["42", "43"],
});

const OUT_OF_STOCK_FEMALE = makeSlipper({
  id: "slip-female-oos",
  name: "Kofo Sandal",
  section: "female",
  isAvailable: false,
  colours: [ESPRESSO],
  sizes: ["38", "39"],
});

describe("CoupleSetPicker", () => {
  it("shows colour-matched opposite-section Partner 2 Slippers first and hides fallback styles until toggled", () => {
    const onSelectPartner2 = vi.fn();

    render(
      <CoupleSetPicker
        partner1={PARTNER_1}
        chosenColour={ESPRESSO}
        catalogue={[
          PARTNER_1,
          EXACT_FEMALE,
          EXACT_UNISEX,
          FALLBACK_FEMALE,
          SAME_SECTION_MALE,
          OUT_OF_STOCK_FEMALE,
        ]}
        selectedPartner2={null}
        selectedColour2={null}
        selectedSize2={null}
        onSelectPartner2={onSelectPartner2}
        onSelectColour2={vi.fn()}
        onSelectSize2={vi.fn()}
      />
    );

    expect(screen.getByText("Moremi Mule")).toBeInTheDocument();
    expect(screen.getByText("Lagoon Cross")).toBeInTheDocument();

    expect(screen.queryByText("Jaja Loafer")).not.toBeInTheDocument();
    expect(screen.queryByText("Yaba Palm")).not.toBeInTheDocument();
    expect(screen.queryByText("Kofo Sandal")).not.toBeInTheDocument();
    expect(screen.queryByText("Akoka Slide")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Moremi Mule/i }));
    expect(onSelectPartner2).toHaveBeenCalledWith(EXACT_FEMALE);
  });

  it("renders a warm fallback notice and automatically shows fallbackMatches when exactMatches is empty", () => {
    render(
      <CoupleSetPicker
        partner1={PARTNER_1}
        chosenColour={ESPRESSO}
        catalogue={[PARTNER_1, FALLBACK_FEMALE, OUT_OF_STOCK_FEMALE]}
        selectedPartner2={null}
        selectedColour2={null}
        selectedSize2={null}
        onSelectPartner2={vi.fn()}
        onSelectColour2={vi.fn()}
        onSelectSize2={vi.fn()}
      />
    );

    expect(screen.getByRole("status").textContent).toMatch(
      /no opposite-section styles currently come in Espresso/i
    );
    expect(screen.getByText("Jaja Loafer")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /show all styles \/ other colours/i })
    ).not.toBeInTheDocument();
  });

  it("toggles fallbackMatches when 'Show all styles / other colours' is clicked", () => {
    render(
      <CoupleSetPicker
        partner1={PARTNER_1}
        chosenColour={ESPRESSO}
        catalogue={[PARTNER_1, EXACT_FEMALE, FALLBACK_FEMALE]}
        selectedPartner2={null}
        selectedColour2={null}
        selectedSize2={null}
        onSelectPartner2={vi.fn()}
        onSelectColour2={vi.fn()}
        onSelectSize2={vi.fn()}
      />
    );

    expect(screen.queryByText("Jaja Loafer")).not.toBeInTheDocument();

    const toggleButton = screen.getByRole("button", {
      name: /show all styles \/ other colours/i,
    });
    fireEvent.click(toggleButton);

    expect(screen.getByText("Jaja Loafer")).toBeInTheDocument();
    // Exact match remains listed first in DOM order
    const moremi = screen.getByText("Moremi Mule");
    const jaja = screen.getByText("Jaja Loafer");
    expect(
      moremi.compareDocumentPosition(jaja) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    fireEvent.click(toggleButton);
    expect(screen.queryByText("Jaja Loafer")).not.toBeInTheDocument();
  });

  it("renders Partner 2 Colour swatches (defaulting to chosenColour) and EU Size pills with 44px min height", () => {
    const onSelectColour2 = vi.fn();
    const onSelectSize2 = vi.fn();

    const { container } = render(
      <CoupleSetPicker
        partner1={PARTNER_1}
        chosenColour={ESPRESSO}
        catalogue={[PARTNER_1, EXACT_FEMALE, FALLBACK_FEMALE]}
        selectedPartner2={EXACT_FEMALE}
        selectedColour2={null}
        selectedSize2={null}
        onSelectPartner2={vi.fn()}
        onSelectColour2={onSelectColour2}
        onSelectSize2={onSelectSize2}
      />
    );

    const espressoSwatch = screen.getByRole("button", {
      name: /partner 2 colour: Espresso/i,
    });
    const oliveSwatch = screen.getByRole("button", {
      name: /partner 2 colour: Olive/i,
    });

    expect(espressoSwatch).toHaveAttribute("aria-pressed", "true");
    expect(oliveSwatch).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(oliveSwatch);
    expect(onSelectColour2).toHaveBeenCalledWith(OLIVE);

    const size38 = screen.getByRole("button", { name: /^38$/ });
    const size39 = screen.getByRole("button", { name: /^39$/ });
    expect(size38.className).toContain("min-h-[44px]");
    expect(size39.className).toContain("min-h-[44px]");

    fireEvent.click(size39);
    expect(onSelectSize2).toHaveBeenCalledWith("39");

    // Zero prices or currency symbols anywhere
    expect(container.textContent).not.toMatch(/[₦$£€]|NGN|USD/i);
  });
});
