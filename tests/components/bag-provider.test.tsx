import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it } from "vitest";
import { BagProvider, useBag } from "@/components/bag/bag-provider";
import { serializeBag } from "@/domain/bag";
import type { SingleBagItem } from "@/domain/types";

const BAG_STORAGE_KEY = "tumssoles.bag.v1";

function makeSingleItem(overrides: Partial<SingleBagItem> = {}): SingleBagItem {
  return {
    kind: "single",
    id: "item-1",
    slipperId: "slipper-1",
    slipperName: "Lagos Tan Slide",
    slipperSlug: "lagos-tan-slide",
    section: "male",
    colourId: "colour-1",
    colourName: "Saddle Brown",
    colourHex: "#8C5A3C",
    size: "43",
    quantity: 1,
    ...overrides,
  };
}

function wrapper({ children }: { children: ReactNode }) {
  return <BagProvider>{children}</BagProvider>;
}

describe("BagProvider & useBag", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("throws a clear error when useBag is called outside BagProvider", () => {
    expect(() => renderHook(() => useBag())).toThrow(
      /useBag must be used within a BagProvider/i
    );
  });

  it("hydrates from localStorage in useEffect and ignores corrupt payloads", async () => {
    const storedItem = makeSingleItem({ quantity: 2 });
    window.localStorage.setItem(
      BAG_STORAGE_KEY,
      serializeBag({ items: [storedItem] })
    );

    const { result } = renderHook(() => useBag(), { wrapper });

    await waitFor(() => {
      expect(result.current.isHydrated).toBe(true);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.unitCount).toBe(2);
    expect(result.current.items[0]?.id).toBe("item-1");
  });

  it("recovers safely when localStorage contains malformed JSON", async () => {
    window.localStorage.setItem(BAG_STORAGE_KEY, "{not-valid-json");

    const { result } = renderHook(() => useBag(), { wrapper });

    await waitFor(() => {
      expect(result.current.isHydrated).toBe(true);
    });

    expect(result.current.items).toEqual([]);
    expect(result.current.unitCount).toBe(0);
  });

  it("supports addItem, updateQuantity, removeItem, and clearBag while persisting to localStorage", async () => {
    function TestConsumer() {
      const { items, unitCount, isHydrated, addItem, updateQuantity, removeItem, clearBag } =
        useBag();

      return (
        <div>
          <span data-testid="hydrated">{String(isHydrated)}</span>
          <span data-testid="count">{unitCount}</span>
          <span data-testid="items">{items.length}</span>
          <button
            type="button"
            onClick={() => addItem(makeSingleItem({ id: "a", quantity: 1 }))}
          >
            Add A
          </button>
          <button
            type="button"
            onClick={() =>
              addItem(
                makeSingleItem({
                  id: "b",
                  slipperId: "slipper-2",
                  slipperName: "Lekki Palm",
                  slipperSlug: "lekki-palm",
                  quantity: 2,
                })
              )
            }
          >
            Add B
          </button>
          <button type="button" onClick={() => updateQuantity("a", 4)}>
            Update A
          </button>
          <button type="button" onClick={() => removeItem("b")}>
            Remove B
          </button>
          <button type="button" onClick={() => clearBag()}>
            Clear
          </button>
        </div>
      );
    }

    render(
      <BagProvider>
        <TestConsumer />
      </BagProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("hydrated")).toHaveTextContent("true");
    });

    act(() => {
      screen.getByText("Add A").click();
      screen.getByText("Add B").click();
    });

    expect(screen.getByTestId("items")).toHaveTextContent("2");
    expect(screen.getByTestId("count")).toHaveTextContent("3");

    const afterAdd = JSON.parse(
      window.localStorage.getItem(BAG_STORAGE_KEY) ?? "{}"
    );
    expect(afterAdd.items).toHaveLength(2);

    act(() => {
      screen.getByText("Update A").click();
    });
    expect(screen.getByTestId("count")).toHaveTextContent("6");

    act(() => {
      screen.getByText("Remove B").click();
    });
    expect(screen.getByTestId("items")).toHaveTextContent("1");
    expect(screen.getByTestId("count")).toHaveTextContent("4");

    act(() => {
      screen.getByText("Clear").click();
    });
    expect(screen.getByTestId("items")).toHaveTextContent("0");
    expect(screen.getByTestId("count")).toHaveTextContent("0");

    const afterClear = JSON.parse(
      window.localStorage.getItem(BAG_STORAGE_KEY) ?? "{}"
    );
    expect(afterClear.items).toEqual([]);
  });
});
