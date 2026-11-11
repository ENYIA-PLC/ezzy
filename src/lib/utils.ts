import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNaira(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatHarvestDate(date: Date | string): string {
  const d = new Date(date);
  const now = new Date();
  const diffHours = Math.round((now.getTime() - d.getTime()) / (1000 * 60 * 60));

  if (diffHours < 6) return "Harvested a few hours ago";
  if (diffHours < 24) return "Harvested today";
  if (diffHours < 48) return "Harvested yesterday";
  const days = Math.round(diffHours / 24);
  return `Harvested ${days} days ago`;
}

export function getFreshnessInfo(harvestDate: Date | string, lifespanDays: number) {
  const harvested = new Date(harvestDate);
  const now = new Date();
  const daysPassed = Math.max(0, Math.floor((now.getTime() - harvested.getTime()) / (1000 * 60 * 60 * 24)));
  const daysRemaining = Math.max(0, lifespanDays - daysPassed);

  let status: "peak" | "fresh" | "expiring_soon" = "peak";
  let label = "Peak Freshness";
  let color = "text-emerald-700 bg-emerald-50 border-emerald-200";

  if (daysRemaining <= 1) {
    status = "expiring_soon";
    label = "Consume Soon";
    color = "text-amber-700 bg-amber-50 border-amber-200";
  } else if (daysPassed >= 2) {
    status = "fresh";
    label = "Guaranteed Fresh";
    color = "text-green-700 bg-green-50 border-green-200";
  }

  return { daysPassed, daysRemaining, status, label, color };
}
