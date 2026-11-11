"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "@/components/shared/Logo";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { Lock, Mail, ArrowRight, Tractor, ShieldCheck, User } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await login(email, password);
    if (!res.success) {
      setError(res.error || "Login failed");
      setLoading(false);
    } else {
      router.push("/");
      router.refresh();
    }
  };

  const autofillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-stone-200 shadow-xl space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <Logo />
          </div>
          <h1 className="text-2xl font-black text-stone-900 font-serif">Welcome Back</h1>
          <p className="text-xs text-stone-500">
            Sign in to access your orders, farm produce & live tracking
          </p>
        </div>

        {/* 1-Click Google and Apple Sign In (Requirement #8) */}
        <OAuthButtons actionText="Sign in with" />

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-stone-200" />
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">or email & password</span>
          <div className="flex-1 h-px bg-stone-200" />
        </div>

        {/* Demo Fast Logins for Testing */}
        <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200 space-y-2">
          <p className="text-[11px] font-bold text-stone-500 uppercase tracking-wider text-center">
            ⚡ Quick Test Autofill (Click to populate)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => autofillDemo("farmer.chidubem@bettereat247.store", "Password@123")}
              className="px-2 py-1.5 bg-white border border-stone-200 text-stone-700 hover:border-emerald-500 hover:text-emerald-800 rounded-xl text-[11px] font-semibold transition-all flex flex-col items-center gap-0.5"
            >
              <Tractor className="w-3.5 h-3.5 text-emerald-600" />
              Farmer
            </button>
            <button
              type="button"
              onClick={() => autofillDemo("adaeze.customer@bettereat247.store", "Password@123")}
              className="px-2 py-1.5 bg-white border border-stone-200 text-stone-700 hover:border-emerald-500 hover:text-emerald-800 rounded-xl text-[11px] font-semibold transition-all flex flex-col items-center gap-0.5"
            >
              <User className="w-3.5 h-3.5 text-blue-600" />
              Customer
            </button>
            <button
              type="button"
              onClick={() => autofillDemo("admin@bettereat247.store", "Admin@12345")}
              className="px-2 py-1.5 bg-white border border-stone-200 text-stone-700 hover:border-purple-500 hover:text-purple-800 rounded-xl text-[11px] font-semibold transition-all flex flex-col items-center gap-0.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
              Admin
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-xl text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-stone-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-stone-900"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-800/20 transition-all disabled:opacity-50"
          >
            <span>{loading ? "Signing in..." : "Sign In to BetterEat"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-stone-500 pt-2 border-t border-stone-100">
          Don't have an account?{" "}
          <Link href="/register" className="text-emerald-700 font-bold hover:underline">
            Register as Farmer or Customer
          </Link>
        </div>
      </div>
    </div>
  );
}
