"use client";

import React, { useState, useMemo } from "react";
import { FilterBar, FilterState } from "./FilterBar";
import { ProduceCard, ProduceListingProps } from "./ProduceCard";
import { Sprout } from "lucide-react";

interface MarketplaceExplorerProps {
  initialListings: ProduceListingProps[];
  categories: Array<{ id: string; name: string; slug: string }>;
}

export function MarketplaceExplorer({ initialListings, categories }: MarketplaceExplorerProps) {
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    category: "all",
    state: "all",
    harvestFreshness: "all",
    organicOnly: false,
  });

  const filteredListings = useMemo(() => {
    return initialListings.filter((item) => {
      // Search text
      if (filters.search) {
        const query = filters.search.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesFarm = item.farmer.farmName.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        if (!matchesTitle && !matchesFarm && !matchesDesc) return false;
      }

      // State / Location
      if (filters.state !== "all") {
        if (!item.originLocation.toLowerCase().includes(filters.state.toLowerCase()) &&
            !item.farmer.state.toLowerCase().includes(filters.state.toLowerCase())) {
          return false;
        }
      }

      // Organic
      if (filters.organicOnly && !item.isOrganic) {
        return false;
      }

      // Harvest timing
      if (filters.harvestFreshness !== "all") {
        const harvested = new Date(item.harvestDate).getTime();
        const diffHours = (Date.now() - harvested) / (1000 * 60 * 60);
        if (filters.harvestFreshness === "24h" && diffHours > 24) return false;
        if (filters.harvestFreshness === "48h" && diffHours > 48) return false;
      }

      return true;
    });
  }, [initialListings, filters]);

  return (
    <div>
      <FilterBar
        categories={categories}
        filters={filters}
        onFilterChange={setFilters}
      />

      {/* Results Header */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm font-semibold text-stone-600">
          Showing <span className="text-emerald-800 font-bold">{filteredListings.length}</span> fresh farm listing(s)
        </p>
        <span className="text-xs text-stone-400">
          Updated live from farm harvesting gates
        </span>
      </div>

      {/* Produce Grid */}
      {filteredListings.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredListings.map((listing) => (
            <ProduceCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-3xl border border-stone-200 p-8">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <Sprout className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-stone-800">No farm listings match your search</h3>
          <p className="text-sm text-stone-500 mt-1 max-w-md mx-auto">
            Try adjusting your search keywords, clearing location filters, or resetting harvest recency.
          </p>
          <button
            onClick={() =>
              setFilters({
                search: "",
                category: "all",
                state: "all",
                harvestFreshness: "all",
                organicOnly: false,
              })
            }
            className="mt-4 px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold hover:bg-emerald-800 transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
}
