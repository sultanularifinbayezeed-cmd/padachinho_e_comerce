import React from "react";
import Link from "next/link";
import {
  Footprints,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-12 border-t border-slate-900 mt-auto">
      {/* Value Badges Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-6 rounded-2xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Nationwide Delivery</h4>
              <p className="text-xs text-slate-400 mt-0.5">Dhaka in 24-48h, Outside in 2-4 days</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Cash on Delivery</h4>
              <p className="text-xs text-slate-400 mt-0.5">Pay after receiving in all 64 districts</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center shrink-0">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">7-Day Easy Exchange</h4>
              <p className="text-xs text-slate-400 mt-0.5">Hassle-free size & style replacement</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Dedicated Support</h4>
              <p className="text-xs text-slate-400 mt-0.5">Call or WhatsApp: +880 1628-376836</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-900">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-teal-600 text-slate-950 flex items-center justify-center shadow">
                <Footprints className="w-6 h-6 -rotate-12" />
              </div>
              <div>
                <span className="text-2xl font-black tracking-widest text-white uppercase">
                  PADACHINHO
                </span>
                <p className="text-[10px] tracking-[0.25em] text-teal-400 uppercase font-medium">
                  Every Step Has A Story
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Padachinho is an authentic Bangladeshi footwear and lifestyle brand engineered for urban street style, daily comfort, and unmatched durability. Proudly serving shoe lovers across Bangladesh.
            </p>

            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Order Helpline:
              </p>
              <a
                href="tel:+8801628376836"
                className="text-lg font-bold text-white hover:text-teal-400 transition flex items-center gap-2"
              >
                <Phone className="w-4 h-4 text-teal-400" />
                +880 1628-376836
              </a>
              <p className="text-xs text-slate-500 mt-1">Available 10:00 AM – 10:00 PM (Daily)</p>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Explore Collections
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/shop" className="text-slate-400 hover:text-white transition">
                  All Footwear
                </Link>
              </li>
              <li>
                <Link href="/shop?category=High+Tops" className="text-slate-400 hover:text-white transition">
                  High Top Canvas
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Low+Tops" className="text-slate-400 hover:text-white transition">
                  Low Top Sneakers
                </Link>
              </li>
              <li>
                <Link href="/shop?filter=new" className="text-slate-400 hover:text-white transition">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/shop?filter=bestseller" className="text-slate-400 hover:text-white transition">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link href="/shop?filter=deals" className="text-rose-400 hover:text-rose-300 transition font-medium">
                  Flash Deals (Up to 25% Off)
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Customer Care
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/track-order" className="text-teal-400 hover:text-teal-300 font-bold transition">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="text-slate-400 hover:text-white transition">
                  Shipping & Delivery (৳70/৳130)
                </Link>
              </li>
              <li>
                <Link href="/returns" className="text-slate-400 hover:text-white transition">
                  7-Day Size Exchange Policy
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-slate-400 hover:text-white transition">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-400 hover:text-white transition">
                  Contact Customer Desk
                </Link>
              </li>
              <li>
                <Link href="/account" className="text-slate-400 hover:text-white transition">
                  My Customer Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Dhaka Office & Hub
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span>Sector 11, Uttara / Mirpur 12, Dhaka-1230, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-teal-400 shrink-0" />
                <a href="mailto:info@padachinho.com" className="hover:text-white transition">
                  info@padachinho.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-teal-400 shrink-0" />
                <span>+880 1628-376836</span>
              </li>
            </ul>

            <div className="mt-6 pt-4 border-t border-slate-900">
              <p className="text-xs text-slate-400 mb-2 font-medium">Payment Accepted:</p>
              <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                <span className="px-2 py-1 rounded bg-slate-800 text-teal-300 border border-slate-700">Cash on Delivery</span>
                <span className="px-2 py-1 rounded bg-slate-800 text-pink-300 border border-slate-700">bKash</span>
                <span className="px-2 py-1 rounded bg-slate-800 text-amber-300 border border-slate-700">Nagad</span>
                <span className="px-2 py-1 rounded bg-slate-800 text-blue-300 border border-slate-700">Cards</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © 2026 <strong className="text-slate-300 font-semibold">PADACHINHO FOOTWEAR</strong>. All rights reserved. Made for Bangladesh.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/privacy" className="hover:text-slate-300 transition">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-slate-300 transition">Terms of Service</Link>
            <Link href="/returns" className="hover:text-slate-300 transition">Exchange Guidelines</Link>
            <Link href="/admin" className="text-teal-400 hover:text-teal-300 font-bold transition">
              Admin Console
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
