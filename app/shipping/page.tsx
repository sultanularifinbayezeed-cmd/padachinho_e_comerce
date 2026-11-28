import React from "react";
import Link from "next/link";
import { Truck, MapPin, Clock, ShieldCheck } from "lucide-react";

export default function ShippingPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-12 sm:py-20 text-slate-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
            <Truck className="w-4 h-4 text-teal-600" />
            <span>NATIONWIDE COURIER DISPATCH</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight">
            Shipping & Delivery Policy
          </h1>
          <p className="text-sm text-slate-500">
            Fast, reliable shoe delivery across all 64 districts in Bangladesh.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              ৳70
            </div>
            <h3 className="font-bold text-slate-900 text-base">Inside Dhaka City</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Standard delivery takes <strong>24 to 48 hours</strong>. Express next-day delivery is available for ৳120 to select zones (Uttara, Gulshan, Dhanmondi, Mirpur, Mohammadpur).
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              ৳130
            </div>
            <h3 className="font-bold text-slate-900 text-base">Outside Dhaka (64 Districts)</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Delivery to all divisional cities, district sadars, and upazilas takes <strong>2 to 4 working days</strong> via Steadfast Courier and RedX logistics.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6 text-sm leading-relaxed text-slate-600">
          <h3 className="text-lg font-bold text-slate-900">How Delivery Works</h3>
          <ol className="list-decimal pl-5 space-y-2">
            <li><strong>Order Placement:</strong> Choose your shoe style, size, and provide your delivery address on the checkout page.</li>
            <li><strong>Verification:</strong> Our team calls or sends a WhatsApp confirmation to verify shoe size.</li>
            <li><strong>Dispatch & Tracking:</strong> You receive a waybill tracking number to track your parcel on our{" "}
              <Link href="/track-order" className="text-teal-600 underline font-semibold">
                Order Tracking
              </Link>{" "}
              page.
            </li>
            <li><strong>Cash on Delivery Payment:</strong> Hand the exact cash amount to the delivery rider after inspecting your parcel.</li>
          </ol>
        </div>
      </div>
    </main>
  );
}
