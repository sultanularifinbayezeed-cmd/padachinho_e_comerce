"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  X,
  RotateCcw,
  Sparkles,
  Flame,
  Star,
  Heart,
} from "lucide-react";
import { getAllProducts } from "@/app/data/products";
import ProductCard from "@/components/ProductCard";
import { useCart } from "@/app/context/CartContext";

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { wishlist } = useCart();
  const [allProducts, setAllProducts] = useState(() => getAllProducts());

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.products) && data.products.length > 0) {
          setAllProducts(data.products);
        }
      })
      .catch(() => {});
  }, []);

  // Filter states
  const urlCategory = searchParams.get("category");
  const urlQ = searchParams.get("q");
  const urlFilter = searchParams.get("filter");

  const [category, setCategory] = useState<string>(urlCategory || "all");
  const [searchTerm, setSearchTerm] = useState<string>(urlQ || "");
  const [activeFilter, setActiveFilter] = useState<string>(urlFilter || "");
  const [sortBy, setSortBy] = useState<string>("featured");
  const [priceRange, setPriceRange] = useState<string>("all");
  const [visibleCount, setVisibleCount] = useState<number>(50);

  // Sync state when the URL-driven filters change (e.g. navigating between
  // "Shop All" and a category). Adjusting state during render is React's
  // recommended alternative to mirroring props into state inside an effect.
  const [prevUrlFilters, setPrevUrlFilters] = useState({
    category: urlCategory,
    q: urlQ,
    filter: urlFilter,
  });
  if (
    prevUrlFilters.category !== urlCategory ||
    prevUrlFilters.q !== urlQ ||
    prevUrlFilters.filter !== urlFilter
  ) {
    setPrevUrlFilters({ category: urlCategory, q: urlQ, filter: urlFilter });
    setCategory(urlCategory || "all");
    setSearchTerm(urlQ || "");
    setActiveFilter(urlFilter || "");
  }

  // Dynamically derive all available categories
  const categories = useMemo(() => {
    const defaultCats = ["High Tops", "Low Tops", "Slip-ons"];
    const found = allProducts.map((p) => p.category).filter(Boolean);
    const unique = Array.from(new Set([...defaultCats, ...found]));
    return [
      { label: "All Shoes", value: "all" },
      ...unique.map((cat) => ({ label: cat, value: cat })),
    ];
  }, [allProducts]);

  // Price ranges
  const priceRanges = [
    { label: "All Prices", value: "all" },
    { label: "Under ৳1,500", value: "under-1500" },
    { label: "৳1,500 - ৳1,600", value: "1500-1600" },
    { label: "Over ৳1,600", value: "over-1600" },
  ];

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      // 1. Search filter
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesName = (product.name || "").toLowerCase().includes(query);
        const matchesDesc = (product.description || "").toLowerCase().includes(query);
        const matchesCategory = (product.category || "").toLowerCase().includes(query);
        const matchesMaterial = (product.material || "").toLowerCase().includes(query);
        if (!matchesName && !matchesDesc && !matchesCategory && !matchesMaterial) {
          return false;
        }
      }

      // 2. Category filter (case-insensitive & whitespace-flexible)
      if (category && category !== "all") {
        const normCat = category.toLowerCase().replace(/[\s-_]/g, "");
        const prodCat = (product.category || "").toLowerCase().replace(/[\s-_]/g, "");
        if (prodCat !== normCat) {
          return false;
        }
      }

      // 3. Special filter tag
      if (activeFilter === "deals" && !product.isFlashDeal) return false;
      if (activeFilter === "bestseller" && !product.isBestSeller) return false;
      if (activeFilter === "new" && !product.isNewArrival) return false;
      if (activeFilter === "wishlist" && !wishlist.includes(product.id)) return false;

      // 4. Price range filter
      if (priceRange === "under-1500" && product.price >= 1500) return false;
      if (
        priceRange === "1500-1600" &&
        (product.price < 1500 || product.price > 1600)
      ) {
        return false;
      }
      if (priceRange === "over-1600" && product.price <= 1600) return false;

      return true;
    });
  }, [allProducts, category, searchTerm, activeFilter, priceRange, wishlist]);

  // Sort logic
  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];
    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "newest") {
      list.sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
    }
    return list;
  }, [filteredProducts, sortBy]);

  const displayedProducts = sortedProducts.slice(0, visibleCount);

  const resetAllFilters = () => {
    setCategory("all");
    setSearchTerm("");
    setActiveFilter("");
    setPriceRange("all");
    setSortBy("featured");
    router.replace("/shop");
  };

  const hasActiveFilters =
    category !== "all" ||
    searchTerm.trim() !== "" ||
    activeFilter !== "" ||
    priceRange !== "all" ||
    sortBy !== "featured";

  return (
    <main className="min-h-screen bg-slate-50 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Breadcrumb & Title */}
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-teal-700">
            PADACHINHO FOOTWEAR CATALOG
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2">
            <div>
              <h1 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
                {activeFilter === "wishlist"
                  ? "Saved Wishlist"
                  : activeFilter === "deals"
                  ? "Flash Deals & Promotions"
                  : category !== "all"
                  ? `${category} Collection`
                  : "Find Your Perfect Pair"}
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Authentic canvas sneakers engineered for all-day comfort on Bangladeshi streets.
              </p>
            </div>

            {/* Quick stats badge */}
            <div className="text-xs text-slate-500 font-medium bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-xs self-start sm:self-auto">
              Showing <strong className="text-slate-900">{displayedProducts.length}</strong> of{" "}
              <strong className="text-slate-900">{sortedProducts.length}</strong> items
            </div>
          </div>
        </div>

        {/* Search & Main Filter Controls Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-sm mb-8 space-y-4">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search by name, model, canvas style..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Sort & Filter Toggles */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Sort Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
                  Sort:
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="featured">Featured & Popular</option>
                  <option value="price-asc">Price: Low to High (৳)</option>
                  <option value="price-desc">Price: High to Low (৳)</option>
                  <option value="newest">Newest Drops</option>
                  <option value="rating">Highest Rated ★</option>
                </select>
              </div>

              {/* Price Range Dropdown */}
              <select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {priceRanges.map((pr) => (
                  <option key={pr.value} value={pr.value}>
                    {pr.label}
                  </option>
                ))}
              </select>

              {/* Reset button */}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl border border-rose-200 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Pills & Quick Tags */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            {/* Categories */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
                Category:
              </span>
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                    category === cat.value
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Quick Preset Tags */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setActiveFilter(activeFilter === "deals" ? "" : "deals")
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  activeFilter === "deals"
                    ? "bg-rose-600 text-white shadow-xs"
                    : "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200"
                }`}
              >
                <Flame className="w-3.5 h-3.5 fill-current" />
                <span>Flash Deals</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveFilter(
                    activeFilter === "bestseller" ? "" : "bestseller"
                  )
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  activeFilter === "bestseller"
                    ? "bg-teal-700 text-white shadow-xs"
                    : "bg-teal-50 text-teal-800 hover:bg-teal-100 border border-teal-200"
                }`}
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>Best Sellers</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveFilter(activeFilter === "new" ? "" : "new")
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  activeFilter === "new"
                    ? "bg-sky-600 text-white shadow-xs"
                    : "bg-sky-50 text-sky-800 hover:bg-sky-100 border border-sky-200"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>New Drops</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveFilter(
                    activeFilter === "wishlist" ? "" : "wishlist"
                  )
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  activeFilter === "wishlist"
                    ? "bg-rose-500 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Heart className="w-3.5 h-3.5 fill-current" />
                <span>Saved ({wishlist.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Product Grid or Empty State */}
        {sortedProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 max-w-lg mx-auto my-12 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              No matching footwear found
            </h2>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              We couldn't find any shoes matching your specific filter criteria. Try clearing search keywords or switching categories.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-6 px-6 py-3 rounded-xl bg-slate-900 hover:bg-teal-700 text-white text-xs font-bold transition"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {displayedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Load More Pagination Simulation */}
            {visibleCount < sortedProducts.length && (
              <div className="text-center mt-12">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 4)}
                  className="px-8 py-3.5 rounded-xl bg-white border border-slate-300 hover:border-slate-900 text-slate-900 font-bold text-sm shadow-sm transition"
                >
                  Load More Products ({sortedProducts.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default function Shop() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-600" />
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}