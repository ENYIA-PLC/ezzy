"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { formatNaira } from "@/lib/utils";
import {
  CreditCard,
  Smartphone,
  Building2,
  ShieldCheck,
  Lock,
  Truck,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Zap,
} from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart, subtotal, deliveryTotal, grandTotal, farmerGroups } = useCart();
  const { user } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [deliveryAddress, setDeliveryAddress] = useState("12 Admiralty Way, Lekki Phase 1, Lagos");
  const [deliveryWindow, setDeliveryWindow] = useState("Today, 1:00 PM - 4:00 PM (Fresh Picked)");
  const [deliveryNotes, setDeliveryNotes] = useState("Call upon arrival at the gate.");
  const [paymentMethod, setPaymentMethod] = useState<"CARD" | "OPAY" | "MOBILE_MONEY" | "BANK_TRANSFER">("OPAY");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center">
        <h2 className="text-2xl font-bold text-stone-900 font-serif">Your cart is empty</h2>
        <p className="text-sm text-stone-500 mt-2">Please add produce to your cart before proceeding to checkout.</p>
        <button
          onClick={() => router.push("/produce")}
          className="mt-6 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-2xl text-xs font-bold transition-colors"
        >
          Browse Fresh Produce
        </button>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          customerName: fullName || "Valued Buyer",
          customerEmail: email || "customer@bettereat247.store",
          deliveryPhone: phone || "+2348012345678",
          deliveryAddress,
          deliveryNotes,
          deliveryWindow,
          paymentMethod,
          deliveryMethod: "LOGISTICS_API",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Order placement failed");
      }

      // Clear cart
      clearCart();

      // Redirect immediately to live tracking page!
      router.push(`/orders/${data.orderNumber}/track`);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Failed to place order";
      setError(errorMsg);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="bg-red-50 text-red-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-red-200">
          Fast & Safe Checkout
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-serif mt-2">
          Finalize Fresh Produce Order
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-1">
          Dispatched via Kwik / Fez Logistics Network • Protected by BetterEat Escrow
        </p>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Delivery & Payment Details */}
        <div className="lg:col-span-8 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-2xl flex items-center gap-2 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. Contact Info */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2 uppercase tracking-wide">
              <span className="w-6 h-6 rounded-full bg-red-600 text-white text-xs flex items-center justify-center font-bold">1</span>
              Recipient Contact
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Adaeze Nwosu"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Phone Number (for Courier Delivery)</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +234 809 444 1122"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-stone-700 mb-1">Email Address (for Receipt & Tracking)</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. adaeze@gmail.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* 2. Delivery Address */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2 uppercase tracking-wide">
              <span className="w-6 h-6 rounded-full bg-orange-500 text-white text-xs flex items-center justify-center font-bold">2</span>
              Delivery Location & Schedule
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Street Address / Estate Details</label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-red-600" />
                  <textarea
                    rows={2}
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Physical street address in Lagos, Ogun, or Oyo"
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Preferred Time Window</label>
                  <div className="relative">
                    <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500" />
                    <select
                      value={deliveryWindow}
                      onChange={(e) => setDeliveryWindow(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-xs font-medium focus:ring-2 focus:ring-red-500 focus:outline-hidden bg-white"
                    >
                      <option value="Today, 1:00 PM - 4:00 PM (Fresh Picked)">Today, 1:00 PM - 4:00 PM (Fresh Picked)</option>
                      <option value="Today, 4:00 PM - 7:00 PM (Evening Batch)">Today, 4:00 PM - 7:00 PM (Evening Batch)</option>
                      <option value="Tomorrow Morning, 8:00 AM - 11:00 AM">Tomorrow Morning, 8:00 AM - 11:00 AM (Dawn Cut)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Gate / Courier Instructions</label>
                  <input
                    type="text"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="e.g. Call at the main security gate"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3. Payment Methods: OPay, Card, Mobile Money, Bank Transfer */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2 uppercase tracking-wide">
              <span className="w-6 h-6 rounded-full bg-green-600 text-white text-xs flex items-center justify-center font-bold">3</span>
              Select Payment Method
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* OPay Button (Requirement #3) */}
              <div
                onClick={() => setPaymentMethod("OPAY")}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                  paymentMethod === "OPAY"
                    ? "border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-500/20 shadow-xs"
                    : "border-stone-200 hover:border-stone-300 bg-white"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-lg bg-[#00B875] text-white flex items-center justify-center font-black text-xs shadow-xs">
                    OP
                  </div>
                  {paymentMethod === "OPAY" && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <p className="text-xs font-bold text-stone-900">OPay Checkout</p>
                    <span className="bg-emerald-100 text-emerald-800 text-[9px] font-black px-1 rounded-sm">FAST</span>
                  </div>
                  <p className="text-[10px] text-stone-500 mt-0.5">Wallet, Bank & QR</p>
                </div>
              </div>

              {/* Card Payment */}
              <div
                onClick={() => setPaymentMethod("CARD")}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                  paymentMethod === "CARD"
                    ? "border-red-600 bg-red-50/60 ring-2 ring-red-500/20 shadow-xs"
                    : "border-stone-200 hover:border-stone-300 bg-white"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <CreditCard className="w-5 h-5 text-red-600" />
                  {paymentMethod === "CARD" && <CheckCircle2 className="w-4 h-4 text-red-600" />}
                </div>
                <div>
                  <p className="text-xs font-bold text-stone-900">Card Payment</p>
                  <p className="text-[10px] text-stone-500 mt-0.5">Mastercard, Visa, Verve</p>
                </div>
              </div>

              {/* Mobile Money */}
              <div
                onClick={() => setPaymentMethod("MOBILE_MONEY")}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                  paymentMethod === "MOBILE_MONEY"
                    ? "border-orange-500 bg-orange-50/60 ring-2 ring-orange-500/20 shadow-xs"
                    : "border-stone-200 hover:border-stone-300 bg-white"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Smartphone className="w-5 h-5 text-orange-600" />
                  {paymentMethod === "MOBILE_MONEY" && <CheckCircle2 className="w-4 h-4 text-orange-600" />}
                </div>
                <div>
                  <p className="text-xs font-bold text-stone-900">Mobile Money</p>
                  <p className="text-[10px] text-stone-500 mt-0.5">MTN MoMo, Airtel, M-Pesa</p>
                </div>
              </div>

              {/* Bank Transfer */}
              <div
                onClick={() => setPaymentMethod("BANK_TRANSFER")}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                  paymentMethod === "BANK_TRANSFER"
                    ? "border-stone-800 bg-stone-50 ring-2 ring-stone-800/20 shadow-xs"
                    : "border-stone-200 hover:border-stone-300 bg-white"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Building2 className="w-5 h-5 text-stone-700" />
                  {paymentMethod === "BANK_TRANSFER" && <CheckCircle2 className="w-4 h-4 text-stone-800" />}
                </div>
                <div>
                  <p className="text-xs font-bold text-stone-900">Bank Transfer</p>
                  <p className="text-[10px] text-stone-500 mt-0.5">Virtual Account / USSD</p>
                </div>
              </div>
            </div>

            <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl text-[11px] text-stone-600 flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                Payment is securely held under BetterEat Escrow. Farmers only receive payment after produce is delivered and accepted in fresh condition.
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-stone-200 p-6 shadow-md space-y-6 sticky top-24">
          <h3 className="font-bold text-stone-900 text-base font-serif">Order Breakdown</h3>

          {/* Farm Batches */}
          <div className="space-y-3 divide-y divide-stone-100 max-h-64 overflow-y-auto pr-1">
            {farmerGroups.map((group) => (
              <div key={group.farmerId} className="pt-2 first:pt-0">
                <p className="text-xs font-bold text-red-700 flex items-center justify-between">
                  <span>{group.farmerName}</span>
                  <span className="text-[10px] text-stone-400 font-normal">{group.originLocation}</span>
                </p>
                <div className="mt-1 space-y-1">
                  {group.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-xs text-stone-600">
                      <span className="truncate pr-2">{item.quantity}x {item.title}</span>
                      <span className="font-semibold text-stone-900 shrink-0">
                        {formatNaira(item.pricePerUnit * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-stone-200 space-y-2.5 text-xs">
            <div className="flex justify-between text-stone-600">
              <span>Produce Subtotal</span>
              <span className="font-semibold text-stone-900">{formatNaira(subtotal)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span className="flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-orange-500" />
                Logistics Dispatch (Kwik API)
              </span>
              <span className="font-semibold text-stone-900">{formatNaira(deliveryTotal)}</span>
            </div>
            <div className="pt-3 border-t border-stone-200 flex justify-between items-baseline">
              <span className="text-sm font-bold text-stone-900">Total Payable</span>
              <span className="text-2xl font-black text-red-600 font-serif">
                {formatNaira(grandTotal)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 text-xs shadow-lg shadow-red-600/30 transition-all hover:scale-101 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authorizing {paymentMethod} Payment...</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>Pay {formatNaira(grandTotal)} with {paymentMethod === "OPAY" ? "OPay" : paymentMethod}</span>
              </>
            )}
          </button>

          <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <p className="text-[11px] text-emerald-900 leading-relaxed">
              BetterEat guarantees 100% money back if fresh produce is damaged or fails freshness checks upon courier handoff.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
