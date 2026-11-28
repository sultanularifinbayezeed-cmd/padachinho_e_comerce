"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  ArrowRight,
  Phone,
  AlertCircle,
  ChevronLeft,
} from "lucide-react";
import { useCart } from "@/app/context/CartContext";

interface CustomerAddressOption {
  isDefault?: boolean;
  division?: string;
  district?: string;
  address?: string;
}

const BANGLADESH_DIVISIONS = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
];

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    mounted,
    subtotal,
    deliveryCharge,
    setDeliveryCharge,
    appliedCoupon,
    discountAmount,
    finalTotal,
    clearCart,
  } = useCart();

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    division: "Dhaka",
    district: "Dhaka",
    address: "",
    orderNotes: "",
    deliveryOption: "dhaka-regular",
    paymentMethod: "cod",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync delivery fee with selected delivery option
  useEffect(() => {
    if (formData.division === "Dhaka") {
      if (formData.deliveryOption === "dhaka-express") {
        setDeliveryCharge(120);
      } else {
        setDeliveryCharge(70);
      }
    } else {
      setDeliveryCharge(130);
    }
  }, [formData.division, formData.deliveryOption, setDeliveryCharge]);

  // Prefill customer profile and address if authenticated
  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated && data.customer) {
          const cust = data.customer;
          const defaultAddr =
            cust.addresses?.find((a: CustomerAddressOption) => a.isDefault) ||
            cust.addresses?.[0];
          setFormData((prev) => ({
            ...prev,
            fullName: cust.name || prev.fullName,
            email: cust.email || prev.email,
            phone: cust.phone || prev.phone,
            division: defaultAddr?.division || prev.division,
            district: defaultAddr?.district || prev.district,
            address: defaultAddr?.address || prev.address,
          }));
        }
      })
      .catch(() => {});
  }, []);

  if (!mounted) {
    return (
      <main className="min-h-[60vh] bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-600" />
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="min-h-[70vh] bg-slate-50 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 text-center border border-slate-200 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">Your Cart is Empty</h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            Please add at least one pair of shoes to your cart before proceeding to checkout.
          </p>
          <div className="pt-2">
            <Link
              href="/shop"
              className="inline-block w-full py-3.5 rounded-xl bg-slate-900 hover:bg-teal-700 text-white font-bold text-sm transition"
            >
              Browse Footwear Collection
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const validateForm = () => {
    const errs: Record<string, string> = {};

    if (!formData.fullName.trim() || formData.fullName.trim().length < 3) {
      errs.fullName = "Please enter your full name (minimum 3 characters).";
    }

    const cleanPhone = formData.phone.trim().replace(/[\s-]/g, "");
    const bdPhoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/;
    if (!cleanPhone) {
      errs.phone = "Phone number is required for Cash on Delivery confirmation.";
    } else if (!bdPhoneRegex.test(cleanPhone)) {
      errs.phone = "Please enter a valid 11-digit Bangladeshi mobile number (e.g., 017XXXXXXXX).";
    }

    if (formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        errs.email = "Please enter a valid email address.";
      }
    }

    if (!formData.district.trim()) {
      errs.district = "District / City is required.";
    }

    if (!formData.address.trim() || formData.address.trim().length < 8) {
      errs.address = "Please provide your detailed street, house number, and area for delivery.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      const firstErrorKey = Object.keys(errors)[0];
      const el = document.getElementById(firstErrorKey);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setIsSubmitting(true);

    const orderPayload = {
      customer: {
        name: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim() || "Not provided",
        division: formData.division,
        district: formData.district.trim(),
        address: formData.address.trim(),
        notes: formData.orderNotes.trim() || "None",
      },
      items: cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        size: item.size,
        color: item.color || "Standard",
        quantity: item.quantity,
        image: item.image,
      })),
      deliveryOption: formData.deliveryOption,
      coupon: appliedCoupon,
      paymentMethod: formData.paymentMethod,
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrors({ submit: data.error || "Failed to place order." });
        setIsSubmitting(false);
        return;
      }

      const placedOrderId = data.orderId || data.order?.orderId;
      const trackingToken = data.guestTrackingToken || data.order?.guestTrackingToken;

      localStorage.setItem("padachinho_last_order", JSON.stringify(data.order));
      const existing = JSON.parse(localStorage.getItem("padachinho_orders") || "[]");
      localStorage.setItem("padachinho_orders", JSON.stringify([data.order, ...existing]));

      clearCart();
      router.push(
        `/order-success?orderId=${encodeURIComponent(placedOrderId)}&token=${encodeURIComponent(
          trackingToken || ""
        )}`
      );
    } catch (err) {
      console.error("Order submit network error:", err);
      setErrors({ submit: "Connection failure. Please try again." });
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Back Link */}
        <div className="mb-6">
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-950 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Return to Shopping Bag</span>
          </Link>
        </div>

        {/* Title */}
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-teal-700">
            SECURE CHECKOUT
          </p>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mt-1">
            Delivery & Payment Information
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Complete your order with nationwide Cash on Delivery across Bangladesh.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form: Delivery & Payment Details */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-8"
          >
            {/* 1. Customer Contact Details */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center font-bold">
                    1
                  </span>
                  Customer Information
                </h2>
                <span className="text-xs text-slate-400">* Required</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fullName" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    placeholder="e.g. Tanvir Ahmed"
                    value={formData.fullName}
                    onChange={(e) => {
                      setFormData({ ...formData, fullName: e.target.value });
                      if (errors.fullName) setErrors({ ...errors, fullName: "" });
                    }}
                    className={`w-full bg-slate-50 border rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                      errors.fullName
                        ? "border-rose-400 focus:ring-rose-400 bg-rose-50/20"
                        : "border-slate-200 focus:ring-teal-500"
                    }`}
                  />
                  {errors.fullName && (
                    <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Mobile Phone Number *
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    placeholder="01XXXXXXXXX"
                    value={formData.phone}
                    onChange={(e) => {
                      setFormData({ ...formData, phone: e.target.value });
                      if (errors.phone) setErrors({ ...errors, phone: "" });
                    }}
                    className={`w-full bg-slate-50 border rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                      errors.phone
                        ? "border-rose-400 focus:ring-rose-400 bg-rose-50/20"
                        : "border-slate-200 focus:ring-teal-500"
                    }`}
                  />
                  {errors.phone ? (
                    <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.phone}
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-400 mt-1">
                      Our rider will call this number prior to arrival.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Email Address <span className="text-slate-400 font-normal">(Optional for invoice copy)</span>
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="tanvir@example.com"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (errors.email) setErrors({ ...errors, email: "" });
                  }}
                  className={`w-full bg-slate-50 border rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                    errors.email
                      ? "border-rose-400 focus:ring-rose-400"
                      : "border-slate-200 focus:ring-teal-500"
                  }`}
                />
                {errors.email && (
                  <p className="text-xs text-rose-600 mt-1">{errors.email}</p>
                )}
              </div>
            </div>

            {/* 2. Delivery Address */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center font-bold">
                    2
                  </span>
                  Delivery Address in Bangladesh
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="division" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Division *
                  </label>
                  <select
                    id="division"
                    value={formData.division}
                    onChange={(e) => {
                      const div = e.target.value;
                      setFormData({
                        ...formData,
                        division: div,
                        district: div === "Dhaka" ? "Dhaka" : "",
                      });
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    {BANGLADESH_DIVISIONS.map((div) => (
                      <option key={div} value={div}>
                        {div} Division
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="district" className="block text-xs font-bold text-slate-700 mb-1.5">
                    District / City *
                  </label>
                  <input
                    id="district"
                    type="text"
                    placeholder="e.g. Dhaka, Gazipur, Chattogram"
                    value={formData.district}
                    onChange={(e) => {
                      setFormData({ ...formData, district: e.target.value });
                      if (errors.district) setErrors({ ...errors, district: "" });
                    }}
                    className={`w-full bg-slate-50 border rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                      errors.district
                        ? "border-rose-400 focus:ring-rose-400"
                        : "border-slate-200 focus:ring-teal-500"
                    }`}
                  />
                  {errors.district && (
                    <p className="text-xs text-rose-600 mt-1">{errors.district}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="address" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Detailed Street Address (House, Road, Area, Thana) *
                </label>
                <textarea
                  id="address"
                  rows={3}
                  placeholder="House #12, Road #4, Sector #11, Uttara, Dhaka-1230"
                  value={formData.address}
                  onChange={(e) => {
                    setFormData({ ...formData, address: e.target.value });
                    if (errors.address) setErrors({ ...errors, address: "" });
                  }}
                  className={`w-full bg-slate-50 border rounded-xl p-4 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                    errors.address
                      ? "border-rose-400 focus:ring-rose-400"
                      : "border-slate-200 focus:ring-teal-500"
                  }`}
                />
                {errors.address && (
                  <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.address}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="orderNotes" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Special Delivery Instructions <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  id="orderNotes"
                  type="text"
                  placeholder="e.g. Leave with security / Call before delivery"
                  value={formData.orderNotes}
                  onChange={(e) => setFormData({ ...formData, orderNotes: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            {/* 3. Delivery Method Options */}
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center font-bold">
                  3
                </span>
                Delivery Method
              </h2>

              <div className="space-y-2">
                {formData.division === "Dhaka" ? (
                  <>
                    <label
                      className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition ${
                        formData.deliveryOption === "dhaka-regular"
                          ? "border-teal-600 bg-teal-50/40 ring-1 ring-teal-600"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="deliveryOption"
                          value="dhaka-regular"
                          checked={formData.deliveryOption === "dhaka-regular"}
                          onChange={() =>
                            setFormData({ ...formData, deliveryOption: "dhaka-regular" })
                          }
                          className="w-4 h-4 text-teal-600 focus:ring-teal-500"
                        />
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            Regular Dhaka Delivery (24 – 48 Hours)
                          </p>
                          <p className="text-xs text-slate-500">
                            Doorstep delivery via city courier
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-black text-slate-900">
                        {subtotal >= 3000 ? "FREE" : "৳70"}
                      </span>
                    </label>

                    <label
                      className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition ${
                        formData.deliveryOption === "dhaka-express"
                          ? "border-teal-600 bg-teal-50/40 ring-1 ring-teal-600"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="deliveryOption"
                          value="dhaka-express"
                          checked={formData.deliveryOption === "dhaka-express"}
                          onChange={() =>
                            setFormData({ ...formData, deliveryOption: "dhaka-express" })
                          }
                          className="w-4 h-4 text-teal-600 focus:ring-teal-500"
                        />
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            Express Dhaka Priority (Next Morning)
                          </p>
                          <p className="text-xs text-slate-500">
                            Dispatched via priority bike courier
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-black text-slate-900">৳120</span>
                    </label>
                  </>
                ) : (
                  <label className="flex items-center justify-between p-4 rounded-2xl border border-teal-600 bg-teal-50/40 ring-1 ring-teal-600">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        checked
                        readOnly
                        className="w-4 h-4 text-teal-600"
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          Nationwide Courier Delivery (2 – 4 Days)
                        </p>
                        <p className="text-xs text-slate-500">
                          Delivery via Steadfast Courier / RedX to {formData.division} Division
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-black text-slate-900">
                      {subtotal >= 3000 ? "FREE" : "৳130"}
                    </span>
                  </label>
                )}
              </div>
            </div>

            {/* 4. Payment Method Options */}
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center font-bold">
                  4
                </span>
                Payment Method
              </h2>

              <div className="space-y-3">
                {/* Cash on Delivery (Active) */}
                <label className="flex items-start gap-3 p-4 rounded-2xl border-2 border-teal-600 bg-teal-50/40 cursor-pointer shadow-xs">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={formData.paymentMethod === "cod"}
                    onChange={() => setFormData({ ...formData, paymentMethod: "cod" })}
                    className="w-4 h-4 text-teal-600 focus:ring-teal-500 mt-1"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-slate-950">
                        Cash on Delivery (Recommended)
                      </span>
                      <span className="bg-teal-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                        Active
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Pay the rider in cash when you receive your parcel at your doorstep. You can inspect the package before paying.
                    </p>
                  </div>
                </label>

                {/* bKash (Demo) */}
                <div className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 bg-slate-50/60 opacity-80">
                  <input
                    type="radio"
                    name="paymentMethod"
                    disabled
                    className="w-4 h-4 text-slate-400 mt-1 cursor-not-allowed"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-700">bKash Online Payment</span>
                      <span className="bg-pink-100 text-pink-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Demo Mode (Coming Soon)
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Merchant direct payment gateway will be enabled soon. Please use Cash on Delivery for instant order.
                    </p>
                  </div>
                </div>

                {/* Nagad (Demo) */}
                <div className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 bg-slate-50/60 opacity-80">
                  <input
                    type="radio"
                    name="paymentMethod"
                    disabled
                    className="w-4 h-4 text-slate-400 mt-1 cursor-not-allowed"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-700">Nagad Digital Wallet</span>
                      <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Demo Mode (Coming Soon)
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Direct Nagad checkout is undergoing API certification.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-2xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-base transition shadow-lg shadow-teal-500/25 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Placing Your Order...</span>
                ) : (
                  <>
                    <span>Confirm Order · ৳{finalTotal.toLocaleString("en-BD")}</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
              <p className="text-center text-[11px] text-slate-400 mt-2">
                🔒 Safe Demo Checkout · No online payment card required.
              </p>
            </div>
          </form>

          {/* Right Column: Order Summary & Review */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-6 sticky top-28">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-lg font-black text-slate-950">Your Order</h3>
                <span className="text-xs font-semibold text-slate-500">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)} Items
                </span>
              </div>

              {/* Items List */}
              <div className="space-y-4 max-h-[360px] overflow-y-auto pr-2 divide-y divide-slate-100">
                {cart.map((item, idx) => (
                  <div
                    key={`${item.id}-${item.size}-${idx}`}
                    className="pt-3 first:pt-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative w-14 h-14 bg-slate-50 rounded-xl border border-slate-200 shrink-0 p-1 flex items-center justify-center">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="56px"
                          className="object-contain"
                        />
                      </div>
                      <div>
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900 line-clamp-1">
                          {item.name}
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          Size: <strong className="text-slate-800">{item.size}</strong> · Qty: {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs sm:text-sm font-black text-slate-950 shrink-0">
                      ৳{(item.price * item.quantity).toLocaleString("en-BD")}
                    </span>
                  </div>
                ))}
              </div>

              {/* Cost Breakdown */}
              <div className="space-y-2.5 pt-4 border-t border-slate-200 text-xs sm:text-sm text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">
                    ৳{subtotal.toLocaleString("en-BD")}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Delivery ({formData.division})</span>
                  <span className="font-semibold text-slate-900">
                    {deliveryCharge === 0 ? (
                      <span className="text-teal-600 font-bold uppercase">FREE</span>
                    ) : (
                      `৳${deliveryCharge}`
                    )}
                  </span>
                </div>

                {appliedCoupon && (
                  <div className="flex justify-between text-rose-600 font-semibold">
                    <span>Coupon ({appliedCoupon})</span>
                    <span>-৳{discountAmount.toLocaleString("en-BD")}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline text-lg font-black text-slate-950">
                  <span>Total Payable:</span>
                  <span className="text-2xl text-teal-700">
                    ৳{finalTotal.toLocaleString("en-BD")}
                  </span>
                </div>
              </div>

              {/* Trust Box */}
              <div className="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>Inspect before paying rider</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>Support: +880 1628-376836</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}