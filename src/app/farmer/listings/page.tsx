import React from "react";
import prisma from "@/lib/db";
import { FarmerListingsClient } from "./FarmerListingsClient";

export default async function FarmerListingsPage() {
  const [categories, farmer] = await Promise.all([
    prisma.productCategory.findMany({ select: { id: true, name: true } }),
    prisma.farmerProfile.findFirst({
      include: {
        listings: {
          include: { category: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
  ]);

  const serializedListings = (farmer?.listings || []).map((l) => ({
    ...l,
    harvestDate: l.harvestDate.toISOString(),
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-serif">
          Produce Listings Studio
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-1">
          {farmer?.farmName} • Direct Produce Inventory
        </p>
      </div>

      <FarmerListingsClient
        initialListings={serializedListings}
        categories={categories}
      />
    </div>
  );
}
