import React from "react";
import prisma from "@/lib/db";
import { MarketplaceExplorer } from "@/components/marketplace/MarketplaceExplorer";
import { Sprout } from "lucide-react";

export default async function ProducePage() {
  const [categories, listings] = await Promise.all([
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
  ]);

  const serializedListings = listings.map((item) => ({
    ...item,
    harvestDate: item.harvestDate.toISOString(),
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 uppercase tracking-wider mb-2">
          <Sprout className="w-4 h-4 text-emerald-600" />
          Farm-to-Door Produce Catalog
        </div>
        <h1 className="text-3xl font-black text-stone-900 font-serif">
          Browse Farm Produce
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-1">
          Explore today's fresh harvest from verified local farms in Lagos, Ogun, and Oyo.
        </p>
      </div>

      <MarketplaceExplorer
        initialListings={serializedListings}
        categories={categories}
      />
    </div>
  );
}
