"use client";

import React, { useState, useEffect, use, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Star,
  Truck,
  ShieldCheck,
  RotateCcw,
  Heart,
  ShoppingBag,
  Check,
  ArrowRight,
  Ruler,
  Footprints,
  Phone,
  ChevronRight,
  Minus,
  Plus,
} from "lucide-react";
import { getProductById, getRelatedProducts } from "@/app/data/products";
import { useCart } from "@/app/context/CartContext";
import ProductCard from "@/components/ProductCard";

interface PageProps {
  params: Promise<{ id: string }>;
}

interface ProductReview {
  id?: string;
  customerName: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  status?: string;
  createdAt?: string;
}

function ProductDetailsContent({ productId }: { productId: string }) {
  const router = useRouter();

  const [product, setProduct] = useState(() => getProductById(productId));
  const [loading, setLoading] = useState(!product);
  const { addToCart, toggleWishlist, isInWishlist } = useCart();

  const [selectedImage, setSelectedImage] = useState<string>(
    product?.image || "/shosewhitehigh.png"
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    product?.sizes[1] || product?.sizes[0] || "40"
  );
  const [selectedColor, setSelectedColor] = useState<string>(
    product?.colors[0]?.name || "Default"
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdded, setIsAdded] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [activeTab, setActiveTab] = useState<"details" | "specs" | "reviews">("details");

  // Reviews state
  const [reviewsList, setReviewsList] = useState<ProductReview[]>([]);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    fetch(`/api/products/${productId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.product) {
          setProduct(data.product);
          if (data.product.image) setSelectedImage(data.product.image);
          if (data.product.sizes?.length) setSelectedSize(data.product.sizes[1] || data.product.sizes[0]);
          if (data.product.colors?.length) setSelectedColor(data.product.colors[0]?.name || "Default");
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    fetch(`/api/reviews?productId=${productId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.reviews)) {
          setReviewsList(data.reviews);
        }
      })
      .catch(() => {});
  }, [productId]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError("");
    setReviewSuccess("");
    setReviewSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating: newRating,
          comment: newComment,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.error || "Failed to submit review.");
      } else {
        setReviewSuccess("Thank you! Your review has been submitted.");
        setNewComment("");
        if (data.review) {
          setReviewsList((prev) => [data.review, ...prev]);
        }
      }
    } catch {
      setReviewError("Network error. Please try again.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading && !product) {
    return (
      <main className="min-h-[70vh] bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-600" />
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-[70vh] bg-slate-50 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 text-center border border-slate-200 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4">
            <Footprints className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">Footwear Not Found</h1>
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">
            We couldn't locate product ID "#{productId}". It might have been retired or moved to our archive.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <Link
              href="/shop"
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-teal-700 text-white font-bold text-sm transition"
            >
              Browse All Shoes
            </Link>
            <Link
              href="/"
              className="w-full py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const inWishlist = isInWishlist(product.id);
  const relatedProducts = getRelatedProducts(product.id, product.category);

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      image: selectedImage || product.image,
      size: selectedSize,
      color: selectedColor,
      quantity,
    });
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleBuyNow = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      image: selectedImage || product.image,
      size: selectedSize,
      color: selectedColor,
      quantity,
    });
    router.push("/checkout");
  };

  const handleColorChange = (color: { name: string; hex: string; image?: string }) => {
    setSelectedColor(color.name);
    if (color.image) {
      setSelectedImage(color.image);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 py-8">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <Link href="/" className="hover:text-slate-900 transition">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <Link href="/shop" className="hover:text-slate-900 transition">
            Shop
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <Link
            href={`/shop?category=${encodeURIComponent(product.category)}`}
            className="hover:text-slate-900 transition"
          >
            {product.category}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-900 font-semibold truncate max-w-[200px]">
            {product.name}
          </span>
        </nav>
      </div>

      {/* Main Product Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-sm">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-6 space-y-4">
            {/* Primary Image Viewport */}
            <div className="relative aspect-square sm:aspect-[4/3] lg:aspect-square w-full bg-slate-50 rounded-2xl border border-slate-100 p-6 flex items-center justify-center overflow-hidden group">
              {/* Badges */}
              <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
                {product.discountPercent > 0 && (
                  <span className="bg-rose-600 text-white text-xs font-black px-3 py-1 rounded-full shadow-sm">
                    SAVE {product.discountPercent}%
                  </span>
                )}
                {product.isBestSeller && (
                  <span className="bg-slate-900 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    Best Seller
                  </span>
                )}
              </div>

              {/* Wishlist Button */}
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`absolute top-4 right-4 z-10 p-3 rounded-full transition-all duration-200 shadow-md ${
                  inWishlist
                    ? "bg-rose-50 text-rose-500"
                    : "bg-white/95 text-slate-500 hover:text-rose-500 hover:bg-white"
                }`}
                aria-label={inWishlist ? "Remove from wishlist" : "Save to wishlist"}
              >
                <Heart
                  className={`w-5 h-5 ${
                    inWishlist ? "fill-rose-500 text-rose-500" : ""
                  }`}
                />
              </button>

              <Image
                src={selectedImage}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-4 group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* Thumbnail Carousel / Grid */}
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`relative w-20 h-20 shrink-0 bg-slate-50 rounded-xl border-2 overflow-hidden transition-all ${
                    selectedImage === img
                      ? "border-teal-600 ring-2 ring-teal-500/20"
                      : "border-slate-200 hover:border-slate-400"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} angle ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-contain p-1.5"
                  />
                </button>
              ))}
            </div>

            {/* Delivery Guarantee Badges Box */}
            <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Inside Dhaka: <strong>৳70 (24-48h)</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Outside Dhaka: <strong>৳130 (2-4d)</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Cash on Delivery active</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-teal-600 shrink-0" />
                <span>7-day easy size exchange</span>
              </div>
            </div>
          </div>

          {/* Right Column: Product Info & Purchase Actions */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div>
              {/* Brand & Category */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-widest uppercase text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md">
                  {product.category} · SKU: {product.sku}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
                  <Check className="w-3.5 h-3.5" />
                  In Stock (Dhaka Hub)
                </span>
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-4xl font-black text-slate-950 mt-3 tracking-tight">
                {product.name}
              </h1>

              {/* Rating & Reviews */}
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1 text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating)
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300"
                      }`}
                    />
                  ))}
                  <span className="font-bold text-slate-900 text-sm ml-1">
                    {product.rating}
                  </span>
                </div>
                <span className="text-slate-300">|</span>
                <span className="text-xs text-slate-500 font-medium">
                  {product.reviewCount} Verified Buyer Reviews
                </span>
              </div>

              {/* Price Banner */}
              <div className="mt-5 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-baseline gap-4">
                <span className="text-3xl sm:text-4xl font-black text-slate-950">
                  ৳{product.price.toLocaleString("en-BD")}
                </span>
                {product.originalPrice > product.price && (
                  <>
                    <span className="text-lg text-slate-400 line-through">
                      ৳{product.originalPrice.toLocaleString("en-BD")}
                    </span>
                    <span className="text-xs font-extrabold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full">
                      Save ৳{(product.originalPrice - product.price).toLocaleString("en-BD")} ({product.discountPercent}%)
                    </span>
                  </>
                )}
              </div>

              {/* Color Options */}
              {product.colors && product.colors.length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                    <span>Selected Colorway:</span>
                    <span className="font-bold text-slate-900">{selectedColor}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {product.colors.map((color) => (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => handleColorChange(color)}
                        className={`group relative flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                          selectedColor === color.name
                            ? "border-teal-600 bg-teal-50/50 text-teal-950 ring-1 ring-teal-600"
                            : "border-slate-200 text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-slate-300 shadow-2xs"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span>{color.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selector & Size Guide */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                  <span>Shoe Size (EU Standard):</span>
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide(!showSizeGuide)}
                    className="inline-flex items-center gap-1 text-teal-700 hover:text-teal-900 font-bold underline underline-offset-2"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Size Guide (BD)</span>
                  </button>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`py-3 rounded-xl font-bold text-sm transition text-center ${
                        selectedSize === size
                          ? "bg-slate-900 text-white shadow-md"
                          : "bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200/60"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>

                {/* Inline Size Guide Modal / Drawer */}
                {showSizeGuide && (
                  <div className="mt-4 p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-xs text-slate-800 space-y-2">
                    <div className="flex items-center justify-between font-bold text-teal-950">
                      <span>Bangladeshi Shoe Size Reference</span>
                      <button
                        onClick={() => setShowSizeGuide(false)}
                        className="text-slate-500 hover:text-slate-900"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-center border-collapse">
                        <thead>
                          <tr className="border-b border-teal-200 text-[11px] text-teal-900">
                            <th className="py-1">EU Size</th>
                            <th className="py-1">38</th>
                            <th className="py-1">39</th>
                            <th className="py-1">40</th>
                            <th className="py-1">41</th>
                            <th className="py-1">42</th>
                            <th className="py-1">43</th>
                            <th className="py-1">44</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-teal-100 text-[11px]">
                            <td className="py-1 font-semibold text-teal-900">Foot (CM)</td>
                            <td>24.0</td>
                            <td>24.5</td>
                            <td>25.0</td>
                            <td>25.5</td>
                            <td>26.5</td>
                            <td>27.0</td>
                            <td>28.0</td>
                          </tr>
                          <tr className="text-[11px]">
                            <td className="py-1 font-semibold text-teal-900">UK / India</td>
                            <td>5.0</td>
                            <td>6.0</td>
                            <td>6.5</td>
                            <td>7.5</td>
                            <td>8.0</td>
                            <td>9.0</td>
                            <td>10.0</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <p className="text-[10px] text-slate-500 italic">
                      Tip: If you wear size 41 in Bata or Apex, choose size 41 in Padachinho for a perfect fit.
                    </p>
                  </div>
                )}
              </div>

              {/* Quantity Selector */}
              <div className="mt-6 flex items-center gap-4">
                <span className="text-xs font-semibold text-slate-700">Quantity:</span>
                <div className="flex items-center border border-slate-300 rounded-xl bg-white shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="p-2.5 text-slate-600 hover:text-slate-950 disabled:opacity-30"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center font-bold text-sm text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    className="p-2.5 text-slate-600 hover:text-slate-950"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Action Buttons: Add to Cart & Buy Now */}
              <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`w-full sm:flex-1 py-4 px-6 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition duration-200 shadow-md ${
                    isAdded
                      ? "bg-teal-600 text-white"
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>Added To Bag!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-5 h-5 text-teal-400" />
                      <span>Add to Bag · ৳{(product.price * quantity).toLocaleString("en-BD")}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full sm:flex-1 py-4 px-6 rounded-2xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-sm transition duration-200 shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2"
                >
                  <span>Buy Now (Cash on Delivery)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Direct WhatsApp Assistance */}
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Need help choosing a size or placing order?</span>
                <a
                  href={`https://wa.me/8801628376836?text=Hi%20Padachinho,%20I%20have%20a%20question%20about%20${encodeURIComponent(product.name)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1"
                >
                  <Phone className="w-3 h-3 text-teal-600" />
                  <span>WhatsApp Helpline</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Tabs: Description, Specs, Reviews */}
        <div className="mt-12 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-sm">
          {/* Tab Navigation */}
          <div className="flex items-center gap-6 border-b border-slate-200 pb-4 overflow-x-auto">
            <button
              onClick={() => setActiveTab("details")}
              className={`text-sm sm:text-base font-bold pb-2 transition relative ${
                activeTab === "details"
                  ? "text-slate-900"
                  : "text-slate-400 hover:text-slate-700"
              }`}
            >
              Description & Features
              {activeTab === "details" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-600 rounded-full" />
              )}
            </button>

            <button
              onClick={() => setActiveTab("specs")}
              className={`text-sm sm:text-base font-bold pb-2 transition relative ${
                activeTab === "specs"
                  ? "text-slate-900"
                  : "text-slate-400 hover:text-slate-700"
              }`}
            >
              Technical Specifications
              {activeTab === "specs" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-600 rounded-full" />
              )}
            </button>

            <button
              onClick={() => setActiveTab("reviews")}
              className={`text-sm sm:text-base font-bold pb-2 transition relative ${
                activeTab === "reviews"
                  ? "text-slate-900"
                  : "text-slate-400 hover:text-slate-700"
              }`}
            >
              Customer Reviews ({product.reviewCount})
              {activeTab === "reviews" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-600 rounded-full" />
              )}
            </button>
          </div>

          {/* Tab Content */}
          <div className="pt-6">
            {activeTab === "details" && (
              <div className="space-y-6 max-w-3xl">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    About {product.name}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {product.description}
                  </p>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">
                    Key Features:
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {product.features.map((feat, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                      >
                        <Check className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === "specs" && (
              <div className="max-w-2xl">
                <dl className="divide-y divide-slate-100 text-sm">
                  <div className="py-3 grid grid-cols-3">
                    <dt className="text-slate-500 font-medium">Upper Material</dt>
                    <dd className="col-span-2 text-slate-900 font-semibold">{product.material}</dd>
                  </div>
                  <div className="py-3 grid grid-cols-3">
                    <dt className="text-slate-500 font-medium">Sole Type</dt>
                    <dd className="col-span-2 text-slate-900 font-semibold">{product.soleType}</dd>
                  </div>
                  <div className="py-3 grid grid-cols-3">
                    <dt className="text-slate-500 font-medium">Insole Technology</dt>
                    <dd className="col-span-2 text-slate-900 font-semibold">Dual-Density Ergonomic Memory Foam</dd>
                  </div>
                  <div className="py-3 grid grid-cols-3">
                    <dt className="text-slate-500 font-medium">Eyelets</dt>
                    <dd className="col-span-2 text-slate-900 font-semibold">Rust-Resistant Nickel Brass</dd>
                  </div>
                  <div className="py-3 grid grid-cols-3">
                    <dt className="text-slate-500 font-medium">Origin</dt>
                    <dd className="col-span-2 text-slate-900 font-semibold">Handcrafted in Dhaka, Bangladesh</dd>
                  </div>
                </dl>
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="space-y-8">
                {/* Review summary box */}
                <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-2xl bg-slate-50 border border-slate-200 max-w-2xl">
                  <div className="text-center sm:pr-6 sm:border-r border-slate-200 shrink-0">
                    <p className="text-4xl font-black text-slate-900">{product.rating}</p>
                    <div className="flex text-amber-400 mt-1 justify-center">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Based on {reviewsList.length > 0 ? reviewsList.length : product.reviewCount} reviews
                    </p>
                  </div>
                  <div className="text-xs text-slate-600 space-y-1 text-center sm:text-left">
                    <p className="font-bold text-slate-900 text-sm">Real Walker Experiences Across Bangladesh</p>
                    <p>Verified purchasers praised the breathable 12oz cotton canvas, cushioning of the dual-density memory foam, and authentic street fit.</p>
                  </div>
                </div>

                {/* Submit Review Box */}
                <div className="p-6 rounded-2xl bg-white border border-slate-200 max-w-2xl shadow-sm space-y-4">
                  <h4 className="font-bold text-slate-900 text-sm">Write a Customer Review</h4>
                  {reviewSuccess && (
                    <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs">
                      {reviewSuccess}
                    </div>
                  )}
                  {reviewError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                      {reviewError}
                    </div>
                  )}
                  <form onSubmit={handleReviewSubmit} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Your Rating (1 to 5 Stars):
                      </label>
                      <div className="flex gap-1.5 text-amber-400">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setNewRating(star)}
                            className="p-1 hover:scale-125 transition-transform"
                          >
                            <Star
                              className={`w-5 h-5 ${
                                star <= newRating ? "fill-amber-400" : "text-slate-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Your Feedback / Comfort Review:
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Tell others how this pair fits, comfort level, and sole durability..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-teal-600 text-white font-bold text-xs transition disabled:opacity-50"
                    >
                      {reviewSubmitting ? "Submitting..." : "Post Review"}
                    </button>
                  </form>
                </div>

                {/* Display Reviews */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl">
                  {reviewsList.length > 0
                    ? reviewsList.map((rev, idx) => (
                        <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-white">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-bold text-slate-900">{rev.customerName}</span>
                            {rev.isVerifiedPurchase && (
                              <span className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded font-bold">
                                Verified Purchase
                              </span>
                            )}
                          </div>
                          <div className="flex text-amber-400 mb-2">
                            {[...Array(rev.rating || 5)].map((_, i) => (
                              <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                            ))}
                          </div>
                          <p className="text-xs text-slate-600 italic">"{rev.comment}"</p>
                        </div>
                      ))
                    : [
                        {
                          name: "Shariar Hasan",
                          location: "Mirpur, Dhaka",
                          text: "I bought this pair for everyday use. Stitching is solid and the sole has very high durability. Delivered in 24 hours via Cash on Delivery.",
                        },
                        {
                          name: "Naimul Islam",
                          location: "Dhanmondi, Dhaka",
                          text: "Great comfort. Looks very stylish with casual denim. Recommended to all my friends!",
                        },
                      ].map((rev, idx) => (
                        <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-white">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-bold text-slate-900">{rev.name}</span>
                            <span className="text-slate-400">{rev.location}</span>
                          </div>
                          <div className="flex text-amber-400 mb-2">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                            ))}
                          </div>
                          <p className="text-xs text-slate-600 italic">"{rev.text}"</p>
                        </div>
                      ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Products Carousel / Grid */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs font-bold text-teal-700 uppercase tracking-widest">
                  Pair Recommendations
                </p>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  You Might Also Like
                </h2>
              </div>
              <Link
                href="/shop"
                className="text-xs font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1"
              >
                <span>View Full Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relProduct) => (
                <ProductCard key={relProduct.id} product={relProduct} />
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function ProductDetailsResolver({ params }: PageProps) {
  const resolvedParams = use(params);
  return <ProductDetailsContent productId={resolvedParams.id} />;
}

export default function ProductDetailsPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-600" />
        </div>
      }
    >
      <ProductDetailsResolver params={params} />
    </Suspense>
  );
}