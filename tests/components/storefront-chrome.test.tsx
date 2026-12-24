import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BagProvider } from "@/components/bag/bag-provider";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";
import { TrustStrip } from "@/components/storefront/trust-strip";
import { serializeBag } from "@/domain/bag";

const mockPathname = vi.fn<() => string | null>(() => "/");

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname(),
}));

describe("Storefront chrome (SiteHeader, TrustStrip, SiteFooter)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockPathname.mockReturnValue("/");
  });

  it("renders SiteHeader with brand, Male, Female, and live Bag unit badge", async () => {
    window.localStorage.setItem(
      "tumssoles.bag.v1",
      serializeBag({
        items: [
          {
            kind: "single",
            id: "s-1",
            slipperId: "slip-1",
            slipperName: "Akoka Slide",
            slipperSlug: "akoka-slide",
            section: "male",
            colourId: "c-1",
            colourName: "Espresso",
            colourHex: "#3B2820",
            size: "42",
            quantity: 3,
          },
        ],
      })
    );

    render(
      <BagProvider>
        <SiteHeader />
      </BagProvider>
    );

    expect(screen.getByRole("link", { name: /tumssoles/i })).toHaveAttribute(
      "href",
      "/"
    );
    expect(screen.getByRole("link", { name: /^male$/i })).toHaveAttribute(
      "href",
      "/male"
    );
    expect(screen.getByRole("link", { name: /^female$/i })).toHaveAttribute(
      "href",
      "/female"
    );

    const bagLink = screen.getByRole("link", { name: /bag/i });
    expect(bagLink).toHaveAttribute("href", "/bag");

    await waitFor(() => {
      expect(screen.getByTestId("bag-unit-count")).toHaveTextContent("3");
    });
  });

  it("renders TrustStrip with WhatsApp reassurance and zero prices", () => {
    const { container } = render(
      <TrustStrip campusTrustLine="Handcrafted leather footwear" />
    );

    expect(
      screen.getByText(/Confirm price & custom pairs on WhatsApp/i)
    ).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/Lagos|UNILAG|[₦$£€]|NGN/i);
  });

  it("renders SiteFooter with brandName, Male, Female, and Bag links without exposing /admin or Lagos", () => {
    const { container } = render(<SiteFooter brandName="Tumssoles" />);

    expect(screen.getByText("Tumssoles")).toBeInTheDocument();
    expect(
      screen.getByText(/Handcrafted leather footwear/i)
    ).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/Lagos/i);
    expect(screen.getByRole("link", { name: /^male$/i })).toHaveAttribute(
      "href",
      "/male"
    );
    expect(screen.getByRole("link", { name: /^female$/i })).toHaveAttribute(
      "href",
      "/female"
    );
    expect(screen.getByRole("link", { name: /^bag$/i })).toHaveAttribute(
      "href",
      "/bag"
    );
    expect(
      screen.queryByRole("link", { name: /vendor cms|admin/i })
    ).not.toBeInTheDocument();
    expect(container.querySelector('a[href*="/admin"]')).toBeNull();
  });

  it("skips rendering SiteHeader, TrustStrip, and SiteFooter on /admin routes", () => {
    mockPathname.mockReturnValue("/admin/slippers");

    const { container } = render(
      <BagProvider>
        <TrustStrip campusTrustLine="UNILAG Delivery" />
        <SiteHeader />
        <SiteFooter />
      </BagProvider>
    );

    expect(container).toBeEmptyDOMElement();
  });
});
