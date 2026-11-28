import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./context/CartContext";
import AnnouncementBar from "@/components/AnnouncementBar";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ToastNotification from "@/components/ToastNotification";
import AuthPromptNotification from "@/components/AuthPromptNotification";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Padachinho | Premium Footwear & Urban Lifestyle - Bangladesh",
  description:
    "Padachinho is Bangladesh's modern sneaker & canvas footwear brand. Every Step Has A Story. Premium canvas high-tops, low-tops, and sneakers with nationwide Cash on Delivery.",
  keywords: [
    "Padachinho",
    "Shoes Bangladesh",
    "Sneakers BD",
    "Canvas Shoes Dhaka",
    "High Top Shoes",
    "Freeland style shoes",
    "Online shoe shopping Bangladesh",
  ],
};

import { Suspense } from "react";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-teal-500 selection:text-white">
        <CartProvider>
          <AnnouncementBar />
          <Suspense fallback={<div className="h-20 bg-white border-b border-slate-200" />}>
            <Navbar />
          </Suspense>
          <div className="flex-1 flex flex-col">{children}</div>
          <Footer />
          <ToastNotification />
          <AuthPromptNotification />
        </CartProvider>
      </body>
    </html>
  );
}