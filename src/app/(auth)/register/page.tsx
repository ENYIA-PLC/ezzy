"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "@/components/shared/Logo";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { Sprout, Tractor, User, ArrowRight, ShieldCheck, Check } from "lucide-react";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "FARMER" ? "FARMER" : "CUSTOMER";

  const { refreshUser } = useAuth();
  const [role, setRole] = useState<"CUSTOMER" | "FARMER">(initialRole);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  // Farmer specific
  const [farmName, setFarmName] = useState("");
  const [farmAddress, setFarmAddress] = useState("");
  const [state, setState] = useState("Ogun");
  const [city, setCity] = useState("Abeokuta");
  const [farmBio, setFarmBio] = useState("");

  // Customer specific
  const [defaultDeliveryAddress, setDefaultDeliveryAddress] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          fullName,
          email,
          phone,
          password,
          farmName,
          farmAddress,
          state,
          city,
          farmBio,
          defaultDeliveryAddress,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      await refreshUser();
      if (role === "FARMER") {
        router.push("/farmer/dashboard");
      } else {
        router.push("/");
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Registration error";
      setError(errorMsg);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg w-full bg-white rounded-3xl p-8 border border-stone-200 shadow-xl space-y-6">
      <div className="text-center space-y-3">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 className="text-2xl font-black text-stone-900 font-serif">Join BetterEat24/7</h1>
        <p className="text-xs text-stone-500">
          Create an account to buy fresh produce or sell your farm harvest
        </p>
      </div>

      {/* 1-Click Google and Apple Sign Up (Requirement #8) */}
      <OAuthButtons actionText="Sign up with" />

      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-stone-200" />
        <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">or fill in your details</span>
        <div className="flex-1 h-px bg-stone-200" />
      </div>

      {/* Role Toggle */}
      <div className="grid grid-cols-2 gap-3 p-1.5 bg-stone-100 rounded-2xl">
        <button
          type="button"
          onClick={() => setRole("CUSTOMER")}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            role === "CUSTOMER"
              ? "bg-white text-emerald-900 shadow-xs"
              : "text-stone-600 hover:text-stone-900"
          }`}
        >
          <User className="w-4 h-4" />
          Buy Fresh Produce
        </button>
        <button
          type="button"
          onClick={() => setRole("FARMER")}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            role === "FARMER"
              ? "bg-emerald-700 text-white shadow-xs"
              : "text-stone-600 hover:text-stone-900"
          }`}
        >
          <Tractor className="w-4 h-4" />
          Sell as Farmer
        </button>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-xl text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Babatunde Alabi"
              className="w-full px-3.5 py-2 text-xs border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Phone Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+234 801 234 5678"
              className="w-full px-3.5 py-2 text-xs border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="w-full px-3.5 py-2 text-xs border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2 text-xs border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Farmer Specific Inputs */}
        {role === "FARMER" && (
          <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-3">
            <p className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
              <Tractor className="w-3.5 h-3.5 text-emerald-700" />
              Farm Information
            </p>

            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1">Farm / Cooperative Name</label>
              <input
                type="text"
                required
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                placeholder="e.g. Sunshine Agro Haven"
                className="w-full px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">State</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-lg"
                >
                  <option value="Ogun">Ogun State</option>
                  <option value="Oyo">Oyo State</option>
                  <option value="Lagos">Lagos State</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">City / Region</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Abeokuta"
                  className="w-full px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1">Farm Bio / Produce Specialties</label>
              <textarea
                rows={2}
                value={farmBio}
                onChange={(e) => setFarmBio(e.target.value)}
                placeholder="Briefly describe your crops, poultry, or greenhouse setup..."
                className="w-full px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-lg"
              />
            </div>
          </div>
        )}

        {/* Customer Specific Inputs */}
        {role === "CUSTOMER" && (
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Default Delivery Address</label>
            <textarea
              rows={2}
              value={defaultDeliveryAddress}
              onChange={(e) => setDefaultDeliveryAddress(e.target.value)}
              placeholder="Enter street, apartment, or estate address in Lagos, Ogun, or Oyo..."
              className="w-full px-3.5 py-2 text-xs border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-800/20 transition-all disabled:opacity-50 cursor-pointer"
        >
          <span>{loading ? "Creating Account..." : `Register as ${role === "FARMER" ? "Farmer" : "Customer"}`}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="text-center text-xs text-stone-500 pt-2 border-t border-stone-100">
        Already registered?{" "}
        <Link href="/login" className="text-emerald-700 font-bold hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-center text-xs text-stone-400">Loading registration form...</div>}>
        <RegisterForm />
      </Suspense>
    </div>
  );
}
