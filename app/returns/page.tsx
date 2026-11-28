import React from "react";
import Link from "next/link";
import { RotateCcw, CheckCircle, AlertTriangle, Phone } from "lucide-react";

export default function ReturnsPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-12 sm:py-20 text-slate-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
            <RotateCcw className="w-4 h-4 text-teal-600" />
            <span>7-DAY HASSLE-FREE SERVICE</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight">
            Return & Exchange Policy
          </h1>
          <p className="text-sm text-slate-500">
            We want your Padachinho shoes to fit comfortably on every step.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8 text-sm leading-relaxed text-slate-600">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">1. 7-Day Footwear Size Exchange</h2>
            <p>
              Shoe size doesn't feel right? We offer a straightforward <strong>7-Day Size Exchange</strong>. You can submit an exchange request directly from your{" "}
              <Link href="/account" className="text-teal-600 underline font-semibold">
                Customer Account Dashboard
              </Link>{" "}
              or message our WhatsApp care desk.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">2. Eligibility Conditions</h2>
            <p>To qualify for a replacement or return:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>The shoes must be unworn outdoors with clean, unsoiled outsoles.</li>
              <li>Original shoe box and tags must be intact.</li>
              <li>The exchange or return request must be submitted within 7 calendar days of delivery.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">3. Exchange Delivery Fee</h2>
            <p>
              For size swaps due to personal fit preference, the customer covers the return courier cost (৳70 in Dhaka, ৳130 outside Dhaka). If the exchange is due to a manufacturing defect or wrong item dispatched, Padachinho covers 100% of delivery expenses.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">4. Need Instant Support?</h2>
            <p>
              Our Dhaka exchange desk is open daily 10:00 AM – 10:00 PM. Call or chat with us at{" "}
              <a href="tel:+8801628376836" className="text-teal-700 font-bold underline">
                +880 1628-376836
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
