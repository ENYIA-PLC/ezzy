import React from "react";
import Link from "next/link";

interface LogoProps {
  className?: string;
  isLight?: boolean;
}

export function Logo({ className = "", isLight = false }: LogoProps) {
  return (
    <Link href="/" className={`inline-flex items-center gap-3 group select-none ${className}`}>
      {/* Brand Icon Emblem */}
      <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-red-600 via-orange-500 to-green-600 p-0.5 shadow-md shadow-red-500/20 group-hover:scale-105 transition-all duration-300">
        <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center relative overflow-hidden">
          {/* Subtle decorative background gradient */}
          <div className="absolute inset-0 bg-gradient-to-tr from-red-50 via-white to-green-50 opacity-80" />

          <svg
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-7 h-7 relative z-10"
          >
            {/* Fresh Green Crop Leaf */}
            <path
              d="M12 28C12 28 14 18 22 13C22 13 23 21 16 26C14 27.5 12 28 12 28Z"
              fill="#16A34A"
            />
            {/* Red Ripe Produce Swoosh / Delivery Arrow */}
            <path
              d="M26 12C26 12 28 22 19 28C22 28.5 27 27 29 23C31 19 29 14 26 12Z"
              fill="#DC2626"
            />
            {/* Orange Sunlight / Speed Dot */}
            <circle cx="21" cy="19" r="3.5" fill="#F97316" />
            <path
              d="M19 27L22 30"
              stroke="#EA580C"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Brand Text */}
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5 leading-none">
          <span
            className={`font-black text-2xl tracking-tight font-serif ${
              isLight ? "text-white" : "text-stone-950"
            }`}
          >
            Better<span className="text-red-600">Eat</span>
          </span>
          <span className="bg-gradient-to-r from-orange-500 to-red-600 text-white text-[11px] font-black px-1.5 py-0.5 rounded-md shadow-xs tracking-wide">
            24/7
          </span>
        </div>
        <span
          className={`text-[10px] tracking-wider font-bold mt-1 uppercase ${
            isLight ? "text-emerald-400" : "text-emerald-700"
          }`}
        >
          Farm-to-Door • BetterEat247.store
        </span>
      </div>
    </Link>
  );
}
