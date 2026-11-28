import React from "react";
import Link from "next/link";
import { Truck, RotateCcw, Phone, Sparkles } from "lucide-react";

export default function AnnouncementBar() {
  return (
    <aside aria-label="Store Announcements" className="bg-slate-900 text-slate-100 text-xs py-2 px-4 border-b border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <span className="inline-flex items-center gap-1.5 font-medium text-teal-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Seasonal Drop: Use code <strong className="text-white bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">PADACHINHO10</strong> for 10% off</span>
          </span>
          <span className="hidden md:inline-flex items-center gap-1.5 text-slate-300">
            <Truck className="w-3.5 h-3.5 text-teal-400" />
            <span>Free Delivery Nationwide on Orders Over ৳3,000</span>
          </span>
        </div>

        <div className="flex items-center gap-4 text-slate-300">
          <span className="hidden lg:inline-flex items-center gap-1">
            <RotateCcw className="w-3 h-3 text-teal-400" />
            <span>7-Day Easy Exchange</span>
          </span>
          <span className="text-slate-600 hidden lg:inline">|</span>
          <a
            href="tel:+8801628376836"
            className="inline-flex items-center gap-1 hover:text-white transition-colors"
          >
            <Phone className="w-3 h-3 text-teal-400" />
            <span>Hotline: +880 1628-376836</span>
          </a>
          <span className="text-slate-600">|</span>
          <Link href="/shop" className="text-teal-400 hover:text-teal-300 font-semibold underline underline-offset-2">
            Shop Deals
          </Link>
        </div>
      </div>
    </aside>
  );
}
