"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  X,
  Footprints,
  ArrowRight,
  Gift,
  CheckCircle2,
} from "lucide-react";
import SocialLoginButtons from "./SocialLoginButtons";

export default function AuthPromptNotification() {
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // 1. Check if user already dismissed the prompt for this session
    const isDismissed = sessionStorage.getItem("padachinho_auth_prompt_dismissed");
    if (isDismissed === "true") {
      return;
    }

    // 2. Check if user is already logged in
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) {
          setIsLoggedIn(true);
        } else {
          // Unlogged user - display prompt after a smooth 1.2s delay
          const timer = setTimeout(() => {
            setIsVisible(true);
          }, 1200);
          return () => clearTimeout(timer);
        }
      })
      .catch(() => {
        // If request fails, still show unlogged welcome
        const timer = setTimeout(() => {
          setIsVisible(true);
        }, 1500);
        return () => clearTimeout(timer);
      });
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem("padachinho_auth_prompt_dismissed", "true");
  };

  const handleSocialSuccess = () => {
    setIsVisible(false);
    sessionStorage.setItem("padachinho_auth_prompt_dismissed", "true");
    router.refresh();
  };

  if (!isVisible || isLoggedIn) {
    return null;
  }

  return (
    <aside
      aria-label="Welcome and Sign In Prompt"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 max-w-sm sm:max-w-md w-[calc(100vw-2rem)] bg-slate-950 text-white rounded-3xl p-5 sm:p-6 shadow-2xl border border-teal-500/30 animate-in slide-in-from-bottom-6 fade-in duration-500"
    >
      {/* Glow highlight */}
      <div className="absolute top-0 right-1/4 w-32 h-32 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Close button */}
      <button
        type="button"
        onClick={handleDismiss}
        className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition cursor-pointer"
        aria-label="Dismiss sign-in notification"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-start gap-3.5">
        {/* Brand Icon Badge */}
        <div className="w-11 h-11 rounded-2xl bg-teal-500 text-slate-950 flex items-center justify-center shrink-0 shadow-lg shadow-teal-500/20">
          <Gift className="w-6 h-6 stroke-[2.2]" />
        </div>

        <div className="space-y-1 pr-4">
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-teal-400/10 border border-teal-400/20 text-teal-300 text-[10px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3 h-3" />
            <span>Special Welcome Offer</span>
          </div>
          <h3 className="text-sm sm:text-base font-black text-white tracking-tight">
            Welcome to Padachinho!
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Sign in to unlock <strong className="text-teal-300">10% OFF</strong> your first order with coupon code <code className="bg-slate-800 px-1.5 py-0.5 rounded text-teal-300 font-mono font-bold">PADACHINHO10</code>, save your wishlist, and track your parcel.
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2.5">
        {/* Quick Social Login (Google / Facebook) */}
        <SocialLoginButtons onSuccess={handleSocialSuccess} redirectTo="/account" />

        <div className="flex items-center gap-2 pt-1">
          <Link
            href="/login"
            onClick={handleDismiss}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs text-center transition flex items-center justify-center gap-1.5"
          >
            <span>Sign In / Register</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={handleDismiss}
            className="px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 transition"
          >
            Maybe later
          </button>
        </div>
      </div>
    </aside>
  );
}
