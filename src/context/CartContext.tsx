"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export interface CartItem {
  id: string;
  title: string;
  pricePerUnit: number;
  unit: string;
  quantity: number;
  photo: string;
  farmerId: string;
  farmerName: string;
  originLocation: string;
  maxStock: number;
}

export interface FarmerCartGroup {
  farmerId: string;
  farmerName: string;
  originLocation: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  deliveryTotal: number;
  grandTotal: number;
  farmerGroups: FarmerCartGroup[];
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "bettereat247_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load cart from storage", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, isLoaded]);

  const addItem = (product: Omit<CartItem, "quantity">, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        const newQty = Math.min(existing.quantity + qty, product.maxStock);
        return prev.map((item) => (item.id === product.id ? { ...item, quantity: newQty } : item));
      }
      return [...prev, { ...product, quantity: Math.min(qty, product.maxStock) }];
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta;
            if (nextQty <= 0) return null;
            return { ...item, quantity: Math.min(nextQty, item.maxStock) };
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  // Group items by farmer for transparent multi-farmer logistics
  const farmerGroupsMap = items.reduce<Record<string, FarmerCartGroup>>((acc, item) => {
    if (!acc[item.farmerId]) {
      acc[item.farmerId] = {
        farmerId: item.farmerId,
        farmerName: item.farmerName,
        originLocation: item.originLocation,
        items: [],
        subtotal: 0,
        deliveryFee: 1500, // Standard regional farm-to-hub delivery fee per farmer
      };
    }
    acc[item.farmerId].items.push(item);
    acc[item.farmerId].subtotal += item.pricePerUnit * item.quantity;
    return acc;
  }, {});

  const farmerGroups = Object.values(farmerGroupsMap);

  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.pricePerUnit * item.quantity, 0);
  // Base delivery fee is ₦1,500 for first farmer + ₦1,000 for each additional farm
  const deliveryTotal = farmerGroups.length > 0 ? 1500 + Math.max(0, (farmerGroups.length - 1) * 1000) : 0;
  const grandTotal = subtotal + deliveryTotal;

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        itemCount,
        subtotal,
        deliveryTotal,
        grandTotal,
        farmerGroups,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
