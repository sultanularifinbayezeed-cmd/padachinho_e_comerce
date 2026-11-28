import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import {
  getProductByIdFromStore,
  updateProductInStore,
  deleteProductFromStore,
  logAuditEvent,
} from "@/lib/data-store";
import { getAdminSession, hasAdminPermission } from "@/lib/auth";
import { getClientIp } from "@/lib/rate-limit";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const product = await getProductByIdFromStore(id);

    if (!product) {
      return NextResponse.json(
        { error: `Product with ID or slug "${id}" not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product,
    });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to fetch product") },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const admin = await getAdminSession();
    if (!admin || !hasAdminPermission(admin.role, ["super_admin", "product_manager"])) {
      return NextResponse.json(
        { error: "Unauthorized: Super Admin or Product Manager credentials required." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    const existing = await getProductByIdFromStore(id);
    if (!existing) {
      return NextResponse.json({ error: `Product "${id}" not found.` }, { status: 404 });
    }

    if (body.price) {
      const price = Number(body.price);
      const origPrice = Number(body.originalPrice) || Number(existing.originalPrice) || price;
      body.price = price;
      body.originalPrice = origPrice;
      body.discountPercent =
        origPrice > price ? Math.round(((origPrice - price) / origPrice) * 100) : 0;
    }

    const updated = await updateProductInStore(id, body);

    const clientIp = getClientIp(request);
    await logAuditEvent(
      { id: admin.adminId, email: admin.email, role: admin.role },
      "PRODUCT_UPDATE",
      "Product",
      id,
      body,
      clientIp
    );

    return NextResponse.json({
      success: true,
      product: updated,
      message: `Product "${id}" updated successfully.`,
    });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to update product") },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const admin = await getAdminSession();
    if (!admin || !hasAdminPermission(admin.role, ["super_admin", "product_manager"])) {
      return NextResponse.json(
        { error: "Unauthorized: Administrator permissions required." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const { status } = await request.json();

    if (!["active", "archived", "draft"].includes(status)) {
      return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
    }

    const updated = await updateProductInStore(id, { status });

    const clientIp = getClientIp(request);
    await logAuditEvent(
      { id: admin.adminId, email: admin.email, role: admin.role },
      "PRODUCT_STATUS_CHANGE",
      "Product",
      id,
      { status },
      clientIp
    );

    return NextResponse.json({
      success: true,
      product: updated,
      message: `Product status changed to "${status}".`,
    });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to change product status") },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const admin = await getAdminSession();
    if (!admin || !hasAdminPermission(admin.role, ["super_admin"])) {
      return NextResponse.json(
        { error: "Unauthorized: Super Admin permissions required to delete products." },
        { status: 403 }
      );
    }

    const { id } = await params;
    await deleteProductFromStore(id);

    const clientIp = getClientIp(request);
    await logAuditEvent(
      { id: admin.adminId, email: admin.email, role: admin.role },
      "PRODUCT_DELETE",
      "Product",
      id,
      {},
      clientIp
    );

    return NextResponse.json({
      success: true,
      message: `Product "${id}" was deleted successfully.`,
    });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to delete product") },
      { status: 500 }
    );
  }
}
