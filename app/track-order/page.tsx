"use client";

import React, { useState, Suspense } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Search, AlertCircle } from "lucide-react";

interface TrackedOrderItem {
  name: string;
  price: number;
  size: string;
  color?: string;
  quantity: number;
  image: string;
}

interface TrackedOrder {
  orderId: string;
  status: string;
  createdAt: string;
  financials?: { finalTotal: number };
  payment?: { method: string };
  delivery?: { courierName?: string; trackingNumber?: string };
  customer?: { address: string; district: string; division: string };
  items: TrackedOrderItem[];
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get("orderId") || "";
  const initialToken = searchParams.get("token") || "";

  const [orderId, setOrderId] = useState(initialOrderId);
  const [phoneOrToken, setPhoneOrToken] = useState(initialToken);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setOrder(null);
    setLoading(true);

    try {
      const res = await fetch(
        `/api/orders?orderId=${encodeURIComponent(orderId.trim())}&token=${encodeURIComponent(
          phoneOrToken.trim()
        )}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order not found with provided credentials.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const steps = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered"];

  return (
    <div className="space-y-8">
      {/* Search Box */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-slate-950">Track Your Order</h1>
          <p className="text-xs text-slate-500">
            Enter your Padachinho Order ID and the phone number or tracking token used during checkout.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleTrack} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <input
              type="text"
              required
              placeholder="Order ID (e.g., PDC-123456-789)"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="sm:col-span-4">
            <input
              type="text"
              required
              placeholder="Mobile Number or Token"
              value={phoneOrToken}
              onChange={(e) => setPhoneOrToken(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full h-full py-3 px-4 rounded-xl bg-slate-950 hover:bg-teal-600 text-white font-extrabold text-sm transition shadow-md disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? "..." : "Track"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Order Result Card */}
      {order && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-lg space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xl text-slate-950">
                  Order #{order.orderId}
                </span>
                <span
                  className={`px-3 py-0.5 rounded-full text-xs font-bold ${
                    order.status === "Delivered"
                      ? "bg-teal-50 text-teal-700 border border-teal-200"
                      : order.status === "Cancelled"
                      ? "bg-rose-50 text-rose-700 border border-rose-200"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                  }`}
                >
                  {order.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Placed on {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-xs text-slate-400">Total Payable</p>
              <p className="text-xl font-black text-slate-950">
                ৳{order.financials?.finalTotal}{" "}
                <span className="text-xs font-normal text-slate-500">
                  ({order.payment?.method})
                </span>
              </p>
            </div>
          </div>

          {/* Timeline progress strip */}
          <div className="py-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
              Dispatch Timeline
            </p>
            <div className="grid grid-cols-5 gap-2 text-center text-xs">
              {steps.map((st, idx) => {
                const currentIdx = steps.indexOf(order.status);
                const isPassed = currentIdx >= idx;
                const isCurrent = order.status === st;

                return (
                  <div key={st} className="space-y-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        isPassed ? "bg-teal-500" : "bg-slate-200"
                      }`}
                    />
                    <p
                      className={`text-[11px] font-bold ${
                        isCurrent
                          ? "text-teal-600 font-extrabold"
                          : isPassed
                          ? "text-slate-800"
                          : "text-slate-400"
                      }`}
                    >
                      {st}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Courier & tracking details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
            <div>
              <p className="font-bold text-slate-900">Courier Partner:</p>
              <p className="text-slate-600 mt-0.5">
                {order.delivery?.courierName || "Steadfast Courier Ltd."}
              </p>
              {order.delivery?.trackingNumber && (
                <p className="text-teal-700 font-bold mt-1">
                  Waybill / Tracking: {order.delivery.trackingNumber}
                </p>
              )}
            </div>

            <div>
              <p className="font-bold text-slate-900">Delivery Destination:</p>
              <p className="text-slate-600 mt-0.5">
                {order.customer?.address}, {order.customer?.district},{" "}
                {order.customer?.division}
              </p>
            </div>
          </div>

          {/* Items */}
          <div className="border-t border-slate-100 pt-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Purchased Footwear
            </p>
            {order.items.map((item: TrackedOrderItem, i: number) => (
              <div key={i} className="flex items-center justify-between text-xs py-1">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 p-1 relative border border-slate-200">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="48px"
                      className="object-contain"
                    />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">{item.name}</p>
                    <p className="text-slate-500">
                      Size: {item.size} • Color: {item.color || "Standard"} • Qty:{" "}
                      {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-slate-900">
                  ৳{item.price * item.quantity}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-10 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="text-center py-10">Loading tracker...</div>}>
          <TrackOrderContent />
        </Suspense>
      </div>
    </main>
  );
}
