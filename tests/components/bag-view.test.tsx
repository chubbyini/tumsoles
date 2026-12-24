import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BagProvider } from "@/components/bag/bag-provider";
import { BagView } from "@/components/bag/bag-view";
import { serializeBag } from "@/domain/bag";
import type { CoupleSetBagItem, SingleBagItem, StoreSettings } from "@/domain/types";
import { buildWhatsAppUrl, formatWhatsAppMessage } from "@/domain/whatsapp";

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

const BAG_STORAGE_KEY = "tumssoles.bag.v1";

const STORE_SETTINGS: StoreSettings = {
  brandName: "Tumssoles",
  whatsappNumber: "+234 800 000 0000",
  campusTrustLine: "Handcrafted in Lagos • UNILAG Campus & Hostel Delivery",
  whatsappGreeting: "Hello Tumssoles!",
};

const SINGLE_ITEM: SingleBagItem = {
  kind: "single",
  id: "single-1",
  slipperId: "slip-lagos-palm",
  slipperName: "Lagos Palm",
  slipperSlug: "lagos-palm",
  section: "male",
  colourId: "col-saddle",
  colourName: "Saddle Brown",
  colourHex: "#8C5A3C",
  size: "43",
  quantity: 2,
  imageUrl: "/demo/lagos-palm-1.svg",
};

const COUPLE_SET_ITEM: CoupleSetBagItem = {
  kind: "couple-set",
  id: "couple-1",
  quantity: 1,
  partner1: {
    slipperId: "slip-ikoyi-mule",
    slipperName: "Ikoyi Mule",
    slipperSlug: "ikoyi-mule",
    section: "male",
    colourId: "col-espresso",
    colourName: "Espresso",
    colourHex: "#3B2820",
    size: "44",
    imageUrl: "/demo/ikoyi-mule-1.svg",
  },
  partner2: {
    slipperId: "slip-yaba-cross",
    slipperName: "Yaba Cross",
    slipperSlug: "yaba-cross",
    section: "female",
    colourId: "col-espresso",
    colourName: "Espresso",
    colourHex: "#3B2820",
    size: "39",
    imageUrl: "/demo/yaba-cross-1.svg",
  },
};

function seedBag(items: Array<SingleBagItem | CoupleSetBagItem>) {
  window.localStorage.setItem(BAG_STORAGE_KEY, serializeBag({ items }));
}

function renderBagView() {
  return render(
    <BagProvider>
      <BagView settings={STORE_SETTINGS} />
    </BagProvider>
  );
}

describe("BagView", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("renders empty Bag state with Explore Slippers CTA when Bag is empty", async () => {
    renderBagView();

    await waitFor(() => {
      expect(screen.getByText(/your bag is empty/i)).toBeInTheDocument();
    });

    const exploreLink = screen.getByRole("link", { name: /explore slippers/i });
    expect(exploreLink).toHaveAttribute("href", "/");
    expect(screen.queryByRole("button", { name: /order on whatsapp/i })).not.toBeInTheDocument();
  });

  it("renders Single Item and Couple Set details, supports qty +/- and remove, with zero prices", async () => {
    seedBag([SINGLE_ITEM, COUPLE_SET_ITEM]);
    renderBagView();

    await waitFor(() => {
      expect(screen.getByText("Lagos Palm")).toBeInTheDocument();
    });

    // Single Item details
    const singleCard = screen.getByTestId("bag-item-single-1");
    expect(within(singleCard).getByAltText("Lagos Palm")).toHaveAttribute(
      "src",
      "/demo/lagos-palm-1.svg"
    );
    expect(within(singleCard).getByText(/male/i)).toBeInTheDocument();
    expect(within(singleCard).getByText("Saddle Brown")).toBeInTheDocument();
    expect(within(singleCard).getByText(/43/)).toBeInTheDocument();
    expect(within(singleCard).getByTestId("qty-value-single-1")).toHaveTextContent("2");

    // Couple Set details
    const coupleCard = screen.getByTestId("bag-item-couple-1");
    expect(within(coupleCard).getByText(/couple set/i)).toBeInTheDocument();
    expect(within(coupleCard).getByText("Ikoyi Mule")).toBeInTheDocument();
    expect(within(coupleCard).getByText("Yaba Cross")).toBeInTheDocument();
    expect(within(coupleCard).getByAltText("Ikoyi Mule")).toHaveAttribute(
      "src",
      "/demo/ikoyi-mule-1.svg"
    );
    expect(within(coupleCard).getByAltText("Yaba Cross")).toHaveAttribute(
      "src",
      "/demo/yaba-cross-1.svg"
    );
    expect(within(coupleCard).getByText(/44/)).toBeInTheDocument();
    expect(within(coupleCard).getByText(/39/)).toBeInTheDocument();
    expect(within(coupleCard).getByTestId("qty-value-couple-1")).toHaveTextContent("1");

    // Zero prices or currency symbols anywhere
    const textContent = document.body.textContent ?? "";
    expect(textContent).not.toMatch(/[₦$€£]/);
    expect(textContent).not.toMatch(/\b(NGN|USD|Price|Total)\b/i);

    // Increment single item quantity
    fireEvent.click(within(singleCard).getByRole("button", { name: /increase quantity/i }));
    expect(within(singleCard).getByTestId("qty-value-single-1")).toHaveTextContent("3");

    // Decrement single item quantity
    fireEvent.click(within(singleCard).getByRole("button", { name: /decrease quantity/i }));
    expect(within(singleCard).getByTestId("qty-value-single-1")).toHaveTextContent("2");

    // Remove couple set
    fireEvent.click(within(coupleCard).getByRole("button", { name: /remove/i }));
    expect(screen.queryByTestId("bag-item-couple-1")).not.toBeInTheDocument();
  });

  it("shows inline validation error when Name is empty or whitespace and does not open WhatsApp", async () => {
    seedBag([SINGLE_ITEM]);
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    renderBagView();

    await waitFor(() => {
      expect(screen.getByText("Lagos Palm")).toBeInTheDocument();
    });

    const nameInput = screen.getByLabelText(/your name/i);
    fireEvent.change(nameInput, { target: { value: "   " } });

    const submitButton = screen.getByRole("button", { name: /order on whatsapp/i });
    fireEvent.click(submitButton);

    expect(
      screen.getByText(/please enter your name/i)
    ).toBeInTheDocument();
    expect(openSpy).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("logs inquiry non-blockingly and opens formatted wa.me URL even if fetch rejects", async () => {
    seedBag([SINGLE_ITEM, COUPLE_SET_ITEM]);

    const openSpy = vi.spyOn(window, "open").mockImplementation(() => ({} as Window));
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("Network offline"));

    renderBagView();

    await waitFor(() => {
      expect(screen.getByText("Lagos Palm")).toBeInTheDocument();
    });

    const nameInput = screen.getByLabelText(/your name/i);
    fireEvent.change(nameInput, { target: { value: "  Adebayo  " } });

    fireEvent.click(screen.getByRole("button", { name: /order on whatsapp/i }));

    const expectedMessage = formatWhatsAppMessage(
      "Adebayo",
      [SINGLE_ITEM, COUPLE_SET_ITEM],
      STORE_SETTINGS
    );
    const expectedUrl = buildWhatsAppUrl(
      STORE_SETTINGS.whatsappNumber,
      expectedMessage
    );

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [fetchUrl, fetchInit] = fetchSpy.mock.calls[0] ?? [];
    expect(fetchUrl).toBe("/api/inquiries");
    expect(fetchInit).toMatchObject({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
    });
    expect(JSON.parse(String(fetchInit?.body))).toEqual({
      customerName: "Adebayo",
      items: [SINGLE_ITEM, COUPLE_SET_ITEM],
      messageText: expectedMessage,
    });

    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(openSpy).toHaveBeenCalledWith(
      expectedUrl,
      "_blank",
      "noopener,noreferrer"
    );

    // Fallback anchor link is rendered in case popup is blocked
    const fallbackLink = screen.getByRole("link", { name: /open whatsapp chat/i });
    expect(fallbackLink).toHaveAttribute("href", expectedUrl);
  });

  it("falls back to window.location.assign when window.open is blocked", async () => {
    seedBag([SINGLE_ITEM]);

    const openSpy = vi.spyOn(window, "open").mockReturnValue(null);
    const assignMock = vi.fn();
    Object.defineProperty(window, "location", {
      writable: true,
      value: { ...window.location, assign: assignMock },
    });
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 201 })
    );

    renderBagView();

    await waitFor(() => {
      expect(screen.getByText("Lagos Palm")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/your name/i), {
      target: { value: "Tunde" },
    });
    fireEvent.click(screen.getByRole("button", { name: /order on whatsapp/i }));

    const expectedMessage = formatWhatsAppMessage(
      "Tunde",
      [SINGLE_ITEM],
      STORE_SETTINGS
    );
    const expectedUrl = buildWhatsAppUrl(
      STORE_SETTINGS.whatsappNumber,
      expectedMessage
    );

    expect(openSpy).toHaveBeenCalledWith(
      expectedUrl,
      "_blank",
      "noopener,noreferrer"
    );
    expect(assignMock).toHaveBeenCalledWith(expectedUrl);
  });
});
