import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import {
  getAllCustomersFromStore,
  getAllOrdersFromStore,
} from "@/lib/data-store";
import { getAdminSession, hasAdminPermission } from "@/lib/auth";

interface OrderRecord {
  status?: string;
  financials?: { finalTotal?: number };
  customer?: {
    email?: string;
    phone?: string;
    address?: string;
    district?: string;
    division?: string;
  };
}

interface SavedAddress {
  isDefault?: boolean;
  address?: string;
  district?: string;
  division?: string;
}

export async function GET(request: Request) {
  try {
    const admin = await getAdminSession();
    if (!admin || !hasAdminPermission(admin.role, ["super_admin", "product_manager", "order_manager", "support"])) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").toLowerCase().trim();
    const providerFilter = (searchParams.get("provider") || "all").toLowerCase().trim();

    const [rawCustomers, rawOrders] = await Promise.all([
      getAllCustomersFromStore(),
      getAllOrdersFromStore(),
    ]);

    // Build order map per customer email & phone
    const ordersByEmail: Record<string, OrderRecord[]> = {};
    const ordersByPhone: Record<string, OrderRecord[]> = {};

    rawOrders.forEach((o) => {
      const email = (o.customer?.email || "").toLowerCase().trim();
      const phone = (o.customer?.phone || "").replace(/\D/g, "");
      if (email) {
        if (!ordersByEmail[email]) ordersByEmail[email] = [];
        ordersByEmail[email].push(o);
      }
      if (phone) {
        if (!ordersByPhone[phone]) ordersByPhone[phone] = [];
        ordersByPhone[phone].push(o);
      }
    });

    const enrichedCustomers = rawCustomers.map((cust) => {
      const email = (cust.email || "").toLowerCase().trim();
      const phoneDigits = (cust.phone || "").replace(/\D/g, "");

      // Match orders
      const matchedOrders = ordersByEmail[email] || ordersByPhone[phoneDigits] || [];
      const totalSpent = matchedOrders
        .filter((o) => o.status !== "Cancelled")
        .reduce((sum, o) => sum + (o.financials?.finalTotal || 0), 0);

      // Best address from saved addresses or latest order
      const defaultAddr = cust.addresses?.find((a: SavedAddress) => a.isDefault) || cust.addresses?.[0];
      const latestOrder = matchedOrders[0];

      const deliveryAddress =
        defaultAddr?.address ||
        latestOrder?.customer?.address ||
        "No delivery address recorded yet";

      const district =
        defaultAddr?.district ||
        latestOrder?.customer?.district ||
        "";

      const division =
        defaultAddr?.division ||
        latestOrder?.customer?.division ||
        "";

      return {
        id: cust._id || cust.id,
        name: cust.name || "Customer",
        email: cust.email || "",
        phone: cust.phone || latestOrder?.customer?.phone || "",
        authProvider: cust.authProvider || "local",
        avatar: cust.avatar || "",
        ordersCount: matchedOrders.length,
        totalSpent,
        district,
        division,
        deliveryAddress,
        createdAt: cust.createdAt || new Date().toISOString(),
        lastLoginAt: cust.lastLoginAt || cust.updatedAt || cust.createdAt,
      };
    });

    // Apply filters
    let filtered = enrichedCustomers;

    if (providerFilter && providerFilter !== "all") {
      filtered = filtered.filter(
        (c) => (c.authProvider || "local").toLowerCase() === providerFilter
      );
    }

    if (q) {
      filtered = filtered.filter((c) => {
        const nameMatch = c.name.toLowerCase().includes(q);
        const emailMatch = c.email.toLowerCase().includes(q);
        const phoneMatch = c.phone.toLowerCase().includes(q);
        const districtMatch = c.district.toLowerCase().includes(q);
        const addressMatch = c.deliveryAddress.toLowerCase().includes(q);
        return nameMatch || emailMatch || phoneMatch || districtMatch || addressMatch;
      });
    }

    return NextResponse.json({
      success: true,
      count: filtered.length,
      customers: filtered,
    });
  } catch (error) {
    console.error("GET /api/admin/customers error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to fetch customers") },
      { status: 500 }
    );
  }
}
