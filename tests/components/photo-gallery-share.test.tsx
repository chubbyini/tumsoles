import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PhotoGallery } from "@/components/storefront/photo-gallery";
import { ShareButton } from "@/components/storefront/share-button";
import type { SlipperImage } from "@/domain/types";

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

const SAMPLE_IMAGES: SlipperImage[] = [
  {
    id: "img-1",
    slipperId: "slip-1",
    storagePath: "slippers/akoka-1.jpg",
    url: "https://example.com/akoka-1.jpg",
    isCover: true,
    sortOrder: 1,
  },
  {
    id: "img-2",
    slipperId: "slip-1",
    storagePath: "slippers/akoka-2.jpg",
    url: "https://example.com/akoka-2.jpg",
    isCover: false,
    sortOrder: 2,
  },
  {
    id: "img-3",
    slipperId: "slip-1",
    storagePath: "slippers/akoka-3.jpg",
    url: "https://example.com/akoka-3.jpg",
    isCover: false,
    sortOrder: 3,
  },
];

describe("PhotoGallery", () => {
  it("renders a horizontal scroll-snap 4:5 gallery with dots and clickable thumbnails", () => {
    const { container } = render(
      <PhotoGallery images={SAMPLE_IMAGES} slipperName="Akoka Slide" />
    );

    const track = screen.getByTestId("photo-gallery-track");
    expect(track.className).toContain("snap-x");
    expect(track.className).toContain("snap-mandatory");
    expect(track.className).toContain("overflow-x-auto");

    const dots = screen.getAllByTestId("photo-gallery-dot");
    expect(dots).toHaveLength(3);
    expect(dots[0]).toHaveAttribute("aria-current", "true");
    expect(dots[1]).not.toHaveAttribute("aria-current", "true");

    const thumbnails = screen.getAllByTestId("photo-gallery-thumbnail");
    expect(thumbnails).toHaveLength(3);
    expect(thumbnails[0]).toHaveAttribute("aria-pressed", "true");
    expect(thumbnails[1]).toHaveAttribute("aria-pressed", "false");

    expect(container.textContent).not.toMatch(/[₦$£€]|NGN|\bprice\b/i);
  });

  it("updates active dot and thumbnail when a thumbnail is clicked", () => {
    render(<PhotoGallery images={SAMPLE_IMAGES} slipperName="Akoka Slide" />);

    const thumbnails = screen.getAllByTestId("photo-gallery-thumbnail");
    fireEvent.click(thumbnails[1]);

    const dots = screen.getAllByTestId("photo-gallery-dot");
    expect(dots[0]).not.toHaveAttribute("aria-current", "true");
    expect(dots[1]).toHaveAttribute("aria-current", "true");
    expect(thumbnails[1]).toHaveAttribute("aria-pressed", "true");
  });

  it("opens full-screen lightbox on slide tap, navigates with prev/next, and closes via button or Escape", () => {
    render(<PhotoGallery images={SAMPLE_IMAGES} slipperName="Akoka Slide" />);

    const slideTriggers = screen.getAllByTestId("photo-gallery-slide-trigger");
    fireEvent.click(slideTriggers[0]);

    const dialog = screen.getByRole("dialog", { name: /akoka slide/i });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByTestId("lightbox-counter")).toHaveTextContent("1 / 3");

    fireEvent.click(screen.getByRole("button", { name: /next photo/i }));
    expect(screen.getByTestId("lightbox-counter")).toHaveTextContent("2 / 3");

    fireEvent.click(screen.getByRole("button", { name: /previous photo/i }));
    expect(screen.getByTestId("lightbox-counter")).toHaveTextContent("1 / 3");

    fireEvent.keyDown(document, { key: "ArrowRight" });
    expect(screen.getByTestId("lightbox-counter")).toHaveTextContent("2 / 3");

    fireEvent.keyDown(document, { key: "ArrowLeft" });
    expect(screen.getByTestId("lightbox-counter")).toHaveTextContent("1 / 3");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(
      screen.queryByRole("dialog", { name: /akoka slide/i })
    ).not.toBeInTheDocument();

    // Re-open on second slide and close via close button
    fireEvent.click(slideTriggers[1]);
    expect(screen.getByRole("dialog", { name: /akoka slide/i })).toBeInTheDocument();
    expect(screen.getByTestId("lightbox-counter")).toHaveTextContent("2 / 3");

    fireEvent.click(screen.getByRole("button", { name: /close photo gallery/i }));
    expect(
      screen.queryByRole("dialog", { name: /akoka slide/i })
    ).not.toBeInTheDocument();
  });

  it("renders a graceful fallback card when images are empty", () => {
    render(<PhotoGallery images={[]} slipperName="Moremi Mule" />);

    expect(screen.getByTestId("photo-gallery-fallback")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByTestId("photo-gallery-dot")).not.toBeInTheDocument();
  });

  it("omits dots, thumbnails, and prev/next controls when only one image is present", () => {
    render(<PhotoGallery images={[SAMPLE_IMAGES[0]]} slipperName="Akoka Slide" />);

    expect(screen.queryByTestId("photo-gallery-dot")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("photo-gallery-thumbnail")
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("photo-gallery-slide-trigger"));
    expect(screen.getByRole("dialog", { name: /akoka slide/i })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /next photo/i })
    ).not.toBeInTheDocument();
  });
});

describe("ShareButton", () => {
  const originalShare = navigator.share;
  const originalClipboard = navigator.clipboard;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    Object.defineProperty(navigator, "share", {
      configurable: true,
      writable: true,
      value: originalShare,
    });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: originalClipboard,
    });
  });

  it("uses navigator.share when available", async () => {
    const shareMock = vi.fn().mockResolvedValue(undefined);
    const writeTextMock = vi.fn().mockResolvedValue(undefined);

    Object.defineProperty(navigator, "share", {
      configurable: true,
      writable: true,
      value: shareMock,
    });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: { writeText: writeTextMock },
    });

    const { container } = render(
      <ShareButton
        title="Akoka Slide — Tumssoles"
        text="Check out Akoka Slide on Tumssoles"
        url="https://tumssoles.example/slipper/akoka-slide"
      />
    );

    const button = screen.getByRole("button", { name: /share/i });
    await act(async () => {
      fireEvent.click(button);
    });

    expect(shareMock).toHaveBeenCalledWith({
      title: "Akoka Slide — Tumssoles",
      text: "Check out Akoka Slide on Tumssoles",
      url: "https://tumssoles.example/slipper/akoka-slide",
    });
    expect(writeTextMock).not.toHaveBeenCalled();
    expect(screen.queryByText(/link copied/i)).not.toBeInTheDocument();
    expect(container.textContent).not.toMatch(/[₦$£€]|NGN|\bprice\b/i);
  });

  it("ignores AbortError when user cancels navigator.share", async () => {
    const abortError = new DOMException("Share canceled", "AbortError");
    const shareMock = vi.fn().mockRejectedValue(abortError);
    const writeTextMock = vi.fn().mockResolvedValue(undefined);

    Object.defineProperty(navigator, "share", {
      configurable: true,
      writable: true,
      value: shareMock,
    });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: { writeText: writeTextMock },
    });

    render(
      <ShareButton
        title="Akoka Slide"
        text="Check out Akoka Slide"
        url="https://tumssoles.example/slipper/akoka-slide"
      />
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /share/i }));
    });

    expect(shareMock).toHaveBeenCalledTimes(1);
    expect(writeTextMock).not.toHaveBeenCalled();
    expect(screen.queryByText(/link copied/i)).not.toBeInTheDocument();
  });

  it("falls back to navigator.clipboard.writeText and shows 'Link copied' when navigator.share is unavailable", async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);

    Object.defineProperty(navigator, "share", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: { writeText: writeTextMock },
    });

    render(
      <ShareButton
        title="Akoka Slide"
        text="Check out Akoka Slide"
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /share/i }));

    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith(window.location.href);
      expect(screen.getByText(/link copied/i)).toBeInTheDocument();
    });
  });
});
