"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import {
  bagReducer,
  countBagUnits,
  deserializeBag,
  serializeBag,
  type BagState,
} from "@/domain/bag";
import type { BagItem } from "@/domain/types";

const BAG_STORAGE_KEY = "tumssoles.bag.v1";

const INITIAL_BAG_STATE: BagState = {
  items: [],
};

export interface BagContextValue {
  items: BagItem[];
  unitCount: number;
  isHydrated: boolean;
  addItem: (item: BagItem) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearBag: () => void;
}

const BagContext = createContext<BagContextValue | null>(null);

/**
 * Provides the shopper's persistent Bag state across the Tumssoles storefront.
 * Hydrates from localStorage in useEffect to avoid SSR hydration mismatches.
 */
export function BagProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(bagReducer, INITIAL_BAG_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
      const restored = deserializeBag(raw);
      dispatch({ type: "HYDRATE", state: restored });
    } catch {
      // Ignore storage access errors in restricted browser contexts.
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, serializeBag(state));
    } catch {
      // Ignore storage quota or access errors.
    }
  }, [state, isHydrated]);

  const addItem = useCallback((item: BagItem) => {
    dispatch({ type: "ADD_ITEM", item });
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    dispatch({ type: "UPDATE_QTY", id, quantity });
  }, []);

  const removeItem = useCallback((id: string) => {
    dispatch({ type: "REMOVE_ITEM", id });
  }, []);

  const clearBag = useCallback(() => {
    dispatch({ type: "CLEAR_BAG" });
  }, []);

  const unitCount = useMemo(() => countBagUnits(state), [state]);

  const value = useMemo<BagContextValue>(
    () => ({
      items: state.items,
      unitCount,
      isHydrated,
      addItem,
      updateQuantity,
      removeItem,
      clearBag,
    }),
    [state.items, unitCount, isHydrated, addItem, updateQuantity, removeItem, clearBag]
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

/**
 * Accesses the Tumssoles Bag context. Must be used inside a BagProvider.
 */
export function useBag(): BagContextValue {
  const context = useContext(BagContext);
  if (!context) {
    throw new Error("useBag must be used within a BagProvider");
  }
  return context;
}
