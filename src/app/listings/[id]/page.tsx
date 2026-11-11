import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import { formatNaira, formatHarvestDate, getFreshnessInfo } from "@/lib/utils";
import { ProduceCard } from "@/components/marketplace/ProduceCard";
import { ListingDetailActions } from "./ListingDetailActions";
import {
  Sprout,
  Award,
  MapPin,
  Clock,
  ShieldCheck,
  ChevronRight,
  Truck,
  Star,
} from "lucide-react";

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const listing = await prisma.productListing.findUnique({
    where: { id },
    include: {
      category: true,
      farmer: {
        include: {
          user: {
            select: { fullName: true, phone: true, avatarUrl: true },
          },
        },
      },
    },
  });

  if (!listing) {
    notFound();
  }

  // Fetch more items from this farmer
  const relatedListings = await prisma.productListing.findMany({
    where: {
      farmerId: listing.farmerId,
      id: { not: listing.id },
      status: "ACTIVE",
    },
    take: 3,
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
  });

  let photos: string[] = [];
  try {
    photos = JSON.parse(listing.photos);
  } catch {
    photos = ["https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop&q=80"];
  }

  const freshness = getFreshnessInfo(listing.harvestDate, listing.freshnessLifespanDays);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs font-medium text-stone-500">
        <Link href="/" className="hover:text-emerald-700">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/#marketplace" className="hover:text-emerald-700">{listing.category.name}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-stone-900 font-bold truncate">{listing.title}</span>
      </nav>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Photos Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-4/3 rounded-3xl overflow-hidden border border-stone-200 bg-stone-100 shadow-sm relative">
            <img
              src={photos[0]}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
            {listing.isOrganic && (
              <span className="absolute top-4 left-4 bg-green-700 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md uppercase tracking-wider">
                100% Certified Organic
              </span>
            )}
          </div>

          {photos.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {photos.map((imgUrl, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-2xl overflow-hidden border border-stone-200 bg-stone-50 cursor-pointer hover:border-emerald-500 transition-colors"
                >
                  <img src={imgUrl} alt={`${listing.title} ${i}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}

          {/* Farm Story & Quality Assurance Box */}
          <div className="bg-stone-50 rounded-3xl p-6 border border-stone-200 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={listing.farmer.user.avatarUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"}
                alt={listing.farmer.farmName}
                className="w-12 h-12 rounded-2xl object-cover border-2 border-emerald-300"
              />
              <div>
                <h4 className="font-bold text-stone-900 text-sm">{listing.farmer.farmName}</h4>
                <p className="text-xs text-emerald-800 font-semibold">Verified BetterEat Producer Partner</p>
                <div className="flex items-center gap-1 text-xs text-amber-600 font-semibold mt-0.5">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>{listing.farmer.ratingAvg.toFixed(2)} Rating</span>
                  <span className="text-stone-400 font-normal">({listing.farmer.totalRatings} customer reviews)</span>
                </div>
              </div>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              {listing.farmer.farmBio}
            </p>

            <div className="flex items-center justify-between pt-3 border-t border-stone-200 text-xs text-stone-600">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-red-600" />
                <span className="font-medium">{listing.farmer.city}, {listing.farmer.state} Agricultural Region</span>
              </div>
              <span className="text-[11px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md">
                100% Quality Audited
              </span>
            </div>
          </div>
        </div>

        {/* Right: Produce Info & Actions */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wide bg-emerald-50 px-2.5 py-1 rounded-lg">
                {listing.category.name}
              </span>
              <span className="text-xs text-stone-400 font-medium flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-stone-500" />
                {listing.originLocation}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight font-serif">
              {listing.title}
            </h1>

            {/* Harvest Recency Pill */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="bg-emerald-950 text-emerald-300 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-xs">
                <Clock className="w-4 h-4 text-emerald-400" />
                {formatHarvestDate(listing.harvestDate)}
              </span>

              <span className={`text-xs font-semibold px-3 py-1.5 rounded-xl border ${freshness.color}`}>
                {freshness.label} • {freshness.daysRemaining} days freshness window
              </span>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200/80 flex items-baseline justify-between">
            <div>
              <span className="text-xs font-medium text-stone-500 block">Direct Farm Gate Price</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-emerald-950 font-serif">
                  {formatNaira(listing.pricePerUnit)}
                </span>
                <span className="text-sm font-semibold text-stone-600">per {listing.unit.toLowerCase()}</span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-stone-500 block">Harvest Stock</span>
              <span className="text-sm font-bold text-stone-800">
                {listing.quantityAvailable} {listing.unit.toLowerCase()}(s) left
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="prose prose-sm text-stone-600">
            <h4 className="text-sm font-bold text-stone-900 mb-1">About This Produce</h4>
            <p className="text-xs sm:text-sm leading-relaxed">{listing.description}</p>
          </div>

          {/* Client Action: Quantity Selector + Add to Cart */}
          <ListingDetailActions
            listing={{
              id: listing.id,
              title: listing.title,
              pricePerUnit: listing.pricePerUnit,
              unit: listing.unit,
              photo: photos[0],
              farmerId: listing.farmer.id,
              farmerName: listing.farmer.farmName,
              originLocation: listing.originLocation,
              maxStock: listing.quantityAvailable,
              minOrderQty: listing.minOrderQty,
            }}
          />

          {/* Delivery & Escrow Trust Guarantees */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-stone-200">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5">
                <Truck className="w-4 h-4 text-emerald-700" />
              </div>
              <div>
                <p className="text-xs font-bold text-stone-900">Same-Day / Next-Day Delivery</p>
                <p className="text-[11px] text-stone-500">Dispatched from farm with live tracking</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
              </div>
              <div>
                <p className="text-xs font-bold text-stone-900">BetterEat Escrow Guarantee</p>
                <p className="text-[11px] text-stone-500">100% refund if produce is damaged</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related listings from same farmer */}
      {relatedListings.length > 0 && (
        <section className="pt-12 border-t border-stone-200">
          <h3 className="text-xl font-bold text-stone-900 font-serif mb-6">
            More Fresh Harvest from {listing.farmer.farmName}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {relatedListings.map((rel) => (
              <ProduceCard
                key={rel.id}
                listing={{
                  ...rel,
                  harvestDate: rel.harvestDate.toISOString(),
                }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
