import React from "react";
import Link from "next/link";
import prisma from "@/lib/db";
import { MarketplaceExplorer } from "@/components/marketplace/MarketplaceExplorer";
import {
  Sprout,
  ShieldCheck,
  Truck,
  Sparkles,
  ArrowRight,
  Award,
  Clock,
  Star,
  CheckCircle2,
  TrendingUp,
  MapPin,
  Tractor,
} from "lucide-react";

export default async function HomePage() {
  const [categories, listings, farmers] = await Promise.all([
    prisma.productCategory.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.productListing.findMany({
      where: { status: "ACTIVE" },
      include: {
        farmer: {
          select: {
            id: true,
            farmName: true,
            city: true,
            state: true,
            ratingAvg: true,
            verificationBadges: true,
          },
        },
      },
      orderBy: [{ isFeatured: "desc" }, { harvestDate: "desc" }],
    }),
    prisma.farmerProfile.findMany({
      take: 3,
      include: {
        user: {
          select: { fullName: true, avatarUrl: true },
        },
      },
      orderBy: { ratingAvg: "desc" },
    }),
  ]);

  const serializedListings = listings.map((item) => ({
    ...item,
    harvestDate: item.harvestDate.toISOString(),
  }));

  return (
    <div className="space-y-16 pb-16">
      {/* 1. Hero Section (White, Red, Orange & Green Blend) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-stone-900 via-stone-950 to-stone-900 text-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-stone-800">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ef4444_1px,transparent_1px)] [background-size:16px_16px]" />

        <div className="relative max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Headline */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-red-500/20 border border-red-500/40 px-3.5 py-1.5 rounded-full text-xs font-bold text-red-300 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-red-400 animate-ping" />
                <span>BetterEat247.store • Direct Farm-to-Customer</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight font-serif">
                Farm-Fresh Produce. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-orange-400 to-green-400">
                  Zero Middlemen.
                </span> <br />
                Live 24/7 Tracking.
              </h1>

              <p className="text-base sm:text-lg text-stone-300 max-w-2xl font-normal leading-relaxed">
                Connect directly with verified local growers in Ogun, Oyo, and Lagos. Guaranteed harvest dates, transparent farm pricing, and real-time delivery tracking right to your kitchen.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#marketplace"
                  className="bg-gradient-to-r from-red-600 via-orange-500 to-red-600 hover:from-red-700 hover:to-orange-600 text-white font-bold px-6 py-3.5 rounded-2xl shadow-lg shadow-red-600/30 flex items-center gap-2 text-xs uppercase tracking-wider transition-all hover:scale-102"
                >
                  <Sprout className="w-4 h-4 text-emerald-200" />
                  Order Fresh Harvest
                </a>
                <Link
                  href="/orders/BET-2026-88192/track"
                  className="bg-white/10 hover:bg-white/15 text-stone-200 border border-white/20 font-semibold px-5 py-3.5 rounded-2xl backdrop-blur-md flex items-center gap-2 text-xs uppercase tracking-wider transition-all"
                >
                  <Clock className="w-4 h-4 text-orange-400" />
                  Live Order Tracker
                </Link>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-stone-800 max-w-lg">
                <div>
                  <p className="text-2xl sm:text-3xl font-black text-white font-serif">100%</p>
                  <p className="text-xs text-emerald-400 font-medium">Direct Farmer Margin</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-black text-white font-serif">&lt; 24h</p>
                  <p className="text-xs text-orange-400 font-medium">Harvest-to-Door Window</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-black text-white font-serif">24/7</p>
                  <p className="text-xs text-red-400 font-medium">Live Logistics Tracking</p>
                </div>
              </div>
            </div>

            {/* Right Live Dispatch Card */}
            <div className="lg:col-span-5">
              <div className="bg-gradient-to-b from-stone-900/90 to-stone-900/70 border border-red-900/50 p-6 sm:p-8 rounded-3xl backdrop-blur-xl shadow-2xl relative">
                <div className="flex items-center justify-between pb-4 border-b border-stone-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-orange-400 animate-ping" />
                    <span className="text-xs font-bold text-orange-300 uppercase tracking-wider">
                      Live Delivery in Progress
                    </span>
                  </div>
                  <span className="text-xs text-stone-400 font-mono">BET-2026-88192</span>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-stone-400">Dispatch Status:</span>
                    <span className="text-orange-400 font-bold flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5" /> Out for Delivery (Kwik API)
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-stone-400">Farm Source:</span>
                    <span className="text-white font-semibold">Okafor & Sunshine Farms</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-stone-400">Destination:</span>
                    <span className="text-white font-semibold">Lekki Phase 1, Lagos</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-stone-400">Harvest Date:</span>
                    <span className="text-emerald-400 font-semibold">Yesterday (Within 24h)</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-stone-800">
                  <Link
                    href="/orders/BET-2026-88192/track"
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    Open Live Tracking Console
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Marketplace Section */}
      <section id="marketplace" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 uppercase tracking-wider mb-2">
            <Sprout className="w-4 h-4 text-emerald-600" />
            Direct-From-Farm Marketplace
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight font-serif">
            Fresh Harvest Available Right Now
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Pick from certified regional farms with verified harvest dates and escrow protection.
          </p>
        </div>

        <MarketplaceExplorer
          initialListings={serializedListings}
          categories={categories}
        />
      </section>

      {/* 3. Meet Verified Farmers (No Personal Contact Exposed) */}
      <section id="farmers" className="bg-stone-100/70 py-16 border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 uppercase tracking-wider mb-2">
              <Award className="w-4 h-4 text-orange-500" />
              Verified Local Growers
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight font-serif">
              Meet The Farmers Behind Your Food
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-2">
              Audited for organic farming, cooperative standards, and 24/7 cold-chain dispatch. All deliveries are coordinated by BetterEat Operations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {farmers.map((farmer) => (
              <div
                key={farmer.id}
                className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3.5 mb-4">
                    <img
                      src={farmer.user.avatarUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"}
                      alt={farmer.farmName}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-200 shadow-xs"
                    />
                    <div>
                      <h3 className="font-bold text-stone-900 text-base">{farmer.farmName}</h3>
                      <p className="text-xs text-stone-500 font-medium">Regional Producer</p>
                      <p className="text-[11px] text-emerald-700 font-semibold">{farmer.city}, {farmer.state} State</p>
                    </div>
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed mb-4 line-clamp-3">
                    {farmer.farmBio}
                  </p>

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
                </div>

                <div className="pt-4 border-t border-stone-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 text-amber-600 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{farmer.ratingAvg.toFixed(2)} rating</span>
                    <span className="text-stone-400 font-normal">({farmer.totalRatings} orders)</span>
                  </div>
                  <span className="text-red-600 font-bold text-xs">
                    Verified Seller
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. The BetterEat Value Standard */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-red-600 uppercase tracking-wider mb-2">
              <ShieldCheck className="w-4 h-4" />
              The BetterEat Advantage
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight font-serif leading-snug">
              Why Direct Agri-Marketplace Beats Middlemen
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-3 leading-relaxed">
              Produce usually spends 4 to 6 days moving across multiple hands before hitting market stalls. BetterEat cuts out the delays, guaranteeing you receive crops within 24 hours of farm picking.
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-red-100 text-red-700 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-stone-900">Direct Farmer Pricing & Better Margins</h4>
                  <p className="text-xs text-stone-500 mt-0.5">Farmers set their own prices, earning 30-40% more than selling to predatory brokers.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-stone-900">Automated Logistics Partner API</h4>
                  <p className="text-xs text-stone-500 mt-0.5">Dispatches are fulfilled via on-demand logistics partners (Kwik/Fez) with real-time waypoint tracking.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-green-100 text-green-700 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-stone-900">OPay, Card & MoMo Escrow Protection</h4>
                  <p className="text-xs text-stone-500 mt-0.5">Your payment remains safely locked in escrow until produce is delivered in crisp condition.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-tr from-red-600 via-orange-500 to-green-600 text-white rounded-3xl p-8 shadow-xl">
            <h3 className="text-2xl font-bold font-serif mb-2">Are you a producer or smallholder farmer?</h3>
            <p className="text-xs text-orange-100 leading-relaxed mb-6">
              Sell your yams, tomatoes, poultry, eggs, and fresh crops directly to thousands of ready households. No middleman deductions. Guaranteed scheduled pickups.
            </p>
            <div className="space-y-3 bg-black/25 p-4 rounded-2xl border border-white/20 text-xs mb-6">
              <div className="flex items-center justify-between">
                <span>Direct Payouts to Bank:</span>
                <span className="font-bold text-white">Instant upon delivery</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Free Verification Badge:</span>
                <span className="font-bold text-white">Organic / Cooperative</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Farmer Control:</span>
                <span className="font-bold text-white">You set price & stock</span>
              </div>
            </div>
            <Link
              href="/register"
              className="inline-flex items-center justify-center w-full bg-white text-stone-900 hover:bg-stone-50 font-bold py-3 px-6 rounded-2xl text-xs uppercase tracking-wider transition-all shadow-md"
            >
              Register Your Farm Today
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
