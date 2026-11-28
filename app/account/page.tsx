"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  ShoppingBag,
  MapPin,
  LogOut,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

interface AccountAddress {
  id: string;
  recipientName: string;
  phone: string;
  division: string;
  district: string;
  cityArea?: string;
  address: string;
  postalCode?: string;
  isDefault: boolean;
}

interface AccountCustomer {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  addresses: AccountAddress[];
}

interface AccountOrderItem {
  id?: string;
  name: string;
  price: number;
  size: string;
  color?: string;
  quantity: number;
  image: string;
}

interface AccountOrder {
  orderId: string;
  createdAt: string;
  status: string;
  customer: { address: string; district: string };
  items: AccountOrderItem[];
  delivery?: { courierName?: string };
  financials?: { finalTotal: number };
  payment?: { method: string };
  exchangeRequest?: { requested?: boolean };
  returnRequest?: { requested?: boolean };
}

export default function AccountPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"orders" | "addresses" | "profile">("orders");
  const [customer, setCustomer] = useState<AccountCustomer | null>(null);
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Address modal / form
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addressForm, setAddressForm] = useState({
    recipientName: "",
    phone: "",
    division: "Dhaka",
    district: "Dhaka",
    cityArea: "",
    address: "",
    postalCode: "",
    isDefault: false,
  });

  // Password change form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Return / Exchange modal
  const [actionModal, setActionModal] = useState<{
    orderId: string;
    type: "cancel" | "return" | "exchange";
    reason: string;
    requestedSize: string;
    currentSize: string;
  } | null>(null);

  const showNotification = (text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchAccountData = useCallback(async () => {
    try {
      const [meRes, ordersRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/orders"),
      ]);

      const meData = await meRes.json();
      const ordersData = await ordersRes.json();

      if (!meData.authenticated) {
        router.push("/login");
        return;
      }

      setCustomer(meData.customer);
      if (ordersData.success) {
        setOrders(ordersData.orders || []);
      }
    } catch {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    // Run the data fetch asynchronously so state updates happen in a promise
    // callback rather than synchronously during the effect.
    void Promise.resolve().then(fetchAccountData);
  }, [fetchAccountData]);

  // Logout
  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  // Save address
  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addressForm),
      });
      const data = await res.json();
      if (!res.ok) {
        showNotification(data.error || "Failed to save address", "error");
      } else {
        showNotification("Shipping address saved.");
        setShowAddressModal(false);
        setCustomer((prev) => ({ ...prev!, addresses: data.addresses }));
      }
    } catch {
      showNotification("Network error", "error");
    }
  };

  // Delete address
  const handleDeleteAddress = async (addressId: string) => {
    try {
      const res = await fetch(`/api/auth/addresses?id=${addressId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok) {
        showNotification("Address removed.");
        setCustomer((prev) => ({ ...prev!, addresses: data.addresses }));
      }
    } catch {
      showNotification("Failed to delete address", "error");
    }
  };

  // Update password
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showNotification("New passwords do not match", "error");
      return;
    }
    try {
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        showNotification(data.error || "Failed to change password", "error");
      } else {
        showNotification("Password changed successfully.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch {
      showNotification("Network error", "error");
    }
  };

  // Submit order action (Cancel, Return, Exchange)
  const handleSubmitAction = async () => {
    if (!actionModal) return;
    try {
      let body: Record<string, string> = {};
      if (actionModal.type === "cancel") {
        body = { action: "request_cancellation", reason: actionModal.reason };
      } else if (actionModal.type === "return") {
        body = { action: "request_return", reason: actionModal.reason };
      } else if (actionModal.type === "exchange") {
        body = {
          action: "request_exchange",
          reason: actionModal.reason,
          requestedSize: actionModal.requestedSize,
          currentSize: actionModal.currentSize,
        };
      }

      const res = await fetch(`/api/orders/${actionModal.orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        showNotification(data.error || "Request failed", "error");
      } else {
        showNotification(data.message || "Submitted successfully!");
        setActionModal(null);
        setLoading(true);
        fetchAccountData();
      }
    } catch {
      showNotification("Network error", "error");
    }
  };

  if (loading) {
    return (
      <main className="min-h-[70vh] bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  if (!customer) return null;

  return (
    <main className="min-h-screen bg-slate-50 py-10 sm:py-16">
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 text-sm font-semibold border ${
            toast.type === "error"
              ? "bg-rose-50 text-rose-700 border-rose-200"
              : "bg-teal-50 text-teal-800 border-teal-200"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="w-4 h-4 text-rose-500" />
          ) : (
            <CheckCircle className="w-4 h-4 text-teal-600" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Profile Card Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-teal-500/10 text-teal-600 flex items-center justify-center font-black text-2xl border border-teal-500/20">
              {customer.name[0]?.toUpperCase() || "P"}
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-950">
                {customer.name}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {customer.email} • {customer.phone}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-xs font-bold transition flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Tab Strip */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          {([
            { id: "orders", label: `My Orders (${orders.length})`, icon: ShoppingBag },
            {
              id: "addresses",
              label: `Saved Addresses (${customer.addresses?.length || 0})`,
              icon: MapPin,
            },
            { id: "profile", label: "Profile & Password", icon: User },
          ] as const).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                  isActive
                    ? "bg-slate-900 text-white shadow-md"
                    : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ================= TAB 1: ORDERS ================= */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-slate-900 text-lg">No Orders Placed Yet</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Discover our breathable cotton canvas sneakers engineered for Bangladesh.
                </p>
                <Link
                  href="/shop"
                  className="inline-block px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs shadow-md transition"
                >
                  Explore Footwear
                </Link>
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.orderId}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-950 text-base">
                          Order #{ord.orderId}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            ord.status === "Delivered"
                              ? "bg-teal-50 text-teal-700 border border-teal-200"
                              : ord.status === "Cancelled"
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          {ord.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {new Date(ord.createdAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                        • {ord.delivery?.courierName || "Courier Dispatch"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {["Pending", "Confirmed"].includes(ord.status) && (
                        <button
                          onClick={() =>
                            setActionModal({
                              orderId: ord.orderId,
                              type: "cancel",
                              reason: "Customer requested cancellation before shipment",
                              requestedSize: "",
                              currentSize: "",
                            })
                          }
                          className="px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-semibold"
                        >
                          Cancel Order
                        </button>
                      )}

                      {ord.status === "Delivered" && !ord.exchangeRequest?.requested && (
                        <button
                          onClick={() =>
                            setActionModal({
                              orderId: ord.orderId,
                              type: "exchange",
                              reason: "Size fit replacement",
                              requestedSize: "41",
                              currentSize: ord.items[0]?.size || "40",
                            })
                          }
                          className="px-3 py-1.5 rounded-lg bg-teal-50 border border-teal-200 hover:bg-teal-100 text-teal-800 text-xs font-semibold"
                        >
                          Request Size Exchange
                        </button>
                      )}

                      {ord.status === "Delivered" && !ord.returnRequest?.requested && (
                        <button
                          onClick={() =>
                            setActionModal({
                              orderId: ord.orderId,
                              type: "return",
                              reason: "Product return request",
                              requestedSize: "",
                              currentSize: "",
                            })
                          }
                          className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                        >
                          Request Return
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Items snapshot */}
                  <div className="space-y-3">
                    {ord.items.map((item: AccountOrderItem, i: number) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-slate-50 p-1 relative shrink-0 border border-slate-100">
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

                  {/* Total & Delivery info */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
                    <p>
                      Deliver to: <strong>{ord.customer.address}</strong> (
                      {ord.customer.district})
                    </p>
                    <p className="text-slate-900 font-extrabold text-sm">
                      Total: ৳{ord.financials?.finalTotal}{" "}
                      <span className="text-[10px] text-slate-500 font-normal">
                        ({ord.payment?.method})
                      </span>
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ================= TAB 2: ADDRESSES ================= */}
        {activeTab === "addresses" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-950">
                Saved Shipping Addresses
              </h2>
              <button
                onClick={() => setShowAddressModal(true)}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-teal-600 text-white text-xs font-bold transition flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Address</span>
              </button>
            </div>

            {customer.addresses?.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center border border-slate-200">
                <p className="text-xs text-slate-500">
                  No saved addresses yet. Add your delivery address for instant checkout.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {customer.addresses.map((addr: AccountAddress) => (
                  <div
                    key={addr.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm relative space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">
                        {addr.recipientName}
                      </span>
                      {addr.isDefault && (
                        <span className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full font-bold">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">{addr.phone}</p>
                    <p className="text-xs text-slate-700">{addr.address}</p>
                    <p className="text-xs text-slate-500 font-medium">
                      {addr.district}, {addr.division}
                    </p>

                    <div className="pt-2 border-t border-slate-100 flex justify-end">
                      <button
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="text-xs text-rose-500 hover:underline flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 3: PROFILE & PASSWORD ================= */}
        {activeTab === "profile" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm max-w-xl space-y-6">
            <h2 className="text-lg font-bold text-slate-950">Change Password</h2>

            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  New Password (min 6 characters)
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-teal-600 text-white font-bold text-xs transition"
              >
                Update Password
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Address Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-black text-slate-950">Add Shipping Address</h3>
            <form onSubmit={handleSaveAddress} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Recipient Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={addressForm.recipientName}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, recipientName: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={addressForm.phone}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, phone: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Division *
                  </label>
                  <select
                    value={addressForm.division}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, division: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-xs"
                  >
                    <option value="Dhaka">Dhaka</option>
                    <option value="Chattogram">Chattogram</option>
                    <option value="Rajshahi">Rajshahi</option>
                    <option value="Khulna">Khulna</option>
                    <option value="Barishal">Barishal</option>
                    <option value="Sylhet">Sylhet</option>
                    <option value="Rangpur">Rangpur</option>
                    <option value="Mymensingh">Mymensingh</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    District *
                  </label>
                  <input
                    type="text"
                    required
                    value={addressForm.district}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, district: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Detailed Street Address *
                </label>
                <textarea
                  rows={2}
                  required
                  value={addressForm.address}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, address: e.target.value })
                  }
                  placeholder="House, road, sector, area..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs"
                >
                  Save Address
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddressModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Return / Exchange / Cancel Modal */}
      {actionModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-black text-slate-950 uppercase tracking-tight">
              {actionModal.type === "cancel"
                ? "Cancel Order"
                : actionModal.type === "exchange"
                ? "Request Size Exchange"
                : "Request Return"}
            </h3>

            {actionModal.type === "exchange" && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Replacement Shoe Size:
                </label>
                <select
                  value={actionModal.requestedSize}
                  onChange={(e) =>
                    setActionModal({ ...actionModal, requestedSize: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                >
                  {["37", "38", "39", "40", "41", "42", "43", "44"].map((s) => (
                    <option key={s} value={s}>
                      Size {s} (EUR)
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Reason for {actionModal.type}:
              </label>
              <textarea
                rows={3}
                value={actionModal.reason}
                onChange={(e) =>
                  setActionModal({ ...actionModal, reason: e.target.value })
                }
                placeholder="Please state the reason..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={handleSubmitAction}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-teal-600 text-white font-bold text-xs"
              >
                Submit Request
              </button>
              <button
                onClick={() => setActionModal(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
