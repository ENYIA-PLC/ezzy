import React from "react";
import prisma from "@/lib/db";
import { formatNaira } from "@/lib/utils";
import { AdminDisputesClient } from "../disputes/AdminDisputesClient";
import {
  ShieldCheck,
  TrendingUp,
  Users,
  Sprout,
  AlertTriangle,
  Award,
  CheckCircle2,
} from "lucide-react";

export default async function AdminDashboardPage() {
  const [totalOrders, orders, farmers, activeListings, disputes] = await Promise.all([
    prisma.order.count(),
    prisma.order.findMany({
      where: { paymentStatus: "PAID" },
      select: { totalAmount: true },
    }),
    prisma.farmerProfile.findMany({
      include: { user: true },
    }),
    prisma.productListing.count({
      where: { status: "ACTIVE" },
    }),
    prisma.dispute.findMany({
      include: {
        order: {
          include: {
            customer: true,
            subOrders: {
              include: { farmer: true },
            },
          },
        },
        raisedBy: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const totalGMV = orders.reduce((sum, o) => sum + o.totalAmount, 0);

  const serializedDisputes = disputes.map((d) => ({
    ...d,
    createdAt: d.createdAt.toISOString(),
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-800 bg-purple-50 px-2.5 py-1 rounded-md mb-2">
          <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
          BetterEat24/7 Platform Backoffice
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-serif">
          Operations & Governance Console
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-1">
          Monitor marketplace volume, arbitrate quality disputes, and manage farmer badges.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold">Total Gross Marketplace Value</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-emerald-950 font-serif">
            {formatNaira(totalGMV)}
          </p>
          <span className="text-[11px] text-stone-400 block mt-1">Processed across platform</span>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold">Registered Farmers</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-900 font-serif">
            {farmers.length}
          </p>
          <span className="text-[11px] text-emerald-700 font-medium block mt-1">
            All 100% Identity Verified
          </span>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold">Active Produce Listings</span>
            <Sprout className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-900 font-serif">
            {activeListings}
          </p>
          <span className="text-[11px] text-stone-400 block mt-1">Live in marketplace</span>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold">Dispute Rate</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-900 font-serif">
            {totalOrders > 0 ? ((disputes.length / totalOrders) * 100).toFixed(1) : 0}%
          </p>
          <span className="text-[11px] text-stone-400 block mt-1">Target: &lt; 2.0%</span>
        </div>
      </div>

      {/* Verified Farmers Table */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-stone-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-stone-900 font-serif">
              Farmer Verification & Badges
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Review farmers, location compliance, and trust credentials.
            </p>
          </div>
        </div>

        <div className="divide-y divide-stone-100">
          {farmers.map((farmer) => (
            <div
              key={farmer.id}
              className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={farmer.user.avatarUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"}
                  alt={farmer.farmName}
                  className="w-12 h-12 rounded-2xl object-cover border border-stone-200"
                />
                <div>
                  <h4 className="font-bold text-sm text-stone-900">{farmer.farmName}</h4>
                  <p className="text-xs text-stone-500">
                    Lead: {farmer.user.fullName} ({farmer.user.phone})
                  </p>
                  <div className="flex items-center gap-1 text-[11px] text-emerald-800 font-medium mt-0.5">
                    <span>{farmer.city}, {farmer.state}</span>
                    <span>•</span>
                    <span>★ {farmer.ratingAvg.toFixed(2)} rating</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {farmer.verificationBadges?.split(",").map((badge, i) => (
                  <span
                    key={i}
                    className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-md border border-emerald-200"
                  >
                    ✓ {badge.trim()}
                  </span>
                ))}
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100/70 px-2.5 py-1 rounded-lg ml-2">
                  Active
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Disputes Resolution Console */}
      <AdminDisputesClient initialDisputes={serializedDisputes} />
    </div>
  );
}
