"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Truck,
  ShieldCheck,
  Tag,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import { useCart } from "@/app/context/CartContext";

export default function CartPage() {
  const {
    cart,
    mounted,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    deliveryCharge,
    setDeliveryCharge,
    appliedCoupon,
    discountAmount,
    finalTotal,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // Delivery destination toggle
  const [isInsideDhaka, setIsInsideDhaka] = useState(true);

  const handleDeliveryToggle = (insideDhaka: boolean) => {
    setIsInsideDhaka(insideDhaka);
    setDeliveryCharge(insideDhaka ? 70 : 130);
  };

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    const res = applyCoupon(couponInput.trim());
    setCouponFeedback({ success: res.success, message: res.message });
    if (res.success) {
      setCouponInput("");
    }
  };

  const freeDeliveryThreshold = 3000;
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);
  const freeDeliveryProgress = Math.min(
    100,
    Math.round((subtotal / freeDeliveryThreshold) * 100)
  );

  if (!mounted) {
    return (
      <main className="min-h-[60vh] bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-600" />
      </main>
    );
  }

  // 1. EMPTY CART STATE
  if (cart.length === 0) {
    return (
      <main className="min-h-[75vh] bg-slate-50 flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white rounded-3xl p-8 sm:p-12 text-center border border-slate-200/90 shadow-sm space-y-6">
          <div className="w-20 h-20 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center mx-auto shadow-inner">
            <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-950">
              Your Shopping Bag is Empty
            </h1>
            <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
              Looks like you haven't added any pairs yet. Explore our urban street canvas collection and find your style.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/shop"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-slate-900 hover:bg-teal-700 text-white font-bold text-sm transition shadow-sm"
            >
              Browse All Shoes
            </Link>
            <Link
              href="/shop?filter=deals"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-slate-200 text-slate-800 font-bold text-sm hover:bg-slate-50 transition"
            >
              View Flash Deals
            </Link>
          </div>

          {/* Quick recommendations pills */}
          <div className="pt-6 border-t border-slate-100">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-3">
              Popular Categories
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Link
                href="/shop?category=High+Tops"
                className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium transition"
              >
                High Top Canvas
              </Link>
              <Link
                href="/shop?category=Low+Tops"
                className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium transition"
              >
                Low Top Streetwear
              </Link>
              <Link
                href="/shop?filter=new"
                className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium transition"
              >
                New Seasonal Drops
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // 2. ACTIVE CART WITH ITEMS
  return (
    <main className="min-h-screen bg-slate-50 py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb / Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-slate-200 gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-teal-700">
              PADACHINHO CHECKOUT BAG
            </p>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-950 mt-1 tracking-tight">
              Shopping Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)} Items)
            </h1>
          </div>

          <button
            type="button"
            onClick={clearCart}
            className="text-xs text-rose-600 hover:text-rose-800 font-semibold flex items-center gap-1 self-start sm:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Entire Cart</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            {/* Free Delivery Bar */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold mb-2">
                <span className="flex items-center gap-1.5 text-slate-800">
                  <Truck className="w-4 h-4 text-teal-600" />
                  {remainingForFreeDelivery === 0 ? (
                    <strong className="text-teal-700">
                      🎉 You unlocked FREE Nationwide Delivery!
                    </strong>
                  ) : (
                    <span>
                      Add <strong>৳{remainingForFreeDelivery.toLocaleString("en-BD")}</strong> more to get <strong>Free Delivery</strong>
                    </span>
                  )}
                </span>
                <span className="text-xs text-slate-500 font-bold">{freeDeliveryProgress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-teal-500 transition-all duration-500 rounded-full"
                  style={{ width: `${freeDeliveryProgress}%` }}
                />
              </div>
            </div>

            {/* Items Cards */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm divide-y divide-slate-100 overflow-hidden">
              {cart.map((item, index) => {
                const itemTotal = item.price * item.quantity;
                return (
                  <div
                    key={`${item.id}-${item.size}-${index}`}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6 hover:bg-slate-50/50 transition"
                  >
                    {/* Thumbnail & Info */}
                    <div className="flex items-center gap-4 flex-1">
                      <Link
                        href={`/product/${item.id}`}
                        className="relative w-20 h-20 sm:w-24 sm:h-24 bg-slate-50 rounded-2xl border border-slate-200 shrink-0 p-2 overflow-hidden flex items-center justify-center group"
                      >
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="96px"
                          className="object-contain group-hover:scale-110 transition-transform"
                        />
                      </Link>

                      <div className="space-y-1">
                        <Link
                          href={`/product/${item.id}`}
                          className="font-bold text-slate-900 hover:text-teal-700 text-sm sm:text-base line-clamp-1 transition"
                        >
                          {item.name}
                        </Link>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-semibold">
                            Size: {item.size}
                          </span>
                          {item.color && (
                            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-semibold">
                              Color: {item.color}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 pt-0.5">
                          Unit: <strong className="text-slate-900">৳{item.price.toLocaleString("en-BD")}</strong>
                        </p>
                      </div>
                    </div>

                    {/* Quantity Controls & Line Price */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      {/* Stepper */}
                      <div className="flex items-center border border-slate-300 rounded-xl bg-white shadow-2xs">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.size, item.quantity - 1)
                          }
                          className="p-2 text-slate-600 hover:text-slate-900"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.size, item.quantity + 1)
                          }
                          className="p-2 text-slate-600 hover:text-slate-900"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Total */}
                      <div className="text-right min-w-[90px]">
                        <p className="text-base sm:text-lg font-black text-slate-950">
                          ৳{itemTotal.toLocaleString("en-BD")}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-[10px] text-slate-400">
                            {item.quantity} × ৳{item.price}
                          </p>
                        )}
                      </div>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id, item.size)}
                        className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                        title="Remove product"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Continue Shopping Button */}
            <div className="flex items-center justify-between pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-teal-700 hover:text-teal-900"
              >
                <span>← Continue Shopping</span>
              </Link>
              <p className="text-xs text-slate-400 hidden sm:block">
                Free exchanges within 7 days of delivery
              </p>
            </div>
          </div>

          {/* Right Column: Order Summary Card */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-6">
              <h2 className="text-xl font-black text-slate-950 border-b border-slate-100 pb-3">
                Order Summary
              </h2>

              {/* Delivery Zone Toggle */}
              <div>
                <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Delivery Destination:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleDeliveryToggle(true)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition border ${
                      isInsideDhaka
                        ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    Inside Dhaka (৳70)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeliveryToggle(false)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition border ${
                      !isInsideDhaka
                        ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    Outside Dhaka (৳130)
                  </button>
                </div>
              </div>

              {/* Breakdown */}
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Bag Subtotal</span>
                  <span className="font-semibold text-slate-900">
                    ৳{subtotal.toLocaleString("en-BD")}
                  </span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>Delivery Charge</span>
                  <span className="font-semibold text-slate-900">
                    {deliveryCharge === 0 ? (
                      <span className="text-teal-600 font-bold uppercase text-xs">FREE</span>
                    ) : (
                      `৳${deliveryCharge}`
                    )}
                  </span>
                </div>

                {appliedCoupon && (
                  <div className="flex justify-between text-rose-600 font-semibold bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                    <span className="flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" />
                      Coupon ({appliedCoupon})
                    </span>
                    <span>-৳{discountAmount.toLocaleString("en-BD")}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline text-lg font-black text-slate-950">
                  <span>Estimated Total</span>
                  <span className="text-2xl text-teal-700">
                    ৳{finalTotal.toLocaleString("en-BD")}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Includes all applicable local taxes. Cash on Delivery payable upon inspection.
                </p>
              </div>

              {/* Coupon Code Section */}
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-teal-600" />
                  <span>Promo / Discount Voucher</span>
                </p>

                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-teal-50 border border-teal-200">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-600" />
                      <span className="text-xs font-bold text-teal-950">
                        Code {appliedCoupon} applied
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-xs text-rose-600 hover:text-rose-800 font-bold"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCouponSubmit} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. PADACHINHO10"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 font-semibold"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition"
                    >
                      Apply
                    </button>
                  </form>
                )}

                {couponFeedback && (
                  <p
                    className={`text-xs mt-2 font-medium ${
                      couponFeedback.success ? "text-teal-700" : "text-rose-600"
                    }`}
                  >
                    {couponFeedback.message}
                  </p>
                )}
                <p className="text-[11px] text-slate-400 mt-1">
                  Active code: <strong>PADACHINHO10</strong> (10% off) or <strong>FREESHIP</strong>
                </p>
              </div>

              {/* Checkout Action Button */}
              <Link
                href="/checkout"
                className="w-full py-4 rounded-2xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-sm transition shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2 group"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* Trust Badges */}
              <div className="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>100% Cash on Delivery across Bangladesh</span>
                </div>
                <div className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>7-Day Replacement Guarantee</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}