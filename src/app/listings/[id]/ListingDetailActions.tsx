"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { ShoppingBag, Check, Plus, Minus, ArrowRight } from "lucide-react";

interface ListingDetailActionsProps {
  listing: {
    id: string;
    title: string;
    pricePerUnit: number;
    unit: string;
    photo: string;
    farmerId: string;
    farmerName: string;
    originLocation: string;
    maxStock: number;
    minOrderQty: number;
  };
}

export function ListingDetailActions({ listing }: ListingDetailActionsProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const [qty, setQty] = useState(listing.minOrderQty || 1);
  const [added, setAdded] = useState(false);

  const isOutOfStock = listing.maxStock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem(listing, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addItem(listing, qty);
    router.push("/cart");
  };

  return (
    <div className="space-y-4 pt-2">
      {/* Quantity Selector */}
      <div className="flex items-center gap-4">
        <span className="text-xs font-bold text-stone-700">Quantity ({listing.unit.toLowerCase()}):</span>
        <div className="flex items-center border border-stone-200 rounded-xl bg-white p-1">
          <button
            onClick={() => setQty((prev) => Math.max(listing.minOrderQty || 1, prev - 1))}
            disabled={qty <= (listing.minOrderQty || 1) || isOutOfStock}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-600 hover:bg-stone-100 disabled:opacity-30"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="w-12 text-center text-sm font-bold text-stone-900">{qty}</span>
          <button
            onClick={() => setQty((prev) => Math.min(listing.maxStock, prev + 1))}
            disabled={qty >= listing.maxStock || isOutOfStock}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-600 hover:bg-stone-100 disabled:opacity-30"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl text-sm font-bold transition-all ${
            added
              ? "bg-emerald-800 text-white"
              : isOutOfStock
              ? "bg-stone-200 text-stone-400 cursor-not-allowed"
              : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-700/20 active:scale-98"
          }`}
        >
          {added ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" />
              <span>Added to Cart</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              <span>{isOutOfStock ? "Out of Stock" : "Add to Cart"}</span>
            </>
          )}
        </button>

        <button
          onClick={handleBuyNow}
          disabled={isOutOfStock}
          className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl text-sm font-bold bg-stone-900 hover:bg-black text-white transition-all shadow-md active:scale-98 disabled:opacity-50"
        >
          <span>Order Now</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
