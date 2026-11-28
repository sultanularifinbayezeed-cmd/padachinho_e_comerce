import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import {
  getAllProductsFromStore,
  getAllOrdersFromStore,
  getAuditLogsFromStore,
} from "@/lib/data-store";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [products, orders, auditLogs] = await Promise.all([
      getAllProductsFromStore(false),
      getAllOrdersFromStore(),
      getAuditLogsFromStore(),
    ]);

    const activeProducts = products.filter((p) => p.status === "active");
    const lowStockProducts = products.filter((p) => (p.totalStock || 0) < 25);

    const pendingOrders = orders.filter((o) => o.status === "Pending");
    const confirmedOrders = orders.filter((o) => o.status === "Confirmed");
    const shippedOrders = orders.filter((o) => o.status === "Shipped");
    const deliveredOrders = orders.filter((o) => o.status === "Delivered");
    const cancelledOrders = orders.filter((o) => o.status === "Cancelled");
    const returnRequested = orders.filter((o) => o.status === "Return_Requested" || o.returnRequest?.requested);
    const exchangeRequested = orders.filter((o) => o.status === "Exchange_Requested" || o.exchangeRequest?.requested);

    // Accurate financial calculations
    const grossSales = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + (o.financials?.finalTotal || 0), 0);

    const collectedRevenue = orders
      .filter((o) => o.status === "Delivered" || o.payment?.status === "Paid")
      .reduce((sum, o) => sum + (o.financials?.finalTotal || 0), 0);

    return NextResponse.json({
      success: true,
      stats: {
        totalProducts: products.length,
        activeProductsCount: activeProducts.length,
        lowStockCount: lowStockProducts.length,
        lowStockProducts: lowStockProducts.slice(0, 5),
        totalOrders: orders.length,
        pendingCount: pendingOrders.length,
        confirmedCount: confirmedOrders.length,
        shippedCount: shippedOrders.length,
        deliveredCount: deliveredOrders.length,
        cancelledCount: cancelledOrders.length,
        returnRequestedCount: returnRequested.length,
        exchangeRequestedCount: exchangeRequested.length,
        grossSales,
        collectedRevenue,
      },
      recentOrders: orders.slice(0, 10),
      recentAuditLogs: auditLogs.slice(0, 10),
    });
  } catch (error) {
    console.error("GET /api/admin/stats error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to load dashboard statistics") },
      { status: 500 }
    );
  }
}
