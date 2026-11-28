import React from "react";
import Link from "next/link";
import { Phone, Mail, MapPin, Clock, MessageSquare, Footprints } from "lucide-react";

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-12 sm:py-20 text-slate-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
            <Phone className="w-4 h-4 text-teal-600" />
            <span>24/7 CUSTOMER CARE</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight">
            Contact & Support
          </h1>
          <p className="text-sm text-slate-500">
            Reach out to our Dhaka headquarters for order inquiries, sizing questions, and wholesale requests.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Phone className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Helpline & WhatsApp</h3>
            <p className="text-xs text-slate-500">Available 10:00 AM – 10:00 PM</p>
            <p className="text-sm font-bold text-slate-900">
              <a href="tel:+8801628376836" className="hover:text-teal-600">
                +880 1628-376836
              </a>
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Official Email</h3>
            <p className="text-xs text-slate-500">Replies within 12 hours</p>
            <p className="text-sm font-bold text-slate-900">
              <a href="mailto:support@padachinho.com" className="hover:text-teal-600">
                support@padachinho.com
              </a>
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Dhaka Hub</h3>
            <p className="text-xs text-slate-500">Dispatch & Returns Hub</p>
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              Sector 11, Uttara / Mirpur 12, Dhaka-1230, Bangladesh
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
