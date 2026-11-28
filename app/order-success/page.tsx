"use client";

import React, { useEffect, useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Truck,
  Phone,
  Printer,
  ArrowRight,
  Info,
} from "lucide-react";

interface OrderData {
  orderId: string;
  createdAt: string;
  customer: {
    name: string;
    phone: string;
    email: string;
    division: string;
    district: string;
    address: string;
    notes: string;
  };
  items: Array<{
    id: string;
    name: string;
    price: number;
    size: string;
    color: string;
    quantity: number;
    image: string;
  }>;
  financials: {
    subtotal: number;
    deliveryCharge: number;
    discount: number;
    coupon: string | null;
    finalTotal: number;
  };
  payment: {
    method: string;
    status: string;
  };
  delivery: {
    method: string;
    estimatedDays: string;
  };
}

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const paramOrderId = searchParams.get("orderId");
  const [order, setOrder] = useState<OrderData | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem("padachinho_last_order");
        if (saved) {
          const parsed = JSON.parse(saved);
          setOrder(parsed);
        }
      } catch (err) {
        console.error("Failed to load last order:", err);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const displayOrderId = order?.orderId || paramOrderId || "PDC-DEMO-2026";
  const whatsappNumber = "8801628376836";

  const whatsappMessage = order
    ? `Assalamu Alaikum Padachinho, I placed demo order #${order.orderId} for ${order.customer.name} (Phone: ${order.customer.phone}). Total: ৳${order.financials.finalTotal}.`
    : `Assalamu Alaikum Padachinho, I placed order #${displayOrderId}.`;

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <main className="min-h-screen bg-slate-50 py-12 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Celebration Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-sm text-center space-y-6">
          {/* Animated Checkmark */}
          <div className="w-20 h-20 rounded-full bg-teal-50 border-2 border-teal-500/30 text-teal-600 flex items-center justify-center mx-auto shadow-sm animate-in zoom-in-50 duration-300">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-teal-700">
              ORDER CONFIRMED
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Thank You For Your Order!
            </h1>
            <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
              Your order has been recorded. Reference ID:{" "}
              <strong className="text-slate-900 font-mono text-base bg-slate-100 px-2 py-0.5 rounded-md">
                #{displayOrderId}
              </strong>
            </p>
          </div>

          {/* Frontend Demo Notice (as required by prompt) */}
          <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-4 text-left flex items-start gap-3 text-xs text-amber-900">
            <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">Demonstration Order Notice:</p>
              <p className="text-amber-800 leading-relaxed">
                This is a frontend demo application. No real payment was charged and no live parcel will physically be shipped. In a live production deployment, this would trigger an SMS confirmation via Twilio/SSL Wireless and dispatch a notification to Steadfast / RedX courier.
              </p>
            </div>
          </div>

          {/* Delivery & Customer Info */}
          {order && (
            <div className="pt-6 border-t border-slate-100 text-left space-y-6">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Truck className="w-4 h-4 text-teal-600" />
                <span>Delivery & Recipient Information</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
                  <p className="text-slate-400 uppercase tracking-wider font-bold text-[10px]">
                    Customer Details
                  </p>
                  <p className="font-bold text-slate-900 text-sm">
                    {order.customer.name}
                  </p>
                  <p className="text-slate-600 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {order.customer.phone}
                  </p>
                  {order.customer.email && (
                    <p className="text-slate-500">{order.customer.email}</p>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
                  <p className="text-slate-400 uppercase tracking-wider font-bold text-[10px]">
                    Shipping Address
                  </p>
                  <p className="text-slate-800 font-medium leading-relaxed">
                    {order.customer.address}
                  </p>
                  <p className="font-semibold text-slate-900">
                    {order.customer.district}, {order.customer.division} Division
                  </p>
                  <p className="text-teal-700 font-bold">
                    Est. Arrival: {order.delivery.estimatedDays}
                  </p>
                </div>
              </div>

              {/* Order Items Breakdown */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Ordered Footwear ({order.items.reduce((s, i) => s + i.quantity, 0)} Pairs)
                </h3>
                <div className="border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.id}-${idx}`}
                      className="p-4 flex items-center justify-between gap-4"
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
                          <h4 className="font-bold text-sm text-slate-900">
                            {item.name}
                          </h4>
                          <p className="text-xs text-slate-500">
                            Size: {item.size} · Qty: {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-black text-sm text-slate-950">
                        ৳{(item.price * item.quantity).toLocaleString("en-BD")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Summary */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">
                    ৳{order.financials.subtotal.toLocaleString("en-BD")}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery ({order.customer.division})</span>
                  <span className="font-semibold text-slate-900">
                    {order.financials.deliveryCharge === 0 ? "FREE" : `৳${order.financials.deliveryCharge}`}
                  </span>
                </div>
                {order.financials.discount > 0 && (
                  <div className="flex justify-between text-rose-600 font-semibold">
                    <span>Discount ({order.financials.coupon || "Promo"})</span>
                    <span>-৳{order.financials.discount.toLocaleString("en-BD")}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline text-base font-black text-slate-950">
                  <span>Total Payable:</span>
                  <span className="text-xl text-teal-700">
                    ৳{order.financials.finalTotal.toLocaleString("en-BD")}
                  </span>
                </div>
                <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Payment Method:</span>
                  <span className="font-bold text-slate-800">{order.payment.method}</span>
                </div>
              </div>
            </div>
          )}

          {/* Action CTAs */}
          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={`/track-order?orderId=${encodeURIComponent(displayOrderId)}&token=${encodeURIComponent(
                searchParams.get("token") || order?.customer?.phone || ""
              )}`}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm transition shadow-sm flex items-center justify-center gap-2"
            >
              <Truck className="w-4 h-4" />
              <span>Track Live Delivery</span>
            </Link>

            <Link
              href="/shop"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-teal-700 text-white font-bold text-sm transition shadow-sm flex items-center justify-center gap-2"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition flex items-center justify-center gap-2 shadow-sm"
            >
              <Phone className="w-4 h-4" />
              <span>WhatsApp Us</span>
            </a>
          </div>

          <p className="text-xs text-slate-400">
            Questions about your order? Call our customer care desk at{" "}
            <a href="tel:+8801628376836" className="text-teal-700 font-bold underline">
              +880 1628-376836
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-600" />
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}