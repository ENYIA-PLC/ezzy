"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Loader2 } from "lucide-react";

export function OAuthButtons({ actionText = "Continue with" }: { actionText?: string }) {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [loadingProvider, setLoadingProvider] = useState<"google" | "apple" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleOAuth = async (provider: "google" | "apple") => {
    setLoadingProvider(provider);
    setError(null);

    try {
      const res = await fetch("/api/auth/oauth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          email: `${provider}.user@bettereat247.store`,
          name: provider === "google" ? "Google User" : "Apple ID User",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "OAuth login failed");
      }

      await refreshUser();
      router.push("/");
      router.refresh();
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "OAuth error";
      setError(errorMsg);
      setLoadingProvider(null);
    }
  };

  return (
    <div className="space-y-3">
      {error && (
        <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-xl text-center">
          {error}
        </div>
      )}

      {/* Google Button */}
      <button
        type="button"
        disabled={!!loadingProvider}
        onClick={() => handleOAuth("google")}
        className="w-full flex items-center justify-center gap-3 py-2.5 px-4 bg-white hover:bg-stone-50 text-stone-700 font-semibold border border-stone-300 rounded-xl text-xs transition-all shadow-xs active:scale-98 disabled:opacity-50 cursor-pointer"
      >
        {loadingProvider === "google" ? (
          <Loader2 className="w-4 h-4 animate-spin text-stone-500" />
        ) : (
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
            />
          </svg>
        )}
        <span>{actionText} Google</span>
      </button>

      {/* Apple Button */}
      <button
        type="button"
        disabled={!!loadingProvider}
        onClick={() => handleOAuth("apple")}
        className="w-full flex items-center justify-center gap-3 py-2.5 px-4 bg-stone-900 hover:bg-black text-white font-semibold rounded-xl text-xs transition-all shadow-xs active:scale-98 disabled:opacity-50 cursor-pointer"
      >
        {loadingProvider === "apple" ? (
          <Loader2 className="w-4 h-4 animate-spin text-white" />
        ) : (
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 1.01-2.87-.93.04-2.02.62-2.66 1.37-.56.64-1.04 1.7-1.01 2.76 1.04.08 2.06-.51 2.66-1.26z" />
          </svg>
        )}
        <span>{actionText} Apple</span>
      </button>
    </div>
  );
}
