import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import GlobalErrorBoundary from "@/app/error";
import StorefrontLoading from "@/app/loading";
import GlobalNotFound from "@/app/not-found";
import SlipperNotFound from "@/app/slipper/[slug]/not-found";

describe("Branded error, loading, and 404 boundaries", () => {
  it("renders global 404 page with warm editorial copy, navigation links, and zero prices", () => {
    const { container } = render(<GlobalNotFound />);

    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();

    const exploreLink = screen.getByRole("link", {
      name: /explore catalogue/i,
    });
    expect(exploreLink).toHaveAttribute("href", "/");

    const maleLink = screen.getByRole("link", { name: /^male/i });
    expect(maleLink).toHaveAttribute("href", "/male");

    const femaleLink = screen.getByRole("link", { name: /^female/i });
    expect(femaleLink).toHaveAttribute("href", "/female");

    expect(container.textContent).not.toMatch(/[₦$€£]|NGN|\bprice\b/i);
  });

  it("renders slipper-specific 404 page ('Slipper not found') with links to /, /male, and /female", () => {
    const { container } = render(<SlipperNotFound />);

    expect(
      screen.getByRole("heading", { name: /slipper not found/i })
    ).toBeInTheDocument();

    const homeLink = screen.getByRole("link", { name: /explore catalogue/i });
    expect(homeLink).toHaveAttribute("href", "/");

    const maleLink = screen.getByRole("link", { name: /^male/i });
    expect(maleLink).toHaveAttribute("href", "/male");

    const femaleLink = screen.getByRole("link", { name: /^female/i });
    expect(femaleLink).toHaveAttribute("href", "/female");

    expect(container.textContent).not.toMatch(/[₦$€£]|NGN|\bprice\b/i);
  });

  it("renders branded error boundary with Try Again (reset) and Back to Catalogue (/) links", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const mockReset = vi.fn();

    const { container } = render(
      <GlobalErrorBoundary
        error={new Error("Unexpected failure")}
        reset={mockReset}
      />
    );

    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();

    const tryAgainButton = screen.getByRole("button", { name: /try again/i });
    fireEvent.click(tryAgainButton);
    expect(mockReset).toHaveBeenCalledTimes(1);

    const backLink = screen.getByRole("link", {
      name: /back to catalogue/i,
    });
    expect(backLink).toHaveAttribute("href", "/");

    expect(container.textContent).not.toMatch(/[₦$€£]|NGN|\bprice\b/i);
    errorSpy.mockRestore();
  });

  it("renders warm #F3ECE2 pulse skeleton matching the mobile 2-column storefront grid", () => {
    const { container } = render(<StorefrontLoading />);

    const grid = screen.getByTestId("storefront-loading-grid");
    expect(grid.className).toContain("grid-cols-2");

    const pulseCards = container.querySelectorAll(".animate-pulse");
    expect(pulseCards.length).toBeGreaterThanOrEqual(4);
    expect(container.innerHTML).toContain("bg-[#F3ECE2]");
    expect(container.textContent).not.toMatch(/[₦$€£]|NGN|\bprice\b/i);
  });
});
