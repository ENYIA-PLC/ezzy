import React from "react";
import Link from "next/link";
import prisma from "@/lib/db";
import { formatNaira } from "@/lib/utils";
import {
  Tractor,
  Sprout,
  DollarSign,
  Star,
  Plus,
  ArrowRight,
  Truck,
  CheckCircle2,
  Clock,
} from "lucide-react";

export default async function FarmerDashboardPage() {
  // Grab the first farmer (Chidubem) for demo view, or from session
  const farmer = await prisma.farmerProfile.findFirst({
    include: {
      user: true,
      listings: true,
      subOrders: {
        include: {
          order: true,
          orderItems: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!farmer) {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4 text-center">
        <p className="text-stone-500">No farmer profile found.</p>
      </div>
    );
  }

  const activeListingsCount = farmer.listings.filter((l) => l.status === "ACTIVE").length;
  const pendingOrdersCount = farmer.subOrders.filter((so) => so.status !== "FULFILLED").length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md mb-2">
            <Tractor className="w-3.5 h-3.5 text-emerald-600" />
            Farmer Seller Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-serif">
            {farmer.farmName}
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Welcome back, {farmer.user.fullName} • {farmer.city}, {farmer.state} State
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            href="/farmer/listings"
            className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Produce Listing
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold">Available Wallet Payout</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-emerald-950 font-serif">
            {formatNaira(farmer.walletBalance)}
          </p>
          <span className="text-[11px] text-emerald-700 font-medium block mt-1">
            Transferred directly to {farmer.bankName || "GTBank"}
          </span>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold">Live Produce Listings</span>
            <Sprout className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-900 font-serif">
            {activeListingsCount}
          </p>
          <span className="text-[11px] text-stone-400 block mt-1">
            Active on BetterEat247.store
          </span>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold">Orders In Progress</span>
            <Truck className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-900 font-serif">
            {pendingOrdersCount}
          </p>
          <span className="text-[11px] text-amber-700 font-medium block mt-1">
            Harvest & dispatch pending
          </span>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold">Buyer Rating</span>
            <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-900 font-serif">
            {farmer.ratingAvg.toFixed(2)}
          </p>
          <span className="text-[11px] text-stone-400 block mt-1">
            Based on {farmer.totalRatings} direct customer reviews
          </span>
        </div>
      </div>

      {/* Orders to Dispatch Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-stone-900 font-serif">
              Recent Farm Orders & Dispatches
            </h3>
            <p className="text-xs text-stone-500">
              Orders assigned to your farm for harvest packing and courier pickup.
            </p>
          </div>
        </div>

        <div className="divide-y divide-stone-100">
          {farmer.subOrders.length === 0 ? (
            <p className="py-8 text-center text-xs text-stone-400">No orders assigned yet.</p>
          ) : (
            farmer.subOrders.map((so) => (
              <div
                key={so.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-stone-900">
                      Order #{so.order.orderNumber}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-amber-100 text-amber-800">
                      {so.status}
                    </span>
                  </div>

                  <div className="mt-1 text-xs text-stone-600">
                    Produce: {so.orderItems.map((item) => `${item.quantity}x ${item.produceTitle}`).join(", ")}
                  </div>

                  <p className="text-[11px] text-stone-400 mt-1">
                    Destination: {so.order.deliveryAddress} ({so.order.deliveryWindow})
                  </p>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4">
                  <div className="text-left md:text-right">
                    <span className="text-[11px] text-stone-400 block">Farmer Payout</span>
                    <span className="text-sm font-black text-emerald-950 font-serif">
                      {formatNaira(so.payoutAmount)}
                    </span>
                  </div>

                  <Link
                    href={`/orders/${so.order.orderNumber}/track`}
                    className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
                  >
                    <span>Update Dispatch</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
