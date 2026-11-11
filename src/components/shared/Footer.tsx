import React from "react";
import Link from "next/link";
import { Logo } from "./Logo";
import { Sprout, ShieldCheck, Truck, RefreshCw, Heart, Phone, Mail, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-stone-950 text-stone-300 border-t border-stone-800 mt-20">
      {/* 4 Pillars Header */}
      <div className="border-b border-stone-800 py-8 bg-stone-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-950 border border-red-800 flex items-center justify-center text-red-400">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">Harvested Within 24-48h</p>
              <p className="text-xs text-stone-400">Exact harvest dates on every crop</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-950 border border-orange-800 flex items-center justify-center text-orange-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">Kwik & Fez Logistics API</p>
              <p className="text-xs text-stone-400">Automated courier dispatch & tracking</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-800 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">BetterEat Escrow Protection</p>
              <p className="text-xs text-stone-400">Funds held until produce is verified</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-950 border border-green-800 flex items-center justify-center text-green-400">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">Card, MoMo & OPay</p>
              <p className="text-xs text-stone-400">Instant multi-channel checkout</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Logo isLight />
            <p className="text-xs text-stone-400 leading-relaxed">
              BetterEat24/7 is the modern agri-marketplace connecting smallholder farmers directly to households and restaurants without exploitative middlemen.
            </p>
            <p className="text-xs text-emerald-400 font-mono">
              Live Domain: BetterEat247.store
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase text-white tracking-wider mb-3">Marketplace Modules</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/" className="hover:text-red-400 transition-colors">Home Page</Link></li>
              <li><Link href="/produce" className="hover:text-red-400 transition-colors">Fresh Produce Catalog</Link></li>
              <li><Link href="/farmers-near-me" className="hover:text-red-400 transition-colors">Farmers Near Me</Link></li>
              <li><Link href="/orders" className="hover:text-red-400 transition-colors">My Orders</Link></li>
              <li><Link href="/cart" className="hover:text-red-400 transition-colors">Cart</Link></li>
              <li><Link href="/orders/BET-2026-88192/track" className="hover:text-red-400 transition-colors">Payment & Tracking</Link></li>
              <li><Link href="/contact" className="hover:text-red-400 transition-colors">Contact Module</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase text-white tracking-wider mb-3">Farmer & Admin Portals</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/register" className="hover:text-red-400 transition-colors">Sell Produce as Farmer</Link></li>
              <li><Link href="/farmer/dashboard" className="hover:text-red-400 transition-colors">Farmer Sales Studio</Link></li>
              <li><Link href="/farmer/listings" className="hover:text-red-400 transition-colors">Inventory Management</Link></li>
              <li><Link href="/admin/dashboard" className="hover:text-red-400 transition-colors">Admin Operations & Disputes</Link></li>
              <li><Link href="/login" className="hover:text-red-400 transition-colors">Sign In (Google & Apple)</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase text-white tracking-wider mb-3">Central Customer Desk</h4>
            <p className="text-xs text-stone-400 mb-3">
              All deliveries, packaging, and payments are supervised directly by BetterEat operations:
            </p>
            <div className="bg-stone-900 p-3 rounded-2xl border border-stone-800 text-xs space-y-1">
              <p className="text-stone-300 font-medium">Toll-Free Hotline:</p>
              <p className="text-red-400 font-mono font-bold">+234 (0) 800-BETTEREAT</p>
              <p className="text-stone-400 text-[11px] pt-1">support@bettereat247.store</p>
            </div>
          </div>
        </div>

        <div className="border-t border-stone-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500">
          <p>© 2026 BetterEat24/7 (BetterEat247.store). All rights reserved.</p>
          <div className="flex items-center gap-1 mt-2 sm:mt-0">
            <span>Fresh Agriculture • Fair Farmer Margins</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
          </div>
        </div>
      </div>
    </footer>
  );
}
