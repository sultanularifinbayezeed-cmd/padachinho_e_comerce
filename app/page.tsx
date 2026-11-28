"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  Flame,
  Star,
  CheckCircle,
  Clock,
} from "lucide-react";
import { getAllProducts } from "@/app/data/products";
import ProductCard from "@/components/ProductCard";
import { useCart } from "@/app/context/CartContext";

export default function Home() {
  const { showToast } = useCart();
  const [newsletterEmail, setNewsletterEmail] = useState("");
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

  const flashDeals = useMemo(
    () => allProducts.filter((p) => p.isFlashDeal || p.discountPercent > 0),
    [allProducts]
  );
  const bestSellers = useMemo(
    () => allProducts.filter((p) => p.isBestSeller),
    [allProducts]
  );
  const newArrivals = useMemo(
    () => allProducts.filter((p) => p.isNewArrival),
    [allProducts]
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 overflow-hidden">
      {/* 1. HERO BANNER */}
      <section className="relative bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-white pt-10 pb-20 sm:pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-teal-500/10 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute top-1/2 right-10 w-[300px] h-[300px] bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center relative z-10">
          {/* Left Hero Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/80 text-teal-300 text-xs font-semibold backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
              <span>FRESH DROP 2026 · URBAN CANVAS COLLECTION</span>
            </div>

            <h1 className="text-4xl sm:text-6xl xl:text-7xl font-black tracking-tight leading-[1.08] text-white">
              Every Step <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-teal-100 to-sky-300">
                Has A Story.
              </span>
            </h1>

            <p className="text-slate-300 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Engineered for Bangladeshi streets with heavy-duty 12oz breathable cotton canvas, dual-density memory foam insole, and non-slip vulcanized rubber. Walk with effortless confidence.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-2">
              <Link
                href="/shop"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-sm sm:text-base transition-all duration-200 shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2 group"
              >
                <span>Explore Collection</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/shop?filter=deals"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-white font-bold text-sm sm:text-base border border-slate-700 transition flex items-center justify-center gap-2"
              >
                <Flame className="w-4 h-4 text-rose-400 fill-rose-400" />
                <span>View Flash Deals</span>
              </Link>
            </div>

            {/* Mini Trust Highlights */}
            <div className="pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-3 text-center sm:text-left">
              <div>
                <p className="text-lg sm:text-2xl font-black text-white">৳1,390+</p>
                <p className="text-[11px] sm:text-xs text-slate-400">Honest BD Pricing</p>
              </div>
              <div className="border-x border-slate-800 px-2 sm:px-4">
                <p className="text-lg sm:text-2xl font-black text-teal-400">64</p>
                <p className="text-[11px] sm:text-xs text-slate-400">Districts Cash On Del.</p>
              </div>
              <div>
                <p className="text-lg sm:text-2xl font-black text-white">7 Days</p>
                <p className="text-[11px] sm:text-xs text-slate-400">Hassle-Free Exchange</p>
              </div>
            </div>
          </div>

          {/* Right Hero Visual */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div className="relative w-full max-w-lg aspect-square sm:aspect-[4/3] lg:aspect-square flex items-center justify-center">
              {/* Circular backing plate */}
              <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-teal-500/20 via-slate-800/40 to-transparent border border-teal-500/20 animate-pulse duration-1000" />

              <div className="relative w-full h-full p-4 flex items-center justify-center">
                <Image
                  src="/shosewhitehigh.png"
                  alt="Padachinho Classic Canvas High Top Sneaker"
                  width={600}
                  height={600}
                  priority
                  className="object-contain filter drop-shadow-[0_20px_40px_rgba(0,0,0,0.8)] transform -rotate-6 hover:rotate-0 hover:scale-105 transition-all duration-700"
                />
              </div>

              {/* Floating Product Tag */}
              <div className="absolute bottom-4 left-4 sm:left-6 bg-slate-900/90 backdrop-blur-md border border-slate-700 p-3.5 rounded-2xl shadow-2xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center font-bold">
                  ★ 4.9
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Classic High Top Edition</h4>
                  <p className="text-[11px] text-teal-400 font-semibold">Special Offer: ৳1,590</p>
                </div>
                <Link
                  href="/product/1"
                  className="ml-2 px-3 py-1.5 rounded-lg bg-teal-500 text-slate-950 font-bold text-xs hover:bg-teal-400 transition"
                >
                  Buy
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORY CARDS STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              title: "High Tops",
              desc: "Ankle Support & Classic Vibe",
              image: "/shosewhitehigh.png",
              href: "/shop?category=High+Tops",
              badge: "Popular",
            },
            {
              title: "Low Tops",
              desc: "Effortless Daily Movement",
              image: "/shoseblacklow.jpg",
              href: "/shop?category=Low+Tops",
              badge: "Essential",
            },
            {
              title: "Midnight Stealth",
              desc: "Triple Black All-Day Edge",
              image: "/shose4.png",
              href: "/shop?q=Black",
              badge: "Hot",
            },
            {
              title: "Heritage Maroon",
              desc: "Vintage Contrast Silhouette",
              image: "/meroonhigh.jpg",
              href: "/shop?q=Maroon",
              badge: "Limited",
            },
          ].map((cat) => (
            <Link
              key={cat.title}
              href={cat.href}
              className="group bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm hover:shadow-xl hover:border-teal-500/40 transition-all duration-300 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                  {cat.badge}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-1 transition-all" />
              </div>

              <div className="relative h-28 sm:h-32 my-2 flex items-center justify-center">
                <Image
                  src={cat.image}
                  alt={cat.title}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-contain transform group-hover:scale-110 transition-transform duration-300"
                />
              </div>

              <div>
                <h3 className="font-bold text-slate-900 group-hover:text-teal-700 transition text-sm sm:text-base">
                  {cat.title}
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                  {cat.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. FLASH DEALS / TRENDING OFFERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-rose-600 uppercase tracking-widest mb-1">
              <Flame className="w-4 h-4 fill-rose-600 animate-pulse" />
              <span>Limited Stock Drops</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Flash Deals & Offers
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Special promotional prices for shoe enthusiasts across Bangladesh.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
              <Clock className="w-3.5 h-3.5" />
              <span>Sale Active</span>
            </div>
            <Link
              href="/shop?filter=deals"
              className="text-xs sm:text-sm font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1 group"
            >
              <span>See All Deals</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {flashDeals.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. PROMOTIONAL FEATURE BANNER: CRAFTSMANSHIP & COMFORT */}
      <section className="bg-slate-900 text-white py-16 px-4 sm:px-6 lg:px-8 my-8 relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="text-teal-400 text-xs font-bold tracking-widest uppercase">
              The Padachinho Standard
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
              Built For Dhaka Pavements, <br />
              Styled For Modern Life.
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Every pair of Padachinho canvas shoes undergoes vulcanization heat bonding to ensure the sole never splits or separates during rough monsoons or heavy daily wear.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-white">12oz Heavy Canvas</h4>
                  <p className="text-xs text-slate-400">Naturally breathable weave that stays fresh.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-white">Dual-Density Memory Foam</h4>
                  <p className="text-xs text-slate-400">Soft shock damping that protects your heels.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-white">Anti-Skid Rubber Grip</h4>
                  <p className="text-xs text-slate-400">Waffle tread pattern for firm traction on tiles.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-white">Reinforced Heel Stays</h4>
                  <p className="text-xs text-slate-400">Maintains structural shape year after year.</p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex items-center gap-4">
              <Link
                href="/shop"
                className="px-6 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-sm transition shadow-lg shadow-teal-500/20"
              >
                Shop Footwear
              </Link>
              <Link
                href="/product/1"
                className="px-6 py-3.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-white font-bold text-sm transition"
              >
                Inspect Flagship Model
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 relative flex items-center justify-center">
            <div className="relative w-full max-w-md aspect-square bg-gradient-to-tr from-slate-800 to-slate-900 rounded-3xl p-6 border border-slate-800 shadow-2xl flex items-center justify-center">
              <Image
                src="/fullblacklow.jpg"
                alt="Shoe Craftsmanship"
                width={500}
                height={500}
                className="object-contain rounded-2xl filter drop-shadow-xl"
              />
              <div className="absolute -bottom-4 -right-4 bg-teal-600 text-white p-4 rounded-2xl shadow-xl max-w-[200px] text-center">
                <p className="text-2xl font-black">100%</p>
                <p className="text-xs font-semibold">Vulcanized Construction Guarantee</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BEST SELLERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-teal-700 uppercase tracking-widest mb-1">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>Top Customer Favorites</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Best-Selling Footwear
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              The highest-rated pairs chosen by thousands of customers nationwide.
            </p>
          </div>

          <Link
            href="/shop?filter=bestseller"
            className="text-xs sm:text-sm font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1 group"
          >
            <span>View All Best Sellers</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. NEW ARRIVALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-teal-700 uppercase tracking-widest mb-1">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <span>Just Dropped</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              New Seasonal Arrivals
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Fresh colorways and silhouettes designed for the contemporary youth.
            </p>
          </div>

          <Link
            href="/shop?filter=new"
            className="text-xs sm:text-sm font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1 group"
          >
            <span>Explore All New</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 7. DELIVERY & SERVICE ADVANTAGE BANNER (BD FOCUS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gradient-to-r from-teal-900 via-slate-900 to-slate-950 rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="bg-teal-500/20 text-teal-300 text-xs font-extrabold uppercase px-3 py-1 rounded-full border border-teal-500/30">
              Bangladesh Nationwide Delivery
            </span>
            <h3 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
              Order Online, Inspect First, Pay With Cash At Your Doorstep.
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              No prepayment required. We ship across Dhaka in 24-48 hours (৳70) and all 64 districts within 2-4 days (৳130). If the size doesn’t feel right, our 7-day exchange takes care of it.
            </p>

            <div className="pt-2 flex flex-wrap gap-4 items-center">
              <Link
                href="/shop"
                className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-extrabold text-sm transition"
              >
                Browse All Footwear
              </Link>
              <a
                href="https://wa.me/8801628376836"
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3.5 rounded-xl bg-teal-600/30 hover:bg-teal-600/50 text-teal-200 border border-teal-500/40 font-bold text-sm transition"
              >
                Chat on WhatsApp (+880 1628-376836)
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CUSTOMER REVIEWS & TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold text-teal-700 tracking-widest uppercase mb-1">
            Real Reviews From Real Walkers
          </p>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            What Our Customers Say
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Thousands of satisfied students, professionals, and sneaker lovers across Bangladesh.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              name: "Tanvir Ahmed",
              location: "Uttara, Dhaka",
              product: "Classic Canvas High Top",
              rating: 5,
              comment:
                "Ordered to my home in Uttara. The delivery was under 24 hours. The memory insole makes walking across campus super comfortable. Quality easily rivals brands costing twice as much.",
            },
            {
              name: "Farhan Kabir",
              location: "GEC Circle, Chittagong",
              product: "Air Style Low Top - Pitch Black",
              rating: 5,
              comment:
                "Full black looks menacing and sharp with both jeans and formal trousers. Cash on delivery in Chittagong was smooth. Sole grip is very solid on wet surfaces.",
            },
            {
              name: "Sumaiya Rahman",
              location: "Zindabazar, Sylhet",
              product: "Heritage Maroon Canvas High",
              rating: 5,
              comment:
                "The maroon color is even richer in person! Needed to swap from size 39 to 38 and their WhatsApp team handled the exchange within 3 days without any fuss. 10/10 service.",
            },
          ].map((rev) => (
            <div
              key={rev.name}
              className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-4">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-slate-700 text-sm leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{rev.name}</h4>
                  <p className="text-[11px] text-slate-400">{rev.location}</p>
                </div>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded font-medium">
                  Verified Order
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. NEWSLETTER / VIP CLUB */}
      <section className="bg-slate-100 border-t border-slate-200 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <span className="text-xs font-bold text-teal-800 tracking-widest uppercase">
            Stay Connected
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900">
            Join The Padachinho Community
          </h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            Get early access to limited edition drops, exclusive discount vouchers, and urban streetwear style guides.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newsletterEmail) {
                showToast("Thank you for subscribing to Padachinho VIP!", "success");
                setNewsletterEmail("");
              }
            }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto pt-2"
          >
            <input
              type="email"
              required
              placeholder="Enter your phone or email..."
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="w-full sm:flex-1 bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-900 hover:bg-teal-700 text-white font-bold text-sm transition"
            >
              Subscribe
            </button>
          </form>
          <p className="text-[11px] text-slate-400">
            We value your privacy. No spam, only genuine shoe drops.
          </p>
        </div>
      </section>
    </main>
  );
}