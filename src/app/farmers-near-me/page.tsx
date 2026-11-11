import React from "react";
import Link from "next/link";
import prisma from "@/lib/db";
import {
  Tractor,
  MapPin,
  Star,
  Award,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

export default async function FarmersNearMePage() {
  const farmers = await prisma.farmerProfile.findMany({
    include: {
      user: {
        select: { fullName: true, avatarUrl: true },
      },
      listings: {
        where: { status: "ACTIVE" },
        select: { id: true, title: true, unit: true, pricePerUnit: true },
      },
    },
    orderBy: { ratingAvg: "desc" },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-emerald-200">
          Regional Agriculture Network
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 font-serif">
          Farmers Near Me
        </h1>
        <p className="text-xs sm:text-sm text-stone-600">
          Locate certified smallholder farmers in Ogun, Oyo, and Lagos. Order their harvest directly with BetterEat guaranteed 24/7 cold-chain transit.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {farmers.map((farmer) => (
          <div
            key={farmer.id}
            className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs hover:shadow-xl hover:border-red-300 transition-all flex flex-col justify-between"
          >
            <div>
              {/* Farm Avatar & Name */}
              <div className="flex items-center gap-3.5 mb-4">
                <img
                  src={farmer.user.avatarUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"}
                  alt={farmer.farmName}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-300 shadow-xs"
                />
                <div>
                  <h3 className="font-bold text-stone-900 text-base leading-snug">
                    {farmer.farmName}
                  </h3>
                  <div className="flex items-center gap-1 text-xs text-stone-500 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{farmer.city}, {farmer.state} State</span>
                  </div>
                </div>
              </div>

              {/* Bio (No personal contact details exposed!) */}
              <p className="text-xs text-stone-600 leading-relaxed mb-4 line-clamp-3">
                {farmer.farmBio}
              </p>

              {/* Badges */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {farmer.verificationBadges?.split(",").map((badge, idx) => (
                  <span
                    key={idx}
                    className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-md border border-emerald-200 uppercase tracking-wide"
                  >
                    ✓ {badge.trim()}
                  </span>
                ))}
              </div>

              {/* Live Produce from this farm */}
              <div className="bg-stone-50 rounded-2xl p-3 border border-stone-100 mb-4 space-y-1">
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                  Active Crops ({farmer.listings.length})
                </span>
                <p className="text-xs text-stone-700 font-medium truncate">
                  {farmer.listings.map((l) => l.title).join(", ") || "Fresh harvest restocking"}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
              <div className="flex items-center gap-1 text-xs text-amber-600 font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>{farmer.ratingAvg.toFixed(2)}</span>
                <span className="text-stone-400 font-normal">({farmer.totalRatings} ratings)</span>
              </div>

              <Link
                href={`/#marketplace`}
                className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700 transition-colors"
              >
                <span>Shop Harvest</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Disintermediation guarantee notice */}
      <div className="bg-stone-50 rounded-3xl p-6 border border-stone-200 text-center space-y-2 max-w-3xl mx-auto text-xs text-stone-600">
        <div className="flex items-center justify-center gap-1.5 font-bold text-stone-900">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>BetterEat Managed Logistics & Escrow Protocol</span>
        </div>
        <p className="leading-relaxed">
          All farm orders are picked up and dispatched via our centralized agrilogistics courier network. Deliveries are refrigerated and tracked with zero middleman interference.
        </p>
      </div>
    </div>
  );
}
