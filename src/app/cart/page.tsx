"use client";

import React from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatNaira } from "@/lib/utils";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Tractor,
  ShieldCheck,
  Truck,
  MapPin,
} from "lucide-react";

export default function CartPage() {
  const {
    items,
    farmerGroups,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    deliveryTotal,
    grandTotal,
  } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-emerald-50 text-emerald-700 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-stone-900 font-serif">
          Your Fresh Basket is Empty
        </h2>
        <p className="text-sm text-stone-500 mt-2 max-w-md mx-auto">
          Explore today's harvest from local farmers in Ogun, Oyo, and Lagos. Guaranteed harvested within 24-48 hours.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-3.5 rounded-2xl text-sm mt-6 shadow-md transition-all"
        >
          Explore Fresh Farm Produce
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-serif">
            Your Farm Harvest Cart
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Items are organized by farm source for harvest freshness and direct dispatch coordination.
          </p>
        </div>

        <button
          onClick={clearCart}
          className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Farm-by-Farm Grouped Items */}
        <div className="lg:col-span-8 space-y-6">
          {farmerGroups.map((group) => (
            <div
              key={group.farmerId}
              className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-xs"
            >
              {/* Farm Header */}
              <div className="bg-stone-50/80 px-6 py-3.5 border-b border-stone-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tractor className="w-4 h-4 text-emerald-700" />
                  <span className="text-sm font-bold text-stone-900">
                    {group.farmerName}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-stone-500">
                  <MapPin className="w-3.5 h-3.5 text-stone-400" />
                  <span>{group.originLocation}</span>
                </div>
              </div>

              {/* Items List */}
              <div className="divide-y divide-stone-100 p-4 sm:p-6 space-y-4">
                {group.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 first:pt-0"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={item.photo}
                        alt={item.title}
                        className="w-16 h-16 rounded-2xl object-cover border border-stone-200 shrink-0"
                      />
                      <div>
                        <Link href={`/listings/${item.id}`}>
                          <h4 className="text-sm font-bold text-stone-900 hover:text-emerald-700 transition-colors">
                            {item.title}
                          </h4>
                        </Link>
                        <p className="text-xs text-stone-500 mt-0.5">
                          {formatNaira(item.pricePerUnit)} / {item.unit.toLowerCase()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6">
                      {/* Quantity control */}
                      <div className="flex items-center border border-stone-200 rounded-xl bg-stone-50 p-1">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-stone-600 hover:bg-white transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-stone-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-stone-600 hover:bg-white transition-colors disabled:opacity-30"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Total for item */}
                      <div className="text-right min-w-[90px]">
                        <span className="text-sm font-black text-emerald-950">
                          {formatNaira(item.pricePerUnit * item.quantity)}
                        </span>
                      </div>

                      {/* Delete */}
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-stone-400 hover:text-rose-600 p-1 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Subtotal Footer */}
              <div className="bg-stone-50/50 px-6 py-3 border-t border-stone-100 flex items-center justify-between text-xs">
                <span className="text-stone-500">
                  {group.items.length} item(s) from this farm
                </span>
                <span className="font-semibold text-stone-800">
                  Farm Subtotal: <strong className="text-emerald-900 font-black">{formatNaira(group.subtotal)}</strong>
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Checkout Summary */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-stone-200 p-6 shadow-md space-y-6 sticky top-24">
          <h3 className="font-bold text-stone-900 text-lg font-serif">Order Summary</h3>

          <div className="space-y-3 text-xs sm:text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Produce Subtotal</span>
              <span className="font-semibold text-stone-900">{formatNaira(subtotal)}</span>
            </div>

            <div className="flex justify-between text-stone-600">
              <span className="flex items-center gap-1">
                <Truck className="w-4 h-4 text-emerald-600" />
                Regional Farm Logistics
              </span>
              <span className="font-semibold text-stone-900">{formatNaira(deliveryTotal)}</span>
            </div>

            <div className="flex justify-between text-stone-600">
              <span>Platform Escrow Fee</span>
              <span className="font-semibold text-emerald-700">₦0.00 (Free in V1)</span>
            </div>

            <div className="pt-3 border-t border-stone-200 flex justify-between items-baseline">
              <span className="text-base font-bold text-stone-900">Total Amount</span>
              <span className="text-2xl font-black text-emerald-950 font-serif">
                {formatNaira(grandTotal)}
              </span>
            </div>
          </div>

          <Link
            href="/checkout"
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 text-sm shadow-md transition-all hover:scale-101"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 space-y-2 text-xs text-emerald-900">
            <div className="flex items-center gap-1.5 font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              BetterEat Escrow Guarantee
            </div>
            <p className="text-[11px] text-emerald-800 leading-relaxed">
              Your funds are safely held until the produce arrives and you verify the freshness. Zero risk to buyers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
