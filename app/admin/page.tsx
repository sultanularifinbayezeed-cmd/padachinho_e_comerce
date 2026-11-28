"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Package,
  ShoppingBag,
  PlusCircle,
  TrendingUp,
  ExternalLink,
  Trash2,
  CheckCircle,
  Phone,
  Footprints,
  Edit3,
  Archive,
  RefreshCw,
  Upload,
  Lock,
  LogOut,
  UserCheck,
  Search,
  AlertTriangle,
  Star,
  FileText,
  Eye,
  Users,
  Mail,
  MessageSquare,
  Download,
  Copy,
  MapPin,
} from "lucide-react";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "super_admin" | "product_manager" | "order_manager" | "support";
}

interface ProductItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  gender: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  image: string;
  images: string[];
  colors: Array<{ name: string; hex: string; image?: string }>;
  sizes: string[];
  totalStock: number;
  description: string;
  features: string[];
  inStock: boolean;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFlashDeal?: boolean;
  sku: string;
  material: string;
  soleType: string;
  status: "active" | "archived" | "draft";
  createdAt?: string;
}

interface OrderItem {
  orderId: string;
  createdAt: string;
  customer: {
    name: string;
    phone: string;
    email?: string;
    division: string;
    district: string;
    cityArea?: string;
    address: string;
    notes?: string;
  };
  items: Array<{
    id: string;
    name: string;
    price: number;
    size: string;
    color?: string;
    quantity: number;
    image: string;
    sku?: string;
  }>;
  financials: {
    subtotal: number;
    deliveryCharge: number;
    discount: number;
    coupon?: string | null;
    finalTotal: number;
  };
  payment: {
    method: string;
    status: string;
  };
  delivery: {
    method: string;
    estimatedDays: string;
    courierName?: string;
    trackingNumber?: string;
  };
  status: string;
  returnRequest?: ReturnRequestInfo;
  exchangeRequest?: ExchangeRequestInfo;
  cancellation?: CancellationInfo;
}

interface ReturnRequestInfo {
  requested?: boolean;
  reason?: string;
}

interface ExchangeRequestInfo {
  requested?: boolean;
  currentSize?: string;
  requestedSize?: string;
  reason?: string;
}

interface CancellationInfo {
  requested?: boolean;
  reason?: string;
}

interface DashboardStats {
  totalProducts: number;
  activeProductsCount: number;
  lowStockCount: number;
  totalOrders: number;
  pendingCount: number;
  confirmedCount: number;
  shippedCount: number;
  deliveredCount: number;
  cancelledCount: number;
  returnRequestedCount: number;
  exchangeRequestedCount: number;
  grossSales: number;
  collectedRevenue: number;
}

interface AdminReview {
  _id: string;
  customerName: string;
  rating: number;
  comment: string;
  isVerifiedPurchase?: boolean;
  status: string;
}

interface AdminCustomer {
  id?: string;
  name: string;
  email: string;
  phone: string;
  authProvider: string;
  avatar?: string;
  ordersCount: number;
  totalSpent: number;
  district?: string;
  division?: string;
  deliveryAddress?: string;
  createdAt?: string;
  lastLoginAt?: string;
}

interface AuditLogEntry {
  action: string;
  entity: string;
  entityId: string;
  actor?: { email?: string; role?: string };
  ipAddress?: string;
  createdAt: string;
}

export default function AdminPage() {
  // Authentication states
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Dashboard states
  const [activeTab, setActiveTab] = useState<
    "overview" | "products" | "add-product" | "orders" | "reviews" | "customers" | "audit"
  >("overview");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Product edit modal / state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState({
    name: "",
    slug: "",
    category: "High Tops",
    gender: "Unisex",
    price: 1590,
    originalPrice: 1990,
    image: "/shosewhitehigh.png",
    images: ["/shosewhitehigh.png"],
    colorName: "Stealth Black",
    colorHex: "#111111",
    sizes: ["38", "39", "40", "41", "42", "43", "44"],
    totalStock: 100,
    description: "Premium canvas footwear handcrafted with breathable weave and vulcanized sole.",
    features: "12oz heavy-duty canvas, Memory foam insole, Anti-skid vulcanized rubber",
    material: "100% Breathable Cotton Canvas",
    soleType: "Vulcanized Anti-Skid Rubber",
    isBestSeller: false,
    isNewArrival: true,
    isFlashDeal: false,
    isFeatured: true,
    status: "active" as "active" | "archived" | "draft",
  });

  // Image upload state
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Search & filter states
  const [productSearch, setProductSearch] = useState("");
  const [productFilterCat, setProductFilterCat] = useState("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderFilterStatus, setOrderFilterStatus] = useState("all");
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerProviderFilter, setCustomerProviderFilter] = useState("all");

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Check current admin session on mount
  const checkSession = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/auth/me");
      const data = await res.json();
      if (data.authenticated && data.admin) {
        setAdminUser(data.admin);
      } else {
        setAdminUser(null);
      }
    } catch {
      setAdminUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    // Defer the async session check so state updates occur in a callback,
    // not synchronously inside the effect.
    void Promise.resolve().then(checkSession);
  }, [checkSession]);

  // Load dashboard data
  const loadDashboardData = useCallback(async () => {
    if (!adminUser) return;
    try {
      const [statsRes, prodRes, ordersRes, revRes, custRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/products?includeArchived=true"),
        fetch("/api/orders"),
        fetch("/api/reviews?admin=true"),
        fetch("/api/admin/customers"),
      ]);

      const statsData = await statsRes.json();
      const prodData = await prodRes.json();
      const ordersData = await ordersRes.json();
      const revData = await revRes.json();
      const custData = await custRes.json();

      if (statsData.success) {
        setStats(statsData.stats);
        setAuditLogs(statsData.recentAuditLogs || []);
      }
      if (prodData.success) {
        setProducts(prodData.products || []);
      }
      if (ordersData.success) {
        setOrders(ordersData.orders || []);
      }
      if (revData.success) {
        setReviews(revData.reviews || []);
      }
      if (custData.success) {
        setCustomers(custData.customers || []);
      }
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    }
  }, [adminUser]);

  useEffect(() => {
    if (adminUser) {
      void Promise.resolve().then(loadDashboardData);
    }
  }, [adminUser, loadDashboardData]);

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setIsLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Authentication failed.");
      } else {
        setAdminUser(data.admin);
        showToast("Authenticated as Administrator.", "success");
      }
    } catch (err) {
      setLoginError(
        (err instanceof Error ? err.message : "") || "Failed to reach server."
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      setAdminUser(null);
      showToast("Logged out successfully.");
    } catch {
      setAdminUser(null);
    }
  };

  // Image file upload handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append("images", files[i]);
    }

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Image upload failed.", "error");
      } else {
        const uploadedUrls = data.urls || [data.url];
        setProductForm((prev) => ({
          ...prev,
          image: uploadedUrls[0] || prev.image,
          images: [...new Set([...prev.images, ...uploadedUrls])],
        }));
        showToast(
          `Uploaded ${uploadedUrls.length} image(s) via ${data.provider === "cloudinary" ? "Cloudinary CDN" : "persistent storage"}.`,
          "success"
        );
      }
    } catch (err) {
      showToast(
        (err instanceof Error ? err.message : "") || "Upload network failure.",
        "error"
      );
    } finally {
      setUploadingImage(false);
    }
  };

  // Save product (Create or Edit)
  const handleSaveProduct = async (andAddAnother = false) => {
    if (!productForm.name.trim()) {
      showToast("Product name is required.", "error");
      return;
    }

    try {
      const isEditing = Boolean(editingProductId);
      const url = isEditing
        ? `/api/products/${editingProductId}`
        : "/api/products";
      const method = isEditing ? "PUT" : "POST";

      const payload = {
        ...productForm,
        colors: [
          {
            name: productForm.colorName,
            hex: productForm.colorHex,
            image: productForm.image,
          },
        ],
        features: productForm.features
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save product.", "error");
        return;
      }

      showToast(
        isEditing
          ? `Product "${data.product.name}" updated successfully.`
          : `Product "${data.product.name}" created and published!`,
        "success"
      );

      loadDashboardData();

      if (andAddAnother) {
        setProductForm((prev) => ({
          ...prev,
          name: "",
          slug: "",
          price: 1590,
          originalPrice: 1990,
          totalStock: 100,
        }));
        setEditingProductId(null);
      } else {
        setActiveTab("products");
        setEditingProductId(null);
      }
    } catch (err) {
      showToast(
        (err instanceof Error ? err.message : "") || "Failed to save product.",
        "error"
      );
    }
  };

  // Start editing product
  const startEditProduct = (prod: ProductItem) => {
    setEditingProductId(prod.id);
    setProductForm({
      name: prod.name,
      slug: prod.slug,
      category: prod.category,
      gender: prod.gender,
      price: prod.price,
      originalPrice: prod.originalPrice || prod.price,
      image: prod.image,
      images: prod.images || [prod.image],
      colorName: prod.colors?.[0]?.name || "Standard",
      colorHex: prod.colors?.[0]?.hex || "#111111",
      sizes: prod.sizes || ["38", "39", "40", "41", "42", "43", "44"],
      totalStock: prod.totalStock || 100,
      description: prod.description,
      features: Array.isArray(prod.features) ? prod.features.join(", ") : "",
      material: prod.material,
      soleType: prod.soleType,
      isBestSeller: Boolean(prod.isBestSeller),
      isNewArrival: Boolean(prod.isNewArrival),
      isFlashDeal: Boolean(prod.isFlashDeal),
      isFeatured: Boolean(prod.isFeatured),
      status: prod.status || "active",
    });
    setActiveTab("add-product");
  };

  // Archive / Unarchive product
  const toggleArchiveProduct = async (prod: ProductItem) => {
    const newStatus = prod.status === "archived" ? "active" : "archived";
    try {
      const res = await fetch(`/api/products/${prod.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        showToast(`Product set to ${newStatus}.`);
        loadDashboardData();
      }
    } catch {
      showToast("Failed to update product status.", "error");
    }
  };

  // Delete product
  const handleDeleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${name}"?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to delete product.", "error");
      } else {
        showToast(`Product "${name}" deleted.`);
        loadDashboardData();
      }
    } catch {
      showToast("Failed to delete product.", "error");
    }
  };

  // Update order status
  const handleUpdateOrderStatus = async (
    orderId: string,
    newStatus: string,
    trackingNumber?: string,
    courierName?: string
  ) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          trackingNumber,
          courierName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to update order status.", "error");
      } else {
        showToast(`Order #${orderId} status updated to ${newStatus}.`);
        loadDashboardData();
      }
    } catch {
      showToast("Failed to update order.", "error");
    }
  };

  // Handle Return / Exchange decisions
  const handleDecision = async (
    orderId: string,
    type: "return" | "exchange",
    decision: "approved" | "rejected"
  ) => {
    try {
      const payload =
        type === "return"
          ? { returnDecision: decision }
          : { exchangeDecision: decision };
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        showToast(`${type === "return" ? "Return" : "Exchange"} request ${decision}.`);
        loadDashboardData();
      }
    } catch {
      showToast("Failed to process decision.", "error");
    }
  };

  // Moderate review
  const handleReviewStatus = async (reviewId: string, status: string) => {
    try {
      const res = await fetch("/api/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId, status }),
      });
      if (res.ok) {
        showToast(`Review marked as ${status}.`);
        loadDashboardData();
      }
    } catch {
      showToast("Failed to update review.", "error");
    }
  };

  // Seeder button
  const handleRunSeeder = async () => {
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || "Seeding complete!", "success");
        loadDashboardData();
      } else {
        showToast(data.error || "Seeding failed.", "error");
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Seeding failed.", "error");
    }
  };

  // Filtered lists
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      productSearch === "" ||
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(productSearch.toLowerCase());
    const matchesCat =
      productFilterCat === "all" || p.category === productFilterCat;
    return matchesSearch && matchesCat;
  });

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      orderSearch === "" ||
      o.orderId.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customer.phone.includes(orderSearch) ||
      o.customer.name.toLowerCase().includes(orderSearch.toLowerCase());
    const matchesStatus =
      orderFilterStatus === "all" || o.status === orderFilterStatus;
    return matchesSearch && matchesStatus;
  });

  const filteredCustomers = customers.filter((c) => {
    const q = customerSearch.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (c.name && c.name.toLowerCase().includes(q)) ||
      (c.email && c.email.toLowerCase().includes(q)) ||
      (c.phone && c.phone.toLowerCase().includes(q)) ||
      (c.district && c.district.toLowerCase().includes(q)) ||
      (c.deliveryAddress && c.deliveryAddress.toLowerCase().includes(q));

    const matchesProvider =
      customerProviderFilter === "all" ||
      (c.authProvider || "local").toLowerCase() === customerProviderFilter.toLowerCase();

    return matchesSearch && matchesProvider;
  });

  const exportCustomersCSV = () => {
    if (filteredCustomers.length === 0) {
      showToast("No customers to export.", "error");
      return;
    }
    const headers = [
      "ID",
      "Name",
      "Email",
      "Phone",
      "Auth Provider",
      "Orders Count",
      "Total Spent (BDT)",
      "District",
      "Delivery Address",
      "Registered Date",
      "Last Login Date",
    ];
    const rows = filteredCustomers.map((c) => [
      `"${c.id || ""}"`,
      `"${(c.name || "").replace(/"/g, '""')}"`,
      `"${c.email || ""}"`,
      `"${c.phone || ""}"`,
      `"${c.authProvider || "local"}"`,
      c.ordersCount || 0,
      c.totalSpent || 0,
      `"${(c.district || "").replace(/"/g, '""')}"`,
      `"${(c.deliveryAddress || "").replace(/"/g, '""')}"`,
      `"${c.createdAt ? new Date(c.createdAt).toLocaleDateString() : ""}"`,
      `"${c.lastLoginAt ? new Date(c.lastLoginAt).toLocaleDateString() : ""}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `padachinho_customers_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Exported ${filteredCustomers.length} customer records to CSV.`);
  };

  const copyToClipboard = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    showToast(`Copied ${label} to clipboard: ${text}`, "success");
  };

  // 1. Loading screen
  if (authLoading) {
    return (
      <main className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-teal-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold tracking-wider text-slate-300">
            CONNECTING TO PADACHINHO ADMIN CONSOLE...
          </p>
        </div>
      </main>
    );
  }

  // 2. Unauthenticated Admin Login Screen
  if (!adminUser) {
    return (
      <main className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 via-sky-400 to-teal-300" />
          <div className="text-center space-y-2 mb-8">
            <div className="w-14 h-14 bg-teal-500/10 text-teal-400 rounded-2xl flex items-center justify-center mx-auto border border-teal-500/20">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              PADACHINHO ADMIN
            </h1>
            <p className="text-xs text-slate-400">
              Authorized staff access only. Activity is audited.
            </p>
          </div>

          {loginError && (
            <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Staff Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@padachinho.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-sm transition shadow-lg shadow-teal-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoggingIn ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" />
                    <span>Access Console</span>
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-800/80 text-center text-xs text-slate-500">
            <p>Default credentials: <code className="text-teal-400">admin@padachinho.com</code></p>
            <p className="mt-1">Pass: <code className="text-teal-400">Padachinho@Admin2026!</code></p>
          </div>
        </div>
      </main>
    );
  }

  // 3. Authenticated Admin Dashboard Interface
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      {/* Toast popup */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 text-sm font-semibold border ${
            toastMessage.type === "error"
              ? "bg-rose-900/90 text-rose-100 border-rose-700"
              : "bg-teal-900/90 text-teal-100 border-teal-700"
          }`}
        >
          {toastMessage.type === "error" ? (
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          ) : (
            <CheckCircle className="w-4 h-4 text-teal-400" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-30 px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500 text-slate-950 flex items-center justify-center font-black">
              <Footprints className="w-6 h-6 -rotate-12" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-lg tracking-wider text-white">
                  PADACHINHO
                </span>
                <span className="text-[10px] bg-teal-500/20 text-teal-300 font-bold px-2 py-0.5 rounded-full border border-teal-500/30 uppercase">
                  {adminUser.role.replace("_", " ")}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Production Management Hub</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition"
            >
              <span>View Live Store</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              onClick={handleRunSeeder}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-teal-400 border border-slate-700 transition"
              title="Sync demo catalog to database"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync Catalog</span>
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-xs text-rose-300 border border-rose-500/20 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* Tab Navigation Strip */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-slate-800 pb-3">
          {([
            { id: "overview", label: "Dashboard Overview", icon: TrendingUp },
            { id: "products", label: `Catalog (${products.length})`, icon: Package },
            {
              id: "add-product",
              label: editingProductId ? "Edit Product" : "Add New Product",
              icon: PlusCircle,
            },
            { id: "orders", label: `Orders (${orders.length})`, icon: ShoppingBag },
            { id: "customers", label: `Customers (${customers.length})`, icon: Users },
            { id: "reviews", label: `Reviews (${reviews.length})`, icon: Star },
            { id: "audit", label: "Security & Audit", icon: FileText },
          ] as const).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  if (tab.id !== "add-product" && editingProductId) {
                    setEditingProductId(null);
                  }
                  setActiveTab(tab.id);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                  isActive
                    ? "bg-teal-500 text-slate-950 shadow-lg shadow-teal-500/20"
                    : "bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ================= TAB 1: OVERVIEW ================= */}
        {activeTab === "overview" && stats && (
          <div className="space-y-8">
            {/* Stat Cards Grid */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                  Gross Order Value
                </span>
                <p className="text-2xl font-black text-white">
                  ৳{stats.grossSales?.toLocaleString() || 0}
                </p>
                <p className="text-[11px] text-teal-400">Total placed orders</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                  Collected Revenue
                </span>
                <p className="text-2xl font-black text-teal-400">
                  ৳{stats.collectedRevenue?.toLocaleString() || 0}
                </p>
                <p className="text-[11px] text-slate-400">Delivered COD & verified</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                  Active Products
                </span>
                <p className="text-2xl font-black text-white">
                  {stats.activeProductsCount} / {stats.totalProducts}
                </p>
                <p className="text-[11px] text-slate-400">
                  {stats.lowStockCount > 0 ? (
                    <span className="text-amber-400 font-bold">
                      ⚠ {stats.lowStockCount} Low stock alerts
                    </span>
                  ) : (
                    "All inventory healthy"
                  )}
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                  Pending Dispatches
                </span>
                <p className="text-2xl font-black text-amber-400">
                  {stats.pendingCount + stats.confirmedCount}
                </p>
                <p className="text-[11px] text-slate-400">
                  {stats.returnRequestedCount > 0 && (
                    <span className="text-rose-400 font-bold">
                      • {stats.returnRequestedCount} Return / Exchange req.
                    </span>
                  )}
                </p>
              </div>

              <div
                onClick={() => setActiveTab("customers")}
                className="bg-slate-900 border border-slate-800 hover:border-teal-500/50 rounded-2xl p-5 space-y-1 cursor-pointer transition group"
              >
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold group-hover:text-teal-400 transition">
                  Registered Customers
                </span>
                <p className="text-2xl font-black text-cyan-400">
                  {customers.length}
                </p>
                <p className="text-[11px] text-slate-400 group-hover:text-teal-300 transition">
                  View contacts & addresses →
                </p>
              </div>
            </div>

            {/* Quick Actions Strip */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-teal-900/40 via-slate-900 to-slate-900 border border-teal-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-extrabold text-white text-base">
                  Manage Catalog Completely Through This Dashboard
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Upload photos directly, adjust sizes, variant stock, and pricing in real time without touching source code.
                </p>
              </div>
              <button
                onClick={() => setActiveTab("add-product")}
                className="px-5 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition flex items-center gap-2 shadow-lg shadow-teal-500/20 shrink-0"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Product Now</span>
              </button>
            </div>

            {/* Recent Orders Overview */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-white text-base">Recent Orders</h3>
                <button
                  onClick={() => setActiveTab("orders")}
                  className="text-xs text-teal-400 hover:underline font-semibold"
                >
                  View All Orders →
                </button>
              </div>

              {orders.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  No orders recorded yet. Placed orders will appear here automatically.
                </p>
              ) : (
                <div className="divide-y divide-slate-800 overflow-x-auto">
                  {orders.slice(0, 5).map((ord) => (
                    <div
                      key={ord.orderId}
                      className="py-3 flex items-center justify-between gap-4 text-xs"
                    >
                      <div>
                        <span className="font-bold text-teal-400">
                          #{ord.orderId}
                        </span>
                        <span className="text-slate-400 ml-2">
                          {ord.customer.name} ({ord.customer.phone})
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-white">
                          ৳{ord.financials?.finalTotal}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            ord.status === "Delivered"
                              ? "bg-teal-500/20 text-teal-300"
                              : ord.status === "Cancelled"
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {ord.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 2: PRODUCTS CATALOG ================= */}
        {activeTab === "products" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search by name, SKU..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                <select
                  value={productFilterCat}
                  onChange={(e) => setProductFilterCat(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="all">All Categories</option>
                  <option value="High Tops">High Tops</option>
                  <option value="Low Tops">Low Tops</option>
                  <option value="Slip-ons">Slip-ons</option>
                </select>
              </div>

              <button
                onClick={() => {
                  setEditingProductId(null);
                  setActiveTab("add-product");
                }}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                    <tr>
                      <th className="p-4">Product</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Price (BDT)</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300">
                    {filteredProducts.map((prod) => (
                      <tr key={prod.id} className="hover:bg-slate-800/40 transition">
                        <td className="p-4 flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-slate-950 p-1 relative shrink-0 border border-slate-800">
                            <Image
                              src={prod.image}
                              alt={prod.name}
                              fill
                              sizes="48px"
                              className="object-contain"
                            />
                          </div>
                          <div>
                            <p className="font-bold text-white text-sm">
                              {prod.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              SKU: {prod.sku} • {prod.sizes?.length || 0} sizes
                            </p>
                          </div>
                        </td>
                        <td className="p-4">{prod.category}</td>
                        <td className="p-4">
                          <span className="font-bold text-white">৳{prod.price}</span>
                          {prod.originalPrice > prod.price && (
                            <span className="text-[10px] text-slate-500 line-through ml-1.5">
                              ৳{prod.originalPrice}
                            </span>
                          )}
                        </td>
                        <td className="p-4">
                          <span
                            className={`font-bold ${
                              (prod.totalStock || 0) < 15
                                ? "text-rose-400"
                                : "text-teal-400"
                            }`}
                          >
                            {prod.totalStock || 0} pairs
                          </span>
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              prod.status === "archived"
                                ? "bg-slate-800 text-slate-400"
                                : prod.inStock
                                ? "bg-teal-500/20 text-teal-300"
                                : "bg-rose-500/20 text-rose-300"
                            }`}
                          >
                            {prod.status === "archived"
                              ? "Archived"
                              : prod.inStock
                              ? "Active"
                              : "Out of Stock"}
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <Link
                            href={`/product/${prod.id}`}
                            target="_blank"
                            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white inline-block"
                            title="Preview on storefront"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => startEditProduct(prod)}
                            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-teal-400 inline-block"
                            title="Edit product"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => toggleArchiveProduct(prod)}
                            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-amber-400 inline-block"
                            title={
                              prod.status === "archived"
                                ? "Unarchive product"
                                : "Archive product"
                            }
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod.id, prod.name)}
                            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-rose-400 inline-block"
                            title="Delete permanently"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: ADD / EDIT PRODUCT ================= */}
        {activeTab === "add-product" && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {editingProductId ? `Edit Product: ${productForm.name}` : "Create New Footwear Item"}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Save directly to MongoDB and persistent storage. No source code editing required.
                </p>
              </div>

              {editingProductId && (
                <button
                  onClick={() => {
                    setEditingProductId(null);
                    setActiveTab("products");
                  }}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Product Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, name: e.target.value })
                  }
                  placeholder="e.g., Street Cruiser High Top"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              {/* Category & Gender */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Category
                  </label>
                  <select
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm({ ...productForm, category: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm text-white focus:outline-none"
                  >
                    <option value="High Tops">High Tops</option>
                    <option value="Low Tops">Low Tops</option>
                    <option value="Slip-ons">Slip-ons</option>
                    <option value="Canvas Sneakers">Canvas Sneakers</option>
                    <option value="Urban Street">Urban Street</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Gender
                  </label>
                  <select
                    value={productForm.gender}
                    onChange={(e) =>
                      setProductForm({ ...productForm, gender: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm text-white focus:outline-none"
                  >
                    <option value="Unisex">Unisex</option>
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                  </select>
                </div>
              </div>

              {/* Pricing (BDT) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Sale Price (BDT ৳) *
                  </label>
                  <input
                    type="number"
                    required
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        price: Number(e.target.value),
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Original Price (BDT ৳)
                  </label>
                  <input
                    type="number"
                    value={productForm.originalPrice}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        originalPrice: Number(e.target.value),
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Stock Quantity */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Total Initial Stock (Pairs)
                </label>
                <input
                  type="number"
                  value={productForm.totalStock}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      totalStock: Number(e.target.value),
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
                />
              </div>

              {/* Persistent Image Upload section */}
              <div className="md:col-span-2 space-y-3 p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Product Image (Cloudinary / Persistent Upload)
                  </label>
                  {uploadingImage && (
                    <span className="text-xs text-teal-400 flex items-center gap-1">
                      <RefreshCw className="w-3 h-3 animate-spin" /> Uploading image...
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-24 h-24 rounded-xl bg-slate-900 border border-slate-700 relative overflow-hidden flex items-center justify-center shrink-0">
                    {productForm.image ? (
                      <Image
                        src={productForm.image}
                        alt="Preview"
                        fill
                        className="object-contain"
                      />
                    ) : (
                      <Upload className="w-6 h-6 text-slate-600" />
                    )}
                  </div>

                  <div className="flex-1 space-y-2 w-full">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className="hidden"
                      id="admin-image-upload"
                    />
                    <div className="flex flex-wrap gap-2">
                      <label
                        htmlFor="admin-image-upload"
                        className="px-4 py-2.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs cursor-pointer transition flex items-center gap-1.5"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Choose Photo from PC</span>
                      </label>
                    </div>

                    <div className="text-[11px] text-slate-400">
                      Or enter custom image URL:
                      <input
                        type="text"
                        value={productForm.image}
                        onChange={(e) =>
                          setProductForm({ ...productForm, image: e.target.value })
                        }
                        className="w-full mt-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white"
                        placeholder="https://... or /uploads/..."
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Product Description
                </label>
                <textarea
                  rows={3}
                  value={productForm.description}
                  onChange={(e) =>
                    setProductForm({ ...productForm, description: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
                />
              </div>

              {/* Features */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Key Features (Comma-separated)
                </label>
                <input
                  type="text"
                  value={productForm.features}
                  onChange={(e) =>
                    setProductForm({ ...productForm, features: e.target.value })
                  }
                  placeholder="12oz canvas, Memory foam insole, Anti-skid rubber sole"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
                />
              </div>

              {/* Promotional Badges */}
              <div className="md:col-span-2 flex flex-wrap gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={productForm.isBestSeller}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        isBestSeller: e.target.checked,
                      })
                    }
                    className="rounded text-teal-500"
                  />
                  <span>Mark as Best Seller</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={productForm.isFlashDeal}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        isFlashDeal: e.target.checked,
                      })
                    }
                    className="rounded text-teal-500"
                  />
                  <span>Mark as Flash Deal</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={productForm.isNewArrival}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        isNewArrival: e.target.checked,
                      })
                    }
                    className="rounded text-teal-500"
                  />
                  <span>Mark as New Seasonal Arrival</span>
                </label>
              </div>
            </div>

            {/* Action buttons */}
            <div className="pt-6 border-t border-slate-800 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleSaveProduct(false)}
                className="px-6 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-sm transition shadow-lg shadow-teal-500/20"
              >
                {editingProductId ? "Save Changes" : "Save Product"}
              </button>

              {!editingProductId && (
                <button
                  type="button"
                  onClick={() => handleSaveProduct(true)}
                  className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm transition"
                >
                  Save and Add Another
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setEditingProductId(null);
                  setActiveTab("products");
                }}
                className="px-6 py-3.5 rounded-xl border border-slate-800 hover:bg-slate-950 text-slate-400 font-bold text-sm transition"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* ================= TAB 4: ORDERS MANAGEMENT ================= */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Search order ID, phone..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
                />
                <select
                  value={orderFilterStatus}
                  onChange={(e) => setOrderFilterStatus(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Return_Requested">Return Requested</option>
                  <option value="Exchange_Requested">Exchange Requested</option>
                </select>
              </div>

              <span className="text-xs text-slate-400">
                Showing {filteredOrders.length} order(s)
              </span>
            </div>

            <div className="space-y-4">
              {filteredOrders.map((ord) => (
                <div
                  key={ord.orderId}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-white text-base">
                          Order #{ord.orderId}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                            ord.status === "Delivered"
                              ? "bg-teal-500/20 text-teal-300 border border-teal-500/30"
                              : ord.status === "Cancelled"
                              ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                              : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          }`}
                        >
                          {ord.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Placed on {new Date(ord.createdAt).toLocaleString()}
                      </p>
                    </div>

                    {/* Status updater */}
                    <div className="flex items-center gap-2">
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          handleUpdateOrderStatus(ord.orderId, e.target.value)
                        }
                        className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered (Paid)</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  {/* Customer details & Address */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Customer Info
                      </p>
                      <p className="font-bold text-white mt-1">{ord.customer.name}</p>
                      <p className="text-teal-400">{ord.customer.phone}</p>
                      {ord.customer.email && (
                        <p className="text-slate-400">{ord.customer.email}</p>
                      )}
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Shipping Address
                      </p>
                      <p className="text-slate-300 mt-1">{ord.customer.address}</p>
                      <p className="text-slate-400 font-medium">
                        {ord.customer.district}, {ord.customer.division}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Payment & Financials
                      </p>
                      <p className="font-bold text-teal-400 text-sm mt-1">
                        ৳{ord.financials?.finalTotal} ({ord.payment?.method})
                      </p>
                      <p className="text-slate-400">
                        Status: {ord.payment?.status}
                      </p>
                    </div>
                  </div>

                  {/* Items purchased */}
                  <div className="border-t border-slate-800/80 pt-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Ordered Footwear Items
                    </p>
                    <div className="space-y-2">
                      {ord.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-xs py-1"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white">
                              {item.name}
                            </span>
                            <span className="text-slate-400">
                              (Size: {item.size}, {item.color || "Standard"})
                            </span>
                            <span className="text-slate-500">
                              × {item.quantity}
                            </span>
                          </div>
                          <span className="font-bold text-white">
                            ৳{item.price * item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Return or Exchange request prompt if pending */}
                  {ord.returnRequest?.requested && (
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-amber-300">
                          Return Requested:
                        </span>{" "}
                        <span className="text-slate-300">
                          {ord.returnRequest.reason}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleDecision(ord.orderId, "return", "approved")
                          }
                          className="px-3 py-1 rounded bg-teal-500 text-slate-950 font-bold"
                        >
                          Approve Return
                        </button>
                        <button
                          onClick={() =>
                            handleDecision(ord.orderId, "return", "rejected")
                          }
                          className="px-3 py-1 rounded bg-slate-800 text-slate-300"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  )}

                  {ord.exchangeRequest?.requested && (
                    <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-teal-300">
                          Exchange Requested:
                        </span>{" "}
                        <span className="text-slate-300">
                          Size {ord.exchangeRequest.currentSize} ➔{" "}
                          <strong>Size {ord.exchangeRequest.requestedSize}</strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleDecision(ord.orderId, "exchange", "approved")
                          }
                          className="px-3 py-1 rounded bg-teal-500 text-slate-950 font-bold"
                        >
                          Approve Exchange
                        </button>
                        <button
                          onClick={() =>
                            handleDecision(ord.orderId, "exchange", "rejected")
                          }
                          className="px-3 py-1 rounded bg-slate-800 text-slate-300"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB: CUSTOMERS CONTACT DIRECTORY ================= */}
        {activeTab === "customers" && (
          <div className="space-y-6">
            {/* Header & Export Action */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-extrabold text-white text-lg flex items-center gap-2">
                  <Users className="w-5 h-5 text-teal-400" />
                  <span>Customer Directory & Contact Discovery</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  View and search verified contact numbers, emails, addresses, and order history of all registered and logged-in customers.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={exportCustomersCSV}
                  disabled={filteredCustomers.length === 0}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-400 border border-slate-700 font-bold text-xs transition flex items-center gap-2 disabled:opacity-50"
                  title="Export filtered customer list to CSV file"
                >
                  <Download className="w-4 h-4" />
                  <span>Export CSV ({filteredCustomers.length})</span>
                </button>
              </div>
            </div>

            {/* Quick Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-[11px] text-slate-400 font-semibold uppercase">Total Customers</span>
                <p className="text-xl font-black text-white mt-1">{customers.length}</p>
                <p className="text-[10px] text-slate-500">Registered profiles</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-[11px] text-slate-400 font-semibold uppercase">With Phone Number</span>
                <p className="text-xl font-black text-teal-400 mt-1">
                  {customers.filter((c) => Boolean(c.phone)).length}
                </p>
                <p className="text-[10px] text-slate-500">Directly callable</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-[11px] text-slate-400 font-semibold uppercase">Social Logins</span>
                <p className="text-xl font-black text-sky-400 mt-1">
                  {customers.filter((c) => c.authProvider === "google" || c.authProvider === "facebook").length}
                </p>
                <p className="text-[10px] text-slate-500">Google & Facebook auth</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-[11px] text-slate-400 font-semibold uppercase">Purchased Customers</span>
                <p className="text-xl font-black text-amber-400 mt-1">
                  {customers.filter((c) => (c.ordersCount || 0) > 0).length}
                </p>
                <p className="text-[10px] text-slate-500">Placed 1+ orders</p>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 p-3 rounded-2xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search by customer name, phone, email, district, or delivery address..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                {[
                  { id: "all", label: `All (${customers.length})` },
                  { id: "google", label: `Google (${customers.filter((c) => c.authProvider === "google").length})` },
                  { id: "facebook", label: `Facebook (${customers.filter((c) => c.authProvider === "facebook").length})` },
                  { id: "local", label: `Email (${customers.filter((c) => (c.authProvider || "local") === "local").length})` },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setCustomerProviderFilter(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                      customerProviderFilter === item.id
                        ? "bg-teal-500 text-slate-950 shadow-sm"
                        : "bg-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Customers List / Grid */}
            {filteredCustomers.length === 0 ? (
              <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
                <Users className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-400">
                  No customers found matching &quot;{customerSearch}&quot;
                </p>
                <button
                  onClick={() => {
                    setCustomerSearch("");
                    setCustomerProviderFilter("all");
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-teal-400 hover:bg-slate-700 transition"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-xs text-slate-400 px-1">
                  Showing <span className="font-bold text-white">{filteredCustomers.length}</span> customer records
                </div>

                {filteredCustomers.map((c) => {
                  const rawPhone = (c.phone || "").replace(/\D/g, "");
                  const whatsappPhone = rawPhone.startsWith("880")
                    ? rawPhone
                    : rawPhone.startsWith("0")
                    ? `88${rawPhone}`
                    : rawPhone
                    ? `880${rawPhone}`
                    : "";

                  return (
                    <div
                      key={c.id || c.email}
                      className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition flex flex-col lg:flex-row lg:items-center justify-between gap-5 text-xs"
                    >
                      {/* Identity Column */}
                      <div className="flex items-start gap-3.5 min-w-[240px]">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-500/20 to-sky-500/20 border border-teal-500/30 flex items-center justify-center font-black text-teal-300 text-base shrink-0">
                          {c.avatar ? (
                            <Image
                              src={c.avatar}
                              alt={c.name}
                              width={44}
                              height={44}
                              unoptimized
                              className="w-full h-full object-cover rounded-2xl"
                              onError={(e) => {
                                (e.currentTarget as HTMLElement).style.display = "none";
                              }}
                            />
                          ) : null}
                          {!c.avatar && (c.name ? c.name[0].toUpperCase() : "U")}
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-extrabold text-white text-sm">
                              {c.name || "Customer"}
                            </span>

                            {/* Auth Provider Badge */}
                            {c.authProvider === "google" && (
                              <span className="text-[10px] bg-red-500/10 text-red-300 border border-red-500/20 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                                Google Sign-In
                              </span>
                            )}
                            {c.authProvider === "facebook" && (
                              <span className="text-[10px] bg-blue-500/10 text-blue-300 border border-blue-500/20 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                                Facebook Sign-In
                              </span>
                            )}
                            {(!c.authProvider || c.authProvider === "local") && (
                              <span className="text-[10px] bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded-full font-medium">
                                Email & Password
                              </span>
                            )}
                          </div>

                          <div className="text-[11px] text-slate-500 flex items-center gap-2">
                            <span>Joined: {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : "Recent"}</span>
                            <span>•</span>
                            <span className="text-teal-400 font-semibold">
                              {c.ordersCount || 0} order{c.ordersCount === 1 ? "" : "s"} (৳{(c.totalSpent || 0).toLocaleString()})
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Contact Info Column */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-[320px] flex-1">
                        {/* Phone details */}
                        <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 space-y-1.5">
                          <span className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                            <Phone className="w-3 h-3 text-teal-400" />
                            <span>Phone Number</span>
                          </span>

                          {c.phone ? (
                            <div className="space-y-2">
                              <p className="font-bold text-white text-xs tracking-wide">
                                {c.phone}
                              </p>
                              <div className="flex items-center gap-1.5">
                                <a
                                  href={`tel:${c.phone}`}
                                  className="px-2 py-1 rounded bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 font-semibold text-[10px] transition border border-teal-500/20 flex items-center gap-1"
                                  title="Call customer directly"
                                >
                                  <Phone className="w-2.5 h-2.5" />
                                  <span>Call</span>
                                </a>

                                {whatsappPhone && (
                                  <a
                                    href={`https://wa.me/${whatsappPhone}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 font-semibold text-[10px] transition border border-emerald-500/20 flex items-center gap-1"
                                    title="Open WhatsApp chat"
                                  >
                                    <MessageSquare className="w-2.5 h-2.5" />
                                    <span>WhatsApp</span>
                                  </a>
                                )}

                                <button
                                  onClick={() => copyToClipboard(c.phone, "Phone number")}
                                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] transition border border-slate-700 flex items-center gap-1"
                                  title="Copy phone number"
                                >
                                  <Copy className="w-2.5 h-2.5" />
                                  <span>Copy</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-slate-500 text-xs italic">
                              No phone number registered yet
                            </p>
                          )}
                        </div>

                        {/* Email details */}
                        <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 space-y-1.5">
                          <span className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                            <Mail className="w-3 h-3 text-sky-400" />
                            <span>Email Address</span>
                          </span>

                          <p className="font-bold text-white text-xs truncate" title={c.email}>
                            {c.email || "No email on file"}
                          </p>

                          {c.email && (
                            <div className="flex items-center gap-1.5 pt-0.5">
                              <a
                                href={`mailto:${c.email}`}
                                className="px-2 py-1 rounded bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 font-semibold text-[10px] transition border border-sky-500/20 flex items-center gap-1"
                                title="Send email"
                              >
                                <Mail className="w-2.5 h-2.5" />
                                <span>Email</span>
                              </a>

                              <button
                                onClick={() => copyToClipboard(c.email, "Email address")}
                                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] transition border border-slate-700 flex items-center gap-1"
                                title="Copy email address"
                              >
                                <Copy className="w-2.5 h-2.5" />
                                <span>Copy</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Location & Quick Action Column */}
                      <div className="min-w-[220px] bg-slate-950/40 p-3 rounded-xl border border-slate-800/50 space-y-2">
                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-amber-400" />
                            <span>Delivery Location</span>
                          </span>
                          <p className="text-slate-300 text-xs line-clamp-2">
                            {c.deliveryAddress || "No delivery address recorded yet"}
                          </p>
                          {c.district && (
                            <span className="text-[10px] bg-slate-800 text-amber-300 px-2 py-0.5 rounded font-medium inline-block">
                              {c.district}
                            </span>
                          )}
                        </div>

                        <div className="pt-1 flex items-center gap-2 border-t border-slate-800/60">
                          {c.ordersCount > 0 && (
                            <button
                              onClick={() => {
                                setOrderSearch(c.phone || c.email);
                                setActiveTab("orders");
                              }}
                              className="text-[11px] text-teal-400 hover:underline flex items-center gap-1 font-semibold"
                            >
                              <span>View {c.ordersCount} order{c.ordersCount === 1 ? "" : "s"}</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          )}

                          <button
                            onClick={() => {
                              const contactSummary = `Name: ${c.name}\nPhone: ${c.phone || "N/A"}\nEmail: ${c.email}\nAddress: ${c.deliveryAddress || "N/A"} (${c.district || ""})`;
                              copyToClipboard(contactSummary, "Full contact card");
                            }}
                            className="text-[11px] text-slate-400 hover:text-white transition ml-auto flex items-center gap-1"
                            title="Copy complete customer details"
                          >
                            <Copy className="w-3 h-3" />
                            <span>Copy Card</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 5: REVIEWS MODERATION ================= */}
        {activeTab === "reviews" && (
          <div className="space-y-6">
            <h3 className="font-bold text-white text-base">
              Customer Reviews Moderation
            </h3>
            {reviews.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No customer reviews submitted yet.
              </p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">
                          {rev.customerName}
                        </span>
                        <div className="flex text-amber-400">
                          {[...Array(rev.rating)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                          ))}
                        </div>
                        {rev.isVerifiedPurchase && (
                          <span className="text-[10px] bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded font-bold">
                            Verified Purchase
                          </span>
                        )}
                      </div>
                      <p className="text-slate-300 italic">"{rev.comment}"</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          rev.status === "approved"
                            ? "bg-teal-500/20 text-teal-300"
                            : rev.status === "rejected"
                            ? "bg-rose-500/20 text-rose-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {rev.status}
                      </span>
                      {rev.status !== "approved" && (
                        <button
                          onClick={() => handleReviewStatus(rev._id, "approved")}
                          className="px-2.5 py-1 rounded bg-teal-500 text-slate-950 font-bold"
                        >
                          Approve
                        </button>
                      )}
                      {rev.status !== "rejected" && (
                        <button
                          onClick={() => handleReviewStatus(rev._id, "rejected")}
                          className="px-2.5 py-1 rounded bg-slate-800 text-rose-300"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 6: SECURITY & AUDIT ================= */}
        {activeTab === "audit" && (
          <div className="space-y-6">
            <h3 className="font-bold text-white text-base">
              System Audit Logs & Security Events
            </h3>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="divide-y divide-slate-800 text-xs">
                {auditLogs.map((log, idx) => (
                  <div
                    key={idx}
                    className="p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-teal-400">
                          {log.action}
                        </span>
                        <span className="text-slate-400">
                          Entity: {log.entity} (#{log.entityId})
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        By {log.actor?.email} ({log.actor?.role}) • IP:{" "}
                        {log.ipAddress || "127.0.0.1"}
                      </p>
                    </div>
                    <span className="text-[11px] text-slate-500 shrink-0">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
