import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import {
  getAllProductsFromStore,
  createProductInStore,
  logAuditEvent,
} from "@/lib/data-store";
import { getAdminSession, hasAdminPermission } from "@/lib/auth";
import { getClientIp } from "@/lib/rate-limit";

interface ProductColor {
  name: string;
}

interface VariantStock {
  stock?: string | number;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const filter = searchParams.get("filter");
    const q = searchParams.get("q");
    const includeArchived = searchParams.get("includeArchived") === "true";

    let products = await getAllProductsFromStore(!includeArchived);

    if (category && category !== "all") {
      products = products.filter(
        (p) => p.category.toLowerCase() === category.toLowerCase()
      );
    }

    if (q) {
      const term = q.toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term) ||
          p.colors?.some((c: ProductColor) => c.name.toLowerCase().includes(term))
      );
    }

    if (filter === "deals") {
      products = products.filter((p) => p.isFlashDeal || p.discountPercent > 0);
    } else if (filter === "bestseller") {
      products = products.filter((p) => p.isBestSeller);
    } else if (filter === "new") {
      products = products.filter((p) => p.isNewArrival);
    }

    return NextResponse.json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to fetch products") },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    // Admin authorization check
    const admin = await getAdminSession();
    if (!admin || !hasAdminPermission(admin.role, ["super_admin", "product_manager"])) {
      return NextResponse.json(
        { error: "Unauthorized: Super Admin or Product Manager credentials required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    // Server-side validation
    if (!body.name || body.name.trim().length < 2) {
      return NextResponse.json(
        { error: "Product name is required (minimum 2 characters)." },
        { status: 400 }
      );
    }

    const price = Number(body.price);
    const originalPrice = Number(body.originalPrice) || price;

    if (isNaN(price) || price <= 0) {
      return NextResponse.json(
        { error: "Valid product price in BDT is required." },
        { status: 400 }
      );
    }

    if (!body.image) {
      return NextResponse.json(
        { error: "Main product image URL is required." },
        { status: 400 }
      );
    }

    const discountPercent =
      originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : 0;

    const sizes = Array.isArray(body.sizes) && body.sizes.length > 0
      ? body.sizes
      : ["38", "39", "40", "41", "42", "43", "44"];

    const colors = Array.isArray(body.colors) && body.colors.length > 0
      ? body.colors
      : [{ name: "Standard", hex: "#111111", image: body.image }];

    const variantStock =
      body.variantStock ||
      sizes.map((s: string) => ({
        size: s,
        color: colors[0]?.name || "Standard",
        stock: 25,
      }));

    const totalStock = variantStock.reduce(
      (sum: number, v: VariantStock) => sum + (Number(v.stock) || 0),
      0
    );

    const productPayload = {
      name: body.name.trim(),
      slug:
        body.slug ||
        body.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, ""),
      category: body.category || "High Tops",
      gender: body.gender || "Unisex",
      price,
      originalPrice,
      discountPercent,
      rating: Number(body.rating) || 4.8,
      reviewCount: Number(body.reviewCount) || 0,
      image: body.image,
      images: Array.isArray(body.images) && body.images.length > 0 ? body.images : [body.image],
      colors,
      sizes,
      variantStock,
      totalStock,
      description: body.description || "Handcrafted premium canvas footwear engineered for comfort.",
      features: Array.isArray(body.features)
        ? body.features
        : (body.features || "")
            .split(",")
            .map((s: string) => s.trim())
            .filter(Boolean),
      inStock: totalStock > 0 && body.inStock !== false,
      isFeatured: Boolean(body.isFeatured),
      isNewArrival: Boolean(body.isNewArrival),
      isBestSeller: Boolean(body.isBestSeller),
      isFlashDeal: Boolean(body.isFlashDeal),
      sku: body.sku || `PDC-${(body.category || "SH").slice(0, 2).toUpperCase()}-${Date.now().toString().slice(-4)}`,
      material: body.material || "100% Breathable Cotton Canvas",
      soleType: body.soleType || "Vulcanized Anti-Skid Rubber",
      status: body.status || "active",
    };

    const created = await createProductInStore(productPayload);

    // Audit log
    const clientIp = getClientIp(request);
    await logAuditEvent(
      { id: admin.adminId, email: admin.email, role: admin.role },
      "PRODUCT_CREATE",
      "Product",
      created.id,
      { name: created.name, price: created.price, sku: created.sku },
      clientIp
    );

    return NextResponse.json(
      {
        success: true,
        product: created,
        message: `Product "${created.name}" created successfully.`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to create product") },
      { status: 500 }
    );
  }
}
