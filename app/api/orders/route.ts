import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import {
  getAllOrdersFromStore,
  getOrdersByCustomerFromStore,
  getOrderByTrackingToken,
  createOrderInStore,
  getProductByIdFromStore,
  updateProductInStore,
  logAuditEvent,
} from "@/lib/data-store";
import type { StoreOrder } from "@/lib/data-store";
import { getCustomerSession, getAdminSession, generateSecureToken } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

interface VariantStock {
  size?: string;
  stock?: number;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get("orderId");
    const trackingToken = searchParams.get("token") || searchParams.get("phone");

    // 1. Guest order tracking mode
    if (orderId && trackingToken) {
      const order = await getOrderByTrackingToken(orderId, trackingToken);
      if (!order) {
        return NextResponse.json(
          { error: "Order not found with provided tracking details." },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, order });
    }

    // 2. Check Admin session (Admins can view all orders)
    const admin = await getAdminSession();
    if (admin) {
      const allOrders = await getAllOrdersFromStore();
      return NextResponse.json({ success: true, orders: allOrders, isAdmin: true });
    }

    // 3. Check Customer session (Customers view only their own orders)
    const customer = await getCustomerSession();
    if (customer) {
      const customerOrders = await getOrdersByCustomerFromStore(customer.customerId);
      return NextResponse.json({ success: true, orders: customerOrders, isAdmin: false });
    }

    return NextResponse.json(
      { error: "Authentication or valid tracking credentials required." },
      { status: 401 }
    );
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to fetch orders") },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkRateLimit(`order-submit:${clientIp}`, 15, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many submissions. Please wait ${rateCheck.resetInSec} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const customerSession = await getCustomerSession();

    // Idempotency check
    const idempotencyKey = body.idempotencyKey || null;
    if (idempotencyKey) {
      const all = await getAllOrdersFromStore();
      const duplicate = all.find((o) => o.idempotencyKey === idempotencyKey);
      if (duplicate) {
        return NextResponse.json({
          success: true,
          duplicate: true,
          order: duplicate,
          message: "Existing order returned (idempotent submission).",
        });
      }
    }

    // Customer info validation
    const customer = body.customer || {};
    if (!customer.name || customer.name.trim().length < 2) {
      return NextResponse.json({ error: "Customer name is required." }, { status: 400 });
    }

    const cleanPhone = (customer.phone || "").trim().replace(/[\s-]/g, "");
    const bdPhoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/;
    if (!bdPhoneRegex.test(cleanPhone)) {
      return NextResponse.json(
        { error: "Valid 11-digit Bangladeshi mobile number is required (01XXXXXXXXX)." },
        { status: 400 }
      );
    }

    const address = (customer.address || customer.deliveryAddress || "").trim();
    const division = (customer.division || (customer.district === "Dhaka" ? "Dhaka" : "Dhaka")).trim();
    const district = (customer.district || "").trim();

    if (!district || !address) {
      return NextResponse.json(
        { error: "District and complete delivery address are required." },
        { status: 400 }
      );
    }
    customer.address = address;
    customer.division = division;
    customer.district = district;

    // Cart items validation & server-side price recalculation
    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "Order must contain at least one item." },
        { status: 400 }
      );
    }

    let calculatedSubtotal = 0;
    const validatedItems: StoreOrder["items"] = [];

    for (const item of rawItems) {
      const dbProduct = await getProductByIdFromStore(item.id);
      if (!dbProduct) {
        return NextResponse.json(
          { error: `Product "${item.name || item.id}" is no longer available in catalog.` },
          { status: 400 }
        );
      }

      if (!dbProduct.inStock) {
        return NextResponse.json(
          { error: `Product "${dbProduct.name}" is currently out of stock.` },
          { status: 400 }
        );
      }

      const qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));
      const serverPrice = Number(dbProduct.price);
      calculatedSubtotal += serverPrice * qty;

      validatedItems.push({
        id: String(dbProduct.id || ""),
        name: dbProduct.name,
        price: serverPrice, // Immutable snapshot
        originalPrice: dbProduct.originalPrice || serverPrice,
        size: String(item.size || "40"),
        color: String(item.color || dbProduct.colors?.[0]?.name || "Standard"),
        quantity: qty,
        image: String(dbProduct.image || ""),
        sku: dbProduct.sku,
      });

      // Deduct stock per variant
      const currentStock = dbProduct.totalStock || 100;
      const newTotalStock = Math.max(0, currentStock - qty);
      const updatedVariantStock = (dbProduct.variantStock || []).map((v: VariantStock) => {
        if (v.size === item.size) {
          return { ...v, stock: Math.max(0, (v.stock || 20) - qty) };
        }
        return v;
      });

      await updateProductInStore(String(dbProduct.id || ""), {
        totalStock: newTotalStock,
        variantStock: updatedVariantStock,
        inStock: newTotalStock > 0,
      });
    }

    // Delivery charge calculation
    let deliveryCharge = 130; // Outside Dhaka
    if (customer.division === "Dhaka") {
      deliveryCharge = body.deliveryOption === "dhaka-express" ? 120 : 70;
    }

    // Coupon calculation
    let discount = 0;
    const couponCode = body.coupon ? String(body.coupon).toUpperCase().trim() : null;
    if (couponCode) {
      if (couponCode === "PADACHINHO10") {
        discount = Math.round(calculatedSubtotal * 0.1);
      } else if (couponCode === "WELCOMEBD") {
        discount = Math.round(calculatedSubtotal * 0.15);
      } else if (couponCode === "EIDSPECIAL") {
        discount = Math.round(calculatedSubtotal * 0.2);
      } else if (couponCode === "FREESHIP") {
        discount = deliveryCharge;
      }
    }

    const finalTotal = Math.max(0, calculatedSubtotal + deliveryCharge - discount);
    const orderId =
      body.orderId ||
      `PDC-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const guestTrackingToken = generateSecureToken(16);

    const orderPayload = {
      orderId,
      customerId: customerSession ? customerSession.customerId : null,
      guestTrackingToken,
      idempotencyKey,
      customer: {
        name: customer.name.trim(),
        phone: cleanPhone,
        email: customer.email?.trim() || "",
        division: customer.division,
        district: customer.district.trim(),
        cityArea: customer.cityArea?.trim() || "",
        address: customer.address.trim(),
        notes: customer.notes?.trim() || "",
      },
      items: validatedItems,
      financials: {
        subtotal: calculatedSubtotal,
        deliveryCharge,
        discount,
        coupon: couponCode,
        finalTotal,
      },
      payment: {
        method: body.paymentMethod === "bKash" ? "bKash Online" : "Cash on Delivery",
        status: "Pending",
      },
      delivery: {
        method:
          customer.division === "Dhaka"
            ? deliveryCharge === 120
              ? "Express Dhaka Courier (24 Hours)"
              : "Standard Dhaka Courier (24-48 Hours)"
            : "Nationwide Courier (Steadfast/RedX 2-4 Days)",
        estimatedDays: customer.division === "Dhaka" ? "1 - 2 Days" : "2 - 4 Days",
        courierName: "Steadfast Courier Ltd.",
        trackingNumber: `BD-TRK-${Date.now().toString().slice(-6)}`,
      },
      status: "Pending",
      statusHistory: [
        {
          status: "Pending",
          changedAt: new Date(),
          changedBy: customerSession ? `Customer (${customerSession.email})` : "Guest Customer",
          note: "Order created successfully via website checkout.",
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const savedOrder = await createOrderInStore(orderPayload);

    // Audit log
    await logAuditEvent(
      {
        id: customerSession?.customerId || "guest",
        email: customer.email || cleanPhone,
        role: customerSession ? "customer" : "guest",
      },
      "ORDER_PLACED",
      "Order",
      orderId,
      { total: finalTotal, itemsCount: validatedItems.length },
      clientIp
    );

    return NextResponse.json(
      {
        success: true,
        order: savedOrder,
        orderId: savedOrder.orderId,
        guestTrackingToken,
        message: `Order #${savedOrder.orderId} placed successfully with Cash on Delivery.`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to process order") },
      { status: 500 }
    );
  }
}
