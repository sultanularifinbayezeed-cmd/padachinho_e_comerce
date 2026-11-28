"use client";

import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useCart } from "@/app/context/CartContext";

export default function ToastNotification() {
  const { toast, hideToast } = useCart();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-teal-500 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />,
    info: <Info className="w-5 h-5 text-sky-500 shrink-0" />,
  };

  const borderColors = {
    success: "border-teal-500/30 bg-white shadow-xl shadow-teal-950/10",
    error: "border-rose-500/30 bg-white shadow-xl shadow-rose-950/10",
    info: "border-sky-500/30 bg-white shadow-xl shadow-sky-950/10",
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full transition-all duration-300 animate-in fade-in slide-in-from-bottom-5">
      <div
        className={`flex items-center justify-between p-4 rounded-xl border ${borderColors[toast.type]} text-slate-800`}
      >
        <div className="flex items-center gap-3 pr-2">
          {icons[toast.type]}
          <p className="text-sm font-medium leading-snug">{toast.message}</p>
        </div>
        <button
          onClick={hideToast}
          className="text-slate-400 hover:text-slate-700 p-1 rounded-md"
          aria-label="Dismiss message"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
