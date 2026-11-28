import React from "react";
import Link from "next/link";
import { HelpCircle, ChevronRight, Phone } from "lucide-react";

export default function FAQPage() {
  const faqs = [
    {
      q: "How does Cash on Delivery (COD) work in Bangladesh?",
      a: "You place your order online without entering any card or bank information. We dispatch the footwear via Steadfast or RedX courier. When the delivery rider arrives at your doorstep, you inspect the parcel and pay in cash.",
    },
    {
      q: "How do I choose the correct shoe size?",
      a: "Padachinho footwear follows standard European (EUR) sizing (sizes 38 through 44). If you usually wear EUR 41 in canvas sneakers or sneakers, choose size 41. If you are in between sizes, we recommend sizing up.",
    },
    {
      q: "What is your size exchange policy?",
      a: "We offer a 7-day hassle-free size exchange. Simply log into your customer account or message our WhatsApp desk at +880 1628-376836 to request a replacement size.",
    },
    {
      q: "How long does delivery take?",
      a: "Inside Dhaka city: 24 to 48 hours (৳70). Outside Dhaka across all 64 districts: 2 to 4 working days (৳130).",
    },
    {
      q: "Can I track my order as a guest?",
      a: "Yes! Visit our Order Tracking page (/track-order) and enter your Order ID along with your phone number to see the live delivery timeline.",
    },
    {
      q: "How should I clean and maintain my canvas shoes?",
      a: "Wipe dirt off using a damp cloth and mild laundry detergent. Avoid soaking in bleach or machine spin drying. Air dry away from direct scorching sunlight to protect canvas color vibrancy.",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 py-12 sm:py-20 text-slate-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
            <HelpCircle className="w-4 h-4 text-teal-600" />
            <span>FREQUENTLY ASKED QUESTIONS</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight">
            Common Inquiries
          </h1>
          <p className="text-sm text-slate-500">
            Everything you need to know about sizing, delivery, and orders.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-2"
            >
              <h3 className="font-bold text-slate-900 text-base">{faq.q}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
