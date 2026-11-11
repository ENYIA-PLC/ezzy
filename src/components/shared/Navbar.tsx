"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "./Logo";
import {
  Search,
  ShoppingBag,
  User as UserIcon,
  LogOut,
  ChevronDown,
  Menu,
  X,
  MapPin,
  Clock,
  ShieldCheck,
  Tractor,
  Home,
  Sprout,
  Truck,
  CreditCard,
  PhoneCall,
  Package,
} from "lucide-react";

export function Navbar() {
  const router = useRouter();
  const { itemCount } = useCart();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/produce?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/produce");
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-stone-200 shadow-xs">
      {/* 1. Top Mini Ticker Bar */}
      <div className="bg-gradient-to-r from-red-600 via-orange-500 to-green-700 text-white text-[11px] py-1 px-4 font-semibold">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-white animate-pulse" />
            <span>Direct Farm-to-Door Dispatch Active Across Lagos, Ogun & Oyo</span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-emerald-50 text-[11px]">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-white" />
              100% Escrow Protected
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-white" />
              Real-time 24/7 Delivery
            </span>
          </div>
        </div>
      </div>

      {/* 2. Main Header Row (Logo, Global Search, Cart & Auth) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Logo />

          {/* Center: Global Search Input Field (Requirement #6) */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-lg mx-4 relative items-center"
          >
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search farm produce (tomatoes, yams, crate eggs, plantains, palm oil)..."
                className="w-full pl-10 pr-24 py-2.5 rounded-2xl border border-stone-300 bg-stone-50/70 text-xs text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-red-500 focus:bg-white focus:border-red-500 transition-all placeholder:text-stone-400"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer"
              >
                Search
              </button>
            </div>
          </form>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Cart Button */}
            <Link
              href="/cart"
              className="relative flex items-center gap-2 bg-stone-50 hover:bg-red-50 text-stone-800 hover:text-red-700 border border-stone-200 px-3.5 py-2 rounded-xl text-xs font-bold transition-all group"
            >
              <ShoppingBag className="w-4 h-4 text-red-600 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Cart</span>
              {itemCount > 0 && (
                <span className="bg-red-600 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full animate-bounce">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Auth Button / Profile Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 bg-stone-100 hover:bg-stone-200/80 text-stone-800 px-3 py-2 rounded-xl text-xs font-semibold transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-red-600 text-white text-[11px] flex items-center justify-center font-bold">
                    {user.fullName.charAt(0)}
                  </div>
                  <span className="max-w-[90px] truncate hidden sm:inline">{user.fullName.split(" ")[0]}</span>
                  <ChevronDown className="w-3 h-3 text-stone-500" />
                </button>

                {userDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50"
                    onClick={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-stone-100">
                      <p className="text-[11px] font-semibold text-stone-400">Signed in as</p>
                      <p className="text-xs font-bold text-stone-900 truncate">{user.email}</p>
                      <span className="inline-block mt-1 text-[10px] bg-red-100 text-red-800 px-1.5 py-0.5 rounded-sm font-bold uppercase">
                        {user.role}
                      </span>
                    </div>

                    {user.role === "FARMER" && (
                      <>
                        <Link
                          href="/farmer/dashboard"
                          className="flex items-center gap-2 px-4 py-2 text-xs text-stone-700 hover:bg-red-50 hover:text-red-700"
                        >
                          <Tractor className="w-3.5 h-3.5 text-red-600" />
                          Farmer Dashboard
                        </Link>
                        <Link
                          href="/farmer/listings"
                          className="flex items-center gap-2 px-4 py-2 text-xs text-stone-700 hover:bg-red-50 hover:text-red-700"
                        >
                          <Sprout className="w-3.5 h-3.5 text-green-600" />
                          Manage Produce Listings
                        </Link>
                      </>
                    )}

                    {user.role === "ADMIN" && (
                      <Link
                        href="/admin/dashboard"
                        className="flex items-center gap-2 px-4 py-2 text-xs text-stone-700 hover:bg-purple-50 hover:text-purple-700"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                        Admin Console & Disputes
                      </Link>
                    )}

                    <Link
                      href="/orders"
                      className="flex items-center gap-2 px-4 py-2 text-xs text-stone-700 hover:bg-red-50 hover:text-red-700"
                    >
                      <Package className="w-3.5 h-3.5 text-stone-600" />
                      My Orders
                    </Link>

                    <div className="border-t border-stone-100 mt-1">
                      <button
                        onClick={logout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="text-xs font-bold text-stone-700 hover:text-red-600 px-3 py-2 rounded-lg transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs transition-colors"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-stone-600 hover:text-red-600 focus:outline-hidden"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search input */}
        <form onSubmit={handleSearch} className="md:hidden mt-2">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search produce..."
              className="w-full pl-10 pr-20 py-2 rounded-xl border border-stone-300 text-xs text-stone-900 bg-stone-50"
            />
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 bg-red-600 text-white text-[11px] font-bold px-3 py-1 rounded-lg"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* 3. Sub-Navbar Under the Header (Requirement #7) */}
      <nav className="border-t border-stone-100 bg-stone-50/90 overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 sm:gap-2 h-11 text-xs font-bold whitespace-nowrap">
          {/* 1. Home */}
          <Link
            href="/"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-stone-700 hover:text-red-600 hover:bg-white transition-all"
          >
            <Home className="w-3.5 h-3.5 text-stone-500" />
            <span>Home</span>
          </Link>

          {/* 2. Produce */}
          <Link
            href="/produce"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-stone-700 hover:text-red-600 hover:bg-white transition-all"
          >
            <Sprout className="w-3.5 h-3.5 text-emerald-600" />
            <span>Produce</span>
          </Link>

          {/* 3. Farmers Near Me */}
          <Link
            href="/farmers-near-me"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-stone-700 hover:text-red-600 hover:bg-white transition-all"
          >
            <Tractor className="w-3.5 h-3.5 text-orange-600" />
            <span>Farmers Near Me</span>
          </Link>

          {/* 4. Orders */}
          <Link
            href="/orders"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-stone-700 hover:text-red-600 hover:bg-white transition-all"
          >
            <Package className="w-3.5 h-3.5 text-stone-500" />
            <span>Orders</span>
          </Link>

          {/* 5. Cart */}
          <Link
            href="/cart"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-stone-700 hover:text-red-600 hover:bg-white transition-all"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-red-600" />
            <span>Cart {itemCount > 0 && `(${itemCount})`}</span>
          </Link>

          {/* 6. Payment & Tracking */}
          <Link
            href="/orders/BET-2026-88192/track"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-red-700 bg-red-50/80 border border-red-200 hover:bg-red-100 transition-all font-black"
          >
            <Truck className="w-3.5 h-3.5 text-red-600" />
            <span>Payment & Tracking</span>
          </Link>

          {/* 7. Contact Us */}
          <Link
            href="/contact"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-stone-700 hover:text-red-600 hover:bg-white transition-all ml-auto"
          >
            <PhoneCall className="w-3.5 h-3.5 text-stone-500" />
            <span>Contact</span>
          </Link>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white p-4 space-y-2 text-sm font-semibold">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-stone-800 hover:bg-stone-50"
          >
            Home
          </Link>
          <Link
            href="/produce"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-stone-800 hover:bg-stone-50"
          >
            Browse Produce
          </Link>
          <Link
            href="/farmers-near-me"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-stone-800 hover:bg-stone-50"
          >
            Farmers Near Me
          </Link>
          <Link
            href="/orders"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-stone-800 hover:bg-stone-50"
          >
            My Orders
          </Link>
          <Link
            href="/cart"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-stone-800 hover:bg-stone-50"
          >
            Cart ({itemCount})
          </Link>
          <Link
            href="/orders/BET-2026-88192/track"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-red-700 font-bold bg-red-50"
          >
            Payment & Tracking
          </Link>
          <Link
            href="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-stone-800 hover:bg-stone-50"
          >
            Contact Module
          </Link>
        </div>
      )}
    </header>
  );
}
