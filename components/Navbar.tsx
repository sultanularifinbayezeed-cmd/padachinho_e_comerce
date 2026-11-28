"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  X,
  Footprints,
  Phone,
  Flame,
  ArrowRight,
  Sparkles,
  User,
} from "lucide-react";
import { useCart } from "@/app/context/CartContext";

// Client-only flag used to avoid a hydration mismatch for cart/wishlist counts
// (which are restored from localStorage after mount). The server snapshot is
// false so the first client render matches the server; the client snapshot is
// true once hydration completes.
const subscribeNoop = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems, wishlist } = useCart();
  const hasMounted = useSyncExternalStore(
    subscribeNoop,
    getClientSnapshot,
    getServerSnapshot
  );

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);



  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowSearchModal(false);
      setMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop All", href: "/shop" },
    { name: "High Tops", href: "/shop?category=High+Tops" },
    { name: "Low Tops", href: "/shop?category=Low+Tops" },
    { name: "New Drops", href: "/shop?filter=new", badge: "NEW" },
    { name: "Best Sellers", href: "/shop?filter=bestseller" },
    { name: "Flash Deals", href: "/shop?filter=deals", highlight: true },
    { name: "Track Order", href: "/track-order" },
  ];

  return (
    <header
      className={`sticky top-0 z-40 bg-white transition-all duration-200 ${
        isScrolled
          ? "shadow-md border-b border-slate-200/80"
          : "border-b border-slate-200"
      }`}
    >
      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Left: Mobile hamburger & Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-100 transition"
              aria-label="Open navigation menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-teal-400 flex items-center justify-center shadow-sm group-hover:bg-slate-800 transition">
                <Footprints className="w-6 h-6 transform -rotate-12 group-hover:scale-110 transition-transform" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl sm:text-2xl font-black tracking-widest text-slate-950 uppercase">
                  PADACHINHO
                </span>
                <span className="text-[10px] tracking-[0.25em] text-slate-500 uppercase -mt-1 font-medium hidden sm:block">
                  Every Step Has A Story
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Desktop Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-6">
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <input
                type="text"
                placeholder="Search sneakers, canvas high top, black low..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-full py-2.5 pl-11 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:bg-white transition"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              {searchQuery && (
                <button
                  type="submit"
                  className="absolute right-2 top-2 px-3 py-1 bg-slate-900 text-white rounded-full text-xs font-medium hover:bg-teal-600 transition"
                >
                  Search
                </button>
              )}
            </form>
          </div>

          {/* Right: Actions (Hotline, Wishlist, Cart) */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Mobile Search Toggle */}
            <button
              type="button"
              onClick={() => setShowSearchModal(!showSearchModal)}
              className="md:hidden p-2 text-slate-700 hover:text-slate-950 hover:bg-slate-100 rounded-full transition"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Support hotline (desktop) */}
            <a
              href="tel:+8801628376836"
              className="hidden xl:flex items-center gap-2 text-xs text-slate-600 hover:text-slate-900 border-r border-slate-200 pr-4"
            >
              <div className="w-7 h-7 rounded-full bg-teal-50 flex items-center justify-center text-teal-600">
                <Phone className="w-3.5 h-3.5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] text-slate-400 uppercase tracking-wider">Help Desk</p>
                <p className="font-semibold text-slate-800">01628-376836</p>
              </div>
            </a>

            {/* Customer Account Link */}
            <Link
              href="/account"
              className="p-2.5 text-slate-700 hover:text-teal-600 hover:bg-slate-100 rounded-full transition flex items-center justify-center"
              aria-label="My Account"
              title="My Account"
            >
              <User className="w-5 h-5" />
            </Link>

            {/* Wishlist Link */}
            <Link
              href="/shop?filter=wishlist"
              className="relative p-2.5 text-slate-700 hover:text-red-500 hover:bg-slate-100 rounded-full transition flex items-center justify-center"
              aria-label="Wishlist"
              title="View Wishlist"
            >
              <Heart className="w-5 h-5" />
              {hasMounted && wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[11px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart Link with Count */}
            <Link
              href="/cart"
              className="flex items-center gap-2.5 bg-slate-900 hover:bg-teal-700 text-white px-4 py-2.5 rounded-full transition duration-150 shadow-sm"
              aria-label="Shopping Cart"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4" />
                {hasMounted && totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-teal-400 text-slate-950 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow">
                    {totalItems}
                  </span>
                )}
              </div>
              <span className="text-xs font-semibold tracking-wide hidden sm:inline">
                Bag
              </span>
              {hasMounted && totalItems > 0 && (
                <span className="hidden sm:inline bg-slate-800 text-teal-300 text-xs px-2 py-0.5 rounded-full font-bold">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile Search Input Drawer (Dropdown) */}
        {showSearchModal && (
          <div className="md:hidden py-3 border-t border-slate-100">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                autoFocus
                placeholder="Search sneakers, canvas shoes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
            </form>
          </div>
        )}

        {/* Category Navigation Bar (Desktop) */}
        <nav aria-label="Main Navigation" className="hidden lg:flex items-center justify-between border-t border-slate-100 py-3 text-sm font-medium">
          <div className="flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center gap-1.5 transition-colors relative py-1 ${
                    link.highlight
                      ? "text-rose-600 font-semibold hover:text-rose-700"
                      : isActive
                      ? "text-teal-600 font-semibold"
                      : "text-slate-700 hover:text-slate-950"
                  }`}
                >
                  {link.highlight && <Flame className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" />}
                  <span>{link.name}</span>
                  {link.badge && (
                    <span className="text-[9px] bg-teal-100 text-teal-800 font-black px-1.5 py-0.2 rounded uppercase tracking-wider">
                      {link.badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-600 rounded-full" />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
              <Sparkles className="w-3 h-3 text-teal-600" />
              100% Authentic BD Footwear
            </span>
            <span>|</span>
            <Link
              href="/checkout"
              className="text-slate-700 hover:text-teal-600 font-medium inline-flex items-center gap-1"
            >
              Express Checkout
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </nav>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer content */}
          <div className="relative w-full max-w-xs bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between p-5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-slate-900 text-teal-400 flex items-center justify-center">
                    <Footprints className="w-5 h-5 -rotate-12" />
                  </div>
                  <span className="font-bold tracking-widest text-slate-900 text-lg">
                    PADACHINHO
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100"
                  aria-label="Close menu"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Mobile Search */}
              <div className="p-4 border-b border-slate-100">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <input
                    type="text"
                    placeholder="Search footwear..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-full py-2 pl-9 pr-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </form>
              </div>

              {/* Mobile Navigation Links */}
              <div className="py-2 px-3">
                <p className="px-3 pt-2 pb-1 text-[11px] font-semibold text-slate-400 tracking-wider uppercase">
                  Shop Categories
                </p>
                <div className="space-y-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                        link.highlight
                          ? "text-rose-600 bg-rose-50/50 hover:bg-rose-50"
                          : "text-slate-800 hover:bg-slate-100"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {link.highlight && <Flame className="w-4 h-4 text-rose-500" />}
                        {link.name}
                      </span>
                      {link.badge && (
                        <span className="text-[10px] bg-teal-100 text-teal-800 px-2 py-0.5 rounded font-bold">
                          {link.badge}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 space-y-1">
                  <p className="px-3 pt-1 pb-1 text-[11px] font-semibold text-slate-400 tracking-wider uppercase">
                    Account & Order
                  </p>
                  <Link
                    href="/cart"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-slate-800 hover:bg-slate-100 font-medium"
                  >
                    <span className="flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-slate-500" />
                      Shopping Bag
                    </span>
                    {totalItems > 0 && (
                      <span className="bg-teal-600 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                        {totalItems}
                      </span>
                    )}
                  </Link>

                  <Link
                    href="/shop?filter=wishlist"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-slate-800 hover:bg-slate-100 font-medium"
                  >
                    <span className="flex items-center gap-2">
                      <Heart className="w-4 h-4 text-slate-500" />
                      Saved Wishlist
                    </span>
                    {wishlist.length > 0 && (
                      <span className="bg-rose-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                        {wishlist.length}
                      </span>
                    )}
                  </Link>

                  <Link
                    href="/checkout"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-slate-800 hover:bg-slate-100 font-medium"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Mobile Drawer Footer with Hotline */}
            <div className="p-4 border-t border-slate-100 bg-slate-50">
              <p className="text-xs text-slate-500 mb-1">Customer Care & Orders:</p>
              <a
                href="tel:+8801628376836"
                className="flex items-center gap-2 font-bold text-slate-900 text-sm hover:text-teal-600"
              >
                <Phone className="w-4 h-4 text-teal-600" />
                +880 1628-376836
              </a>
              <p className="text-[11px] text-slate-400 mt-2">
                Every Step Has A Story · Dhaka, Bangladesh
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
