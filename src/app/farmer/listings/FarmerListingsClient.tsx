"use client";

import React, { useState } from "react";
import { formatNaira, formatHarvestDate } from "@/lib/utils";
import {
  Plus,
  Sprout,
  X,
  Sparkles,
  Check,
  AlertCircle,
  Clock,
  Layers,
  CheckCircle2,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
}

interface ListingItem {
  id: string;
  title: string;
  unit: string;
  pricePerUnit: number;
  quantityAvailable: number;
  harvestDate: string;
  freshnessLifespanDays: number;
  originLocation: string;
  photos: string;
  status: string;
  isOrganic: boolean;
  category: { name: string };
}

export function FarmerListingsClient({
  initialListings,
  categories,
}: {
  initialListings: ListingItem[];
  categories: Category[];
}) {
  const [listings, setListings] = useState<ListingItem[]>(initialListings);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [unit, setUnit] = useState("KG");
  const [pricePerUnit, setPricePerUnit] = useState("");
  const [quantityAvailable, setQuantityAvailable] = useState("");
  const [harvestDate, setHarvestDate] = useState(new Date().toISOString().split("T")[0]);
  const [freshnessLifespanDays, setFreshnessLifespanDays] = useState("7");
  const [originLocation, setOriginLocation] = useState("Abeokuta, Ogun State");
  const [description, setDescription] = useState("");
  const [isOrganic, setIsOrganic] = useState(true);

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/farmer/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          categoryId,
          unit,
          pricePerUnit,
          quantityAvailable,
          harvestDate,
          freshnessLifespanDays,
          originLocation,
          description,
          isOrganic,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create listing");
      }

      // Add to list
      setListings([data.listing, ...listings]);
      setShowModal(false);
      // Reset form
      setTitle("");
      setPricePerUnit("");
      setQuantityAvailable("");
      setDescription("");
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Error creating listing";
      setError(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === "ACTIVE" ? "OUT_OF_STOCK" : "ACTIVE";
    try {
      await fetch("/api/farmer/listings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      setListings(
        listings.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
      );
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-xs sm:text-sm text-stone-500">
          Manage your farm's harvest inventory, pricing, and active listings.
        </p>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Produce Listing
        </button>
      </div>

      {/* Listings Table/Cards */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="divide-y divide-stone-100">
          {listings.map((item) => {
            let photoUrl = "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop&q=80";
            try {
              const parsed = JSON.parse(item.photos);
              if (Array.isArray(parsed) && parsed[0]) photoUrl = parsed[0];
            } catch {
              // ignore
            }

            const isActive = item.status === "ACTIVE";

            return (
              <div
                key={item.id}
                className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={photoUrl}
                    alt={item.title}
                    className="w-16 h-16 rounded-2xl object-cover border border-stone-200 shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-stone-900">{item.title}</h4>
                      {item.isOrganic && (
                        <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-0.5 rounded-md">
                          Organic
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 mt-1">
                      <span>{item.category?.name || "General"}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-emerald-800 font-medium">
                        <Clock className="w-3 h-3" />
                        {formatHarvestDate(item.harvestDate)}
                      </span>
                      <span>•</span>
                      <span>{item.originLocation}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6">
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-stone-400">Farm Price</p>
                    <p className="text-sm font-black text-emerald-950">
                      {formatNaira(item.pricePerUnit)} /{item.unit.toLowerCase()}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs text-stone-400">Remaining Stock</p>
                    <p className="text-sm font-bold text-stone-800">
                      {item.quantityAvailable} {item.unit.toLowerCase()}(s)
                    </p>
                  </div>

                  <button
                    onClick={() => toggleStatus(item.id, item.status)}
                    className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors ${
                      isActive
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                        : "bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200"
                    }`}
                  >
                    {isActive ? "Active" : "Out of Stock"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-stone-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-stone-900 font-serif">Create Farm Listing</h3>
              <button onClick={() => setShowModal(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCreateListing} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Produce Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Crisp Farm Sweet Carrots (5kg Sack)"
                  className="w-full px-3.5 py-2 text-xs border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-xl bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Unit of Measure</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-xl bg-white"
                  >
                    <option value="KG">Kilogram (KG)</option>
                    <option value="BAG">Bag / Sack</option>
                    <option value="CRATE">Crate</option>
                    <option value="BASKET">Basket</option>
                    <option value="BUNCH">Bunch</option>
                    <option value="PIECE">Piece</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Price per Unit (₦)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={pricePerUnit}
                    onChange={(e) => setPricePerUnit(e.target.value)}
                    placeholder="e.g. 7500"
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Quantity Available</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={quantityAvailable}
                    onChange={(e) => setQuantityAvailable(e.target.value)}
                    placeholder="e.g. 25"
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Harvest Date</label>
                  <input
                    type="date"
                    required
                    value={harvestDate}
                    onChange={(e) => setHarvestDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Freshness Lifespan (Days)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={freshnessLifespanDays}
                    onChange={(e) => setFreshnessLifespanDays(e.target.value)}
                    placeholder="e.g. 7"
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Harvest Origin Location</label>
                <input
                  type="text"
                  required
                  value={originLocation}
                  onChange={(e) => setOriginLocation(e.target.value)}
                  placeholder="e.g. Abeokuta, Ogun State"
                  className="w-full px-3 py-2 text-xs border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Description & Storage Notes</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe freshness, taste, pesticide-free practices..."
                  className="w-full px-3 py-2 text-xs border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-stone-800">
                <input
                  type="checkbox"
                  checked={isOrganic}
                  onChange={(e) => setIsOrganic(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span className="font-bold">100% Organic & Pesticide-Free Practice</span>
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 bg-stone-100 text-stone-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 bg-emerald-700 text-white rounded-xl text-xs font-bold hover:bg-emerald-800 shadow-md disabled:opacity-50"
                >
                  {submitting ? "Publishing..." : "Publish Produce"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
