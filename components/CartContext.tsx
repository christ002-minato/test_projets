"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { OrderType } from "../types/order";

type ThemeProduct = {
  name: string;
  description: string;
  price: string;
  image: string;
};

export type CartItem = {
  id: string;
  name: string;
  description: string;
  price: string;
  unitPrice: number;
  image: string;
  quantity: number;
  type: OrderType;
  isGratin: boolean;
};

type CartContextValue = {
  items: CartItem[];
  cartCount: number;
  subtotal: number;
  addToCart: (product: ThemeProduct) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
};

const storageKey = "ntraiteur-cart";
const CartContext = createContext<CartContextValue | null>(null);

function getUnitPrice(price: string) {
  const digits = price.replace(/[^0-9]/g, "");
  return Number(digits) || 0;
}

function getIsGratin(productName: string) {
  return /gratin/i.test(productName);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(storageKey);
      if (stored) {
        setItems(JSON.parse(stored) as CartItem[]);
      }
    } catch {
      // ignore malformed storage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    window.localStorage.setItem(storageKey, JSON.stringify(items));
  }, [items, isHydrated]);

  const addToCart = useCallback((product: ThemeProduct) => {
    setItems((current) => {
      const existingIndex = current.findIndex((item) => item.id === product.name);
      if (existingIndex >= 0) {
        const next = [...current];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + 1,
        };
        return next;
      }

      return [
        ...current,
        {
          id: product.name,
          name: product.name,
          description: product.description,
          price: product.price,
          unitPrice: getUnitPrice(product.price),
          image: product.image,
          quantity: 1,
          type: getIsGratin(product.name) ? "commande" : "reservation",
          isGratin: getIsGratin(product.name),
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    setItems((current) =>
      current
        .map((item) => (item.id === id ? { ...item, quantity: Math.max(1, quantity) } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const cartCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0), [items]);

  return (
    <CartContext.Provider value={{ items, cartCount, subtotal, addToCart, updateQuantity, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
