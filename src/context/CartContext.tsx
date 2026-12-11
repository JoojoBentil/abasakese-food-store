"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem } from "@/types/store";

const CART_STORAGE_KEY = "abasakese_food_store_cart_v1";

interface ToastMessage {
  id: number;
  text: string;
  type: "success" | "error" | "info";
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  hydrated: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
  showToast: (text: string, type?: "success" | "error" | "info") => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch (error) {
      console.error("Failed to read cart from localStorage:", error);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Failed to save cart to localStorage:", error);
    }
  }, [items, hydrated]);

  const showToast = useCallback(
    (text: string, type: "success" | "error" | "info" = "success") => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-2), { id, text, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const addItem = useCallback(
    (incoming: Omit<CartItem, "quantity">, quantity = 1) => {
      if (incoming.stock <= 0) {
        showToast("Sorry, this item is currently out of stock.", "error");
        return;
      }

      setItems((prev) => {
        const existing = prev.find((i) => i.productId === incoming.productId);
        if (existing) {
          const nextQty = Math.min(incoming.stock, existing.quantity + quantity);
          if (nextQty === existing.quantity) {
            showToast(`Maximum available stock (${incoming.stock}) already in cart.`, "info");
            return prev;
          }
          showToast(`Updated ${incoming.name} quantity in cart.`);
          return prev.map((i) =>
            i.productId === incoming.productId
              ? { ...i, quantity: nextQty, price: incoming.price, stock: incoming.stock }
              : i
          );
        }
        const safeQty = Math.min(incoming.stock, Math.max(1, quantity));
        showToast(`Added ${incoming.name} to your cart.`);
        return [...prev, { ...incoming, quantity: safeQty }];
      });
    },
    [showToast]
  );

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => i.productId !== productId);
      }
      return prev.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.min(i.stock, Math.max(1, quantity)) }
          : i
      );
    });
  }, []);

  const removeItem = useCallback(
    (productId: number) => {
      setItems((prev) => {
        const target = prev.find((i) => i.productId === productId);
        if (target) {
          showToast(`Removed ${target.name} from cart.`, "info");
        }
        return prev.filter((i) => i.productId !== productId);
      });
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      Number(
        items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
      ),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      hydrated,
      isDrawerOpen,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      showToast,
    }),
    [
      items,
      itemCount,
      subtotal,
      hydrated,
      isDrawerOpen,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      showToast,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-20 right-4 z-50 flex flex-col gap-2 sm:bottom-6 sm:right-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-fade-up flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium shadow-lg ring-1 ${
              toast.type === "error"
                ? "bg-[#f44336] text-white ring-[#f44336]"
                : toast.type === "info"
                ? "bg-[#212529] text-white ring-[#212529]"
                : "bg-[#4caf50] text-white ring-[#4caf50]"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                toast.type === "error"
                  ? "bg-red-200"
                  : toast.type === "info"
                  ? "bg-orange-400"
                  : "bg-emerald-400"
              }`}
            />
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
