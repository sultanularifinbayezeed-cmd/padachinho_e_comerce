import React from "react";
import Link from "next/link";
import { ShieldCheck, Lock, Eye, FileText, ChevronRight } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-12 sm:py-20 text-slate-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <span>DATA PROTECTION & PRIVACY</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm text-slate-500">
            Effective Date: January 1, 2026 · Last Updated: October 2026
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8 text-sm leading-relaxed text-slate-600">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">1. Overview & Commitment</h2>
            <p>
              Padachinho ("we", "our", or "us") operates the website padachinho.com. We respect the personal privacy of our Bangladeshi customers and visitors. This Privacy Policy details how we collect, process, safeguard, and retain information when you browse our footwear catalog, register for a customer account, or place a Cash on Delivery (COD) order.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">2. Personal Information We Collect</h2>
            <p>We collect only information essential to operating our storefront and delivering parcels:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Contact Information:</strong> Recipient name, mobile phone number, and email address.</li>
              <li><strong>Delivery Information:</strong> Detailed address, division, district, and optional delivery notes.</li>
              <li><strong>Account Credentials:</strong> Passwords stored strictly using salted cryptographic hashes (bcryptjs). Plaintext passwords are never stored or logged.</li>
              <li><strong>Order History:</strong> Snapshots of shoes purchased, chosen shoe sizes, color choices, and financial totals.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">3. How Information is Used</h2>
            <p>Your details are used solely to:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Process and fulfill your footwear orders nationwide across all 64 districts.</li>
              <li>Coordinate courier handover and live tracking updates via SMS or phone call.</li>
              <li>Verify customer ownership during size exchange and return requests.</li>
              <li>Maintain necessary tax, financial, and order audit trail records.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">4. Third-Party Disclosures & Security</h2>
            <p>
              We do <strong>not</strong> sell, trade, or rent personal information to advertisers. Customer shipping names, phone numbers, and street addresses are shared only with registered logistics partners (e.g., Steadfast Courier, RedX) solely for delivery execution. All database sessions are secured using HTTP-only cookies with CSRF mitigation.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">5. Data Deletion Requests</h2>
            <p>
              Customers may request deletion of their account profile and addresses at any time by contacting us at <strong>privacy@padachinho.com</strong> or via WhatsApp at <strong>+880 1628-376836</strong>, subject to statutory order audit retention obligations.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
