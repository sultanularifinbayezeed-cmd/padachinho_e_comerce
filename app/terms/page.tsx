import React from "react";
import Link from "next/link";
import { FileText, CheckCircle } from "lucide-react";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-12 sm:py-20 text-slate-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
            <FileText className="w-4 h-4 text-teal-600" />
            <span>TERMS & CONDITIONS</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight">
            Terms of Service
          </h1>
          <p className="text-sm text-slate-500">
            Please read these terms carefully before placing orders on Padachinho.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8 text-sm leading-relaxed text-slate-600">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">1. Agreement to Terms</h2>
            <p>
              By accessing our storefront or purchasing footwear from Padachinho, you agree to comply with and be bound by these Terms and Conditions and our Privacy Policy.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">2. Pricing & Bangladeshi Currency</h2>
            <p>
              All prices listed on the Padachinho website are quoted in Bangladeshi Taka (BDT ৳) and include applicable product duties. Delivery fees (৳70 inside Dhaka, ৳130 outside Dhaka) are clearly calculated and displayed before order confirmation.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">3. Cash on Delivery (COD) Protocol</h2>
            <p>
              Customers placing Cash on Delivery orders must provide an active, reachable 11-digit Bangladeshi mobile number for pre-dispatch verification. You have the right to inspect the parcel packaging upon courier handover before completing payment to the delivery rider.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">4. Cancellations & Exchanges</h2>
            <p>
              Orders may be cancelled freely through the customer dashboard while in "Pending" or "Confirmed" status. Shipped orders cannot be cancelled mid-transit. Size exchange requests are supported within 7 days of delivery under our{" "}
              <Link href="/returns" className="text-teal-600 underline font-semibold">
                Exchange Policy
              </Link>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">5. Limitation of Liability</h2>
            <p>
              Padachinho warrants all vulcanized footwear against manufacturing sole separation for 30 days from purchase. We are not liable for damage arising from improper washing, abrasive chemicals, or external mechanical tearing.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
