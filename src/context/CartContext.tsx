"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CustomCakeSelection, ProductTopping } from "@/lib/constants";

export interface CartCatalogItem {
  cartItemId: string;
  itemType: "CATALOG";
  productId: string;
  name: string;
  imageUrl: string;
  quantity: number;
  unitPrice: number;
  isQuoteOnly: boolean;
  variantId?: string | null;
  variantLabel?: string | null;
  toppings: ProductTopping[];
  notes?: string;
}

export interface CartCustomCakeItem {
  cartItemId: string;
  itemType: "CUSTOM_CAKE";
  name: string;
  imageUrl: string;
  quantity: number;
  unitPrice: number;
  isQuoteOnly: false;
  cakeConfig: CustomCakeSelection;
}

export type CartItem = CartCatalogItem | CartCustomCakeItem;

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addCatalogItem: (item: Omit<CartCatalogItem, "cartItemId">) => void;
  addCustomCakeItem: (item: Omit<CartCustomCakeItem, "cartItemId">) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
  totalCount: number;
  subtotalEstimated: number;
  hasCustomCake: boolean;
  hasQuoteItems: boolean;
}

const STORAGE_KEY = "debbies_bakery_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items, hydrated]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addCatalogItem = useCallback(
    (incoming: Omit<CartCatalogItem, "cartItemId">) => {
      setItems((prev) => {
        const toppingSignature = incoming.toppings
          .map((t) => t.id)
          .sort()
          .join(",");
        const existingIndex = prev.findIndex(
          (item) =>
            item.itemType === "CATALOG" &&
            item.productId === incoming.productId &&
            (item.variantId ?? "") === (incoming.variantId ?? "") &&
            item.toppings
              .map((t) => t.id)
              .sort()
              .join(",") === toppingSignature &&
            (item.notes ?? "").trim() === (incoming.notes ?? "").trim()
        );

        if (existingIndex >= 0) {
          const updated = [...prev];
          const target = updated[existingIndex] as CartCatalogItem;
          updated[existingIndex] = {
            ...target,
            quantity: target.quantity + incoming.quantity,
          };
          return updated;
        }

        return [...prev, { ...incoming, cartItemId: makeId() }];
      });
      setIsDrawerOpen(true);
    },
    []
  );

  const addCustomCakeItem = useCallback(
    (incoming: Omit<CartCustomCakeItem, "cartItemId">) => {
      setItems((prev) => [...prev, { ...incoming, cartItemId: makeId() }]);
      setIsDrawerOpen(true);
    },
    []
  );

  const updateQuantity = useCallback((cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity } : item
      )
    );
  }, []);

  const removeItem = useCallback((cartItemId: string) => {
    setItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);
    const subtotalEstimated = items.reduce(
      (acc, item) => acc + item.unitPrice * item.quantity,
      0
    );
    const hasCustomCake = items.some((i) => i.itemType === "CUSTOM_CAKE");
    const hasQuoteItems = items.some((i) => i.isQuoteOnly);

    return {
      items,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addCatalogItem,
      addCustomCakeItem,
      updateQuantity,
      removeItem,
      clearCart,
      totalCount,
      subtotalEstimated: Math.round((subtotalEstimated + Number.EPSILON) * 100) / 100,
      hasCustomCake,
      hasQuoteItems,
    };
  }, [
    items,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    addCatalogItem,
    addCustomCakeItem,
    updateQuantity,
    removeItem,
    clearCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
