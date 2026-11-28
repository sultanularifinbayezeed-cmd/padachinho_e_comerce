import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import {
  getOrderByIdFromStore,
  updateOrderInStore,
  getProductByIdFromStore,
  updateProductInStore,
  logAuditEvent,
} from "@/lib/data-store";
import { getCustomerSession, getAdminSession } from "@/lib/auth";
import { getClientIp } from "@/lib/rate-limit";

interface RouteParams {
  params: Promise<{ id: string }>;
}

interface VariantStock {
  size?: string;
  stock?: number;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const order = await getOrderByIdFromStore(id);

    if (!order) {
      return NextResponse.json({ error: `Order #${id} not found.` }, { status: 404 });
    }

    const admin = await getAdminSession();
    const customer = await getCustomerSession();

    // Check authorization: must be admin or customer who owns the order
    if (!admin) {
      if (!customer || order.customerId !== customer.customerId) {
        return NextResponse.json(
          { error: "Unauthorized to view this order." },
          { status: 403 }
        );
      }
    }

    return NextResponse.json({ success: true, order });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to fetch order") },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const order = await getOrderByIdFromStore(id);

    if (!order) {
      return NextResponse.json({ error: `Order #${id} not found.` }, { status: 404 });
    }

    const admin = await getAdminSession();
    const customer = await getCustomerSession();
    const body = await request.json();
    const clientIp = getClientIp(request);

    // ================= CUSTOMER ACTIONS =================
    // 1. Customer cancellation request
    if (body.action === "request_cancellation") {
      if (!customer || order.customerId !== customer.customerId) {
        return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
      }

      if (!["Pending", "Confirmed"].includes(order.status)) {
        return NextResponse.json(
          { error: "Orders that are already processing or shipped cannot be cancelled directly. Please contact our helpline." },
          { status: 400 }
        );
      }

      const updated = await updateOrderInStore(id, {
        status: "Cancelled",
        cancellation: {
          requested: true,
          reason: body.reason || "Customer requested cancellation before dispatch",
          requestedAt: new Date(),
          resolvedAt: new Date(),
          status: "approved",
          adminNote: "Cancelled directly by customer before shipment.",
        },
        statusHistory: [
          ...(order.statusHistory || []),
          {
            status: "Cancelled",
            changedAt: new Date(),
            changedBy: `Customer (${customer.email})`,
            note: body.reason || "Cancelled by customer.",
          },
        ],
      });

      // Restore inventory
      for (const item of order.items || []) {
        const prod = await getProductByIdFromStore(item.id);
        if (prod) {
          const newTotal = (prod.totalStock || 0) + item.quantity;
          const updatedVariants = (prod.variantStock || []).map((v: VariantStock) =>
            v.size === item.size ? { ...v, stock: (v.stock || 0) + item.quantity } : v
          );
          await updateProductInStore(String(prod.id || ""), {
            totalStock: newTotal,
            variantStock: updatedVariants,
            inStock: true,
          });
        }
      }

      return NextResponse.json({
        success: true,
        order: updated,
        message: "Order cancelled and inventory restored.",
      });
    }

    // 2. Customer return request (Within 7 days of delivery)
    if (body.action === "request_return") {
      if (!customer || order.customerId !== customer.customerId) {
        return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
      }

      if (order.status !== "Delivered") {
        return NextResponse.json(
          { error: "Only delivered orders are eligible for return." },
          { status: 400 }
        );
      }

      const updated = await updateOrderInStore(id, {
        status: "Return_Requested",
        returnRequest: {
          requested: true,
          reason: body.reason || "Customer return request",
          details: body.details || "",
          requestedAt: new Date(),
          status: "pending",
        },
        statusHistory: [
          ...(order.statusHistory || []),
          {
            status: "Return_Requested",
            changedAt: new Date(),
            changedBy: `Customer (${customer.email})`,
            note: body.reason || "Return submitted.",
          },
        ],
      });

      return NextResponse.json({
        success: true,
        order: updated,
        message: "Return request submitted. Our team will review within 24 hours.",
      });
    }

    // 3. Customer exchange request (Footwear size exchange)
    if (body.action === "request_exchange") {
      if (!customer || order.customerId !== customer.customerId) {
        return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
      }

      if (order.status !== "Delivered") {
        return NextResponse.json(
          { error: "Only delivered orders are eligible for size exchange." },
          { status: 400 }
        );
      }

      if (!body.requestedSize) {
        return NextResponse.json(
          { error: "Replacement shoe size is required for exchange." },
          { status: 400 }
        );
      }

      const updated = await updateOrderInStore(id, {
        status: "Exchange_Requested",
        exchangeRequest: {
          requested: true,
          currentSize: body.currentSize || order.items[0]?.size || "40",
          requestedSize: body.requestedSize,
          reason: body.reason || "Size fit replacement",
          requestedAt: new Date(),
          status: "pending",
        },
        statusHistory: [
          ...(order.statusHistory || []),
          {
            status: "Exchange_Requested",
            changedAt: new Date(),
            changedBy: `Customer (${customer.email})`,
            note: `Exchange requested: Size ${body.currentSize} -> Size ${body.requestedSize}`,
          },
        ],
      });

      return NextResponse.json({
        success: true,
        order: updated,
        message: `Exchange request for size ${body.requestedSize} submitted successfully.`,
      });
    }

    // ================= ADMIN ACTIONS =================
    if (!admin) {
      return NextResponse.json({ error: "Admin credentials required." }, { status: 401 });
    }

    const updates: Record<string, unknown> = {};

    // Status transition
    if (body.status && body.status !== order.status) {
      const allowedStatuses = [
        "Pending",
        "Confirmed",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled",
        "Return_Requested",
        "Returned",
        "Exchange_Requested",
        "Exchanged",
      ];

      if (!allowedStatuses.includes(body.status)) {
        return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
      }

      updates.status = body.status;
      updates.statusHistory = [
        ...(order.statusHistory || []),
        {
          status: body.status,
          changedAt: new Date(),
          changedBy: `Staff: ${admin.name} (${admin.role})`,
          note: body.note || `Status updated to ${body.status}`,
        },
      ];

      // If admin cancels, restore stock
      if (body.status === "Cancelled" && order.status !== "Cancelled") {
        for (const item of order.items || []) {
          const prod = await getProductByIdFromStore(item.id);
          if (prod) {
            const newTotal = (prod.totalStock || 0) + item.quantity;
            const updatedVariants = (prod.variantStock || []).map((v: VariantStock) =>
              v.size === item.size ? { ...v, stock: (v.stock || 0) + item.quantity } : v
            );
            await updateProductInStore(String(prod.id || ""), {
              totalStock: newTotal,
              variantStock: updatedVariants,
              inStock: true,
            });
          }
        }
      }

      // If delivered, mark payment as paid for COD
      if (body.status === "Delivered" && order.payment?.method === "Cash on Delivery") {
        updates["payment.status"] = "Paid";
      }
    }

    // Tracking info update
    if (body.trackingNumber) {
      updates["delivery.trackingNumber"] = body.trackingNumber;
    }
    if (body.courierName) {
      updates["delivery.courierName"] = body.courierName;
    }

    // Return decision
    if (body.returnDecision) {
      updates["returnRequest.status"] = body.returnDecision;
      updates["returnRequest.resolvedAt"] = new Date();
      updates["returnRequest.adminNote"] = body.adminNote || "";
      if (body.returnDecision === "approved") {
        updates.status = "Returned";
      }
    }

    // Exchange decision
    if (body.exchangeDecision) {
      updates["exchangeRequest.status"] = body.exchangeDecision;
      updates["exchangeRequest.resolvedAt"] = new Date();
      updates["exchangeRequest.adminNote"] = body.adminNote || "";
      if (body.exchangeDecision === "approved") {
        updates.status = "Exchanged";
      }
    }

    const updated = await updateOrderInStore(id, updates);

    await logAuditEvent(
      { id: admin.adminId, email: admin.email, role: admin.role },
      "ORDER_UPDATE",
      "Order",
      id,
      updates,
      clientIp
    );

    return NextResponse.json({
      success: true,
      order: updated,
      message: `Order #${id} updated successfully.`,
    });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to update order") },
      { status: 500 }
    );
  }
}
