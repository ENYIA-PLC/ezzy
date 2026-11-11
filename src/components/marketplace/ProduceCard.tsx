"use client";

import React, { useState } from "react";
import Link from "next/link";
import { formatNaira, formatHarvestDate, getFreshnessInfo } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { ShoppingBag, Check, Award, MapPin, Sparkles } from "lucide-react";

export interface ProduceListingProps {
  id: string;
  title: string;
  slug: string;
  description: string;
  pricePerUnit: number;
  unit: string;
  quantityAvailable: number;
  harvestDate: string | Date;
  freshnessLifespanDays: number;
  originLocation: string;
  photos: string; // JSON string
  isOrganic: boolean;
  isFeatured: boolean;
  farmer: {
    id: string;
    farmName: string;
    city: string;
    state: string;
    ratingAvg: number;
    verificationBadges?: string | null;
  };
}

export function ProduceCard({ listing }: { listing: ProduceListingProps }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  // Parse photos safely
  let photoUrl = "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop&q=80";
  try {
    const parsed = JSON.parse(listing.photos);
    if (Array.isArray(parsed) && parsed.length > 0) {
      photoUrl = parsed[0];
    }
  } catch {
    // use fallback
  }

  const freshness = getFreshnessInfo(listing.harvestDate, listing.freshnessLifespanDays);
  const isOutOfStock = listing.quantityAvailable <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOutOfStock) return;

    addItem({
      id: listing.id,
      title: listing.title,
      pricePerUnit: listing.pricePerUnit,
      unit: listing.unit,
      photo: photoUrl,
      farmerId: listing.farmer.id,
      farmerName: listing.farmer.farmName,
      originLocation: listing.originLocation,
      maxStock: listing.quantityAvailable,
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="group bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-xs hover:shadow-xl hover:border-emerald-300 transition-all flex flex-col justify-between">
      <div>
        {/* Produce Image & Top Badges */}
        <div className="relative aspect-4/3 w-full bg-stone-100 overflow-hidden">
          <img
            src={photoUrl}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Harvest recency badge */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
            <span className="bg-emerald-950/80 backdrop-blur-md text-emerald-300 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              {formatHarvestDate(listing.harvestDate)}
            </span>
          </div>

          {/* Organic / Quality badges */}
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1 items-end">
            {listing.isOrganic && (
              <span className="bg-green-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs uppercase tracking-wider">
                100% Organic
              </span>
            )}
            {listing.farmer.ratingAvg >= 4.8 && (
              <span className="bg-amber-500/95 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 shadow-xs">
                ★ {listing.farmer.ratingAvg.toFixed(1)}
              </span>
            )}
          </div>

          {/* Out of Stock overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center">
              <span className="bg-rose-600 text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-md">
                Harvest Sold Out
              </span>
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="p-4">
          {/* Farm Origin & Location */}
          <div className="flex items-center justify-between text-xs text-stone-500 mb-1.5">
            <span className="font-semibold text-emerald-800 truncate flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              {listing.farmer.farmName}
            </span>
            <span className="text-[11px] text-stone-400 flex items-center gap-0.5 shrink-0">
              <MapPin className="w-3 h-3" />
              {listing.farmer.state}
            </span>
          </div>

          {/* Title */}
          <Link href={`/listings/${listing.id}`}>
            <h3 className="font-bold text-stone-900 text-base leading-snug hover:text-emerald-700 transition-colors line-clamp-2">
              {listing.title}
            </h3>
          </Link>

          {/* Freshness Window */}
          <div className="mt-2.5 flex items-center gap-2">
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${freshness.color}`}
            >
              {freshness.label} • {freshness.daysRemaining} days window
            </span>
          </div>

          {/* Stock remaining */}
          <div className="mt-2 text-[11px] text-stone-500 flex items-center justify-between">
            <span>
              Available: <strong className="text-stone-800">{listing.quantityAvailable} {listing.unit.toLowerCase()}(s)</strong>
            </span>
            <span className="text-stone-400">Direct Farm Gate</span>
          </div>
        </div>
      </div>

      {/* Pricing & Add to Cart */}
      <div className="p-4 pt-0 border-t border-stone-100 flex items-center justify-between mt-2">
        <div>
          <span className="text-xs text-stone-500 block -mb-0.5">Farm Price</span>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-black text-emerald-950">
              {formatNaira(listing.pricePerUnit)}
            </span>
            <span className="text-xs text-stone-500 font-medium">/{listing.unit.toLowerCase()}</span>
          </div>
        </div>

        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`flex items-center gap-1.5 text-xs font-bold px-3.5 py-2.5 rounded-xl transition-all cursor-pointer ${
            added
              ? "bg-emerald-800 text-white"
              : isOutOfStock
              ? "bg-stone-100 text-stone-400 cursor-not-allowed"
              : "bg-red-600 hover:bg-red-700 text-white shadow-xs hover:shadow-md hover:scale-102 active:scale-95"
          }`}
        >
          {added ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              <span>{isOutOfStock ? "Sold Out" : "Buy Fresh"}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
