"use client";

import React from "react";
import { Search, SlidersHorizontal, MapPin, Sparkles, Check } from "lucide-react";

export interface FilterState {
  search: string;
  category: string;
  state: string;
  harvestFreshness: string; // 'all' | '24h' | '48h'
  organicOnly: boolean;
}

interface FilterBarProps {
  categories: Array<{ id: string; name: string; slug: string }>;
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
}

export function FilterBar({ categories, filters, onFilterChange }: FilterBarProps) {
  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 border border-stone-200/80 shadow-xs mb-8 space-y-4">
      {/* Search and Location Row */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search Query */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search farm produce (e.g. Tomatoes, Yams, Crate Eggs, Palm Oil)..."
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-stone-200 bg-stone-50/50 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all text-stone-900 placeholder:text-stone-400"
          />
        </div>

        {/* Location Dropdown */}
        <div className="relative sm:w-56">
          <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
          <select
            value={filters.state}
            onChange={(e) => onFilterChange({ ...filters, state: e.target.value })}
            className="w-full pl-10 pr-8 py-2.5 rounded-2xl border border-stone-200 bg-stone-50/50 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all text-stone-800 font-medium appearance-none cursor-pointer"
          >
            <option value="all">All Farm Regions</option>
            <option value="Lagos">Lagos State (Epe / Ikorodu)</option>
            <option value="Ogun">Ogun State (Abeokuta / Sagamu)</option>
            <option value="Oyo">Oyo State (Ibadan Belt)</option>
          </select>
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => onFilterChange({ ...filters, category: "all" })}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            filters.category === "all"
              ? "bg-red-600 text-white shadow-xs"
              : "bg-stone-100 hover:bg-stone-200 text-stone-700"
          }`}
        >
          All Produce ({categories.length})
        </button>

        {categories.map((cat) => {
          const isActive = filters.category === cat.slug;
          return (
            <button
              key={cat.id}
              onClick={() => onFilterChange({ ...filters, category: cat.slug })}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-red-600 text-white shadow-xs"
                  : "bg-stone-100 hover:bg-stone-200 text-stone-700"
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Freshness & Quality Badges Filter Row */}
      <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-stone-500 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-orange-500" />
            Harvest Timing:
          </span>
          <button
            onClick={() => onFilterChange({ ...filters, harvestFreshness: "all" })}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
              filters.harvestFreshness === "all"
                ? "bg-stone-800 text-white font-bold"
                : "bg-stone-100 text-stone-600 hover:bg-stone-200"
            }`}
          >
            Anytime
          </button>
          <button
            onClick={() => onFilterChange({ ...filters, harvestFreshness: "24h" })}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
              filters.harvestFreshness === "24h"
                ? "bg-orange-600 text-white font-bold"
                : "bg-orange-50 text-orange-800 hover:bg-orange-100"
            }`}
          >
            ⚡ Fresh within 24h
          </button>
          <button
            onClick={() => onFilterChange({ ...filters, harvestFreshness: "48h" })}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
              filters.harvestFreshness === "48h"
                ? "bg-orange-600 text-white font-bold"
                : "bg-orange-50 text-orange-800 hover:bg-orange-100"
            }`}
          >
            Within 48h
          </button>
        </div>

        {/* Organic Only checkbox */}
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <div
            onClick={() => onFilterChange({ ...filters, organicOnly: !filters.organicOnly })}
            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
              filters.organicOnly
                ? "bg-emerald-600 border-emerald-600 text-white"
                : "border-stone-300 bg-white"
            }`}
          >
            {filters.organicOnly && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </div>
          <span className="font-semibold text-stone-700">100% Certified Organic Only</span>
        </label>
      </div>
    </div>
  );
}
