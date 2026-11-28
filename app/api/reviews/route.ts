import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import {
  getReviewsFromStore,
  getAllReviewsAdminFromStore,
  createReviewInStore,
  updateReviewStatusInStore,
  getOrdersByCustomerFromStore,
  updateProductInStore,
} from "@/lib/data-store";
import { getCustomerSession, getAdminSession, hasAdminPermission } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

interface OrderItem {
  id?: string;
}


export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId") || undefined;
    const adminMode = searchParams.get("admin") === "true";

    if (adminMode) {
      const admin = await getAdminSession();
      if (!admin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const allReviews = await getAllReviewsAdminFromStore();
      return NextResponse.json({ success: true, reviews: allReviews });
    }

    const reviews = await getReviewsFromStore(productId);
    const avgRating =
      reviews.length > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
        : 4.8;

    return NextResponse.json({
      success: true,
      count: reviews.length,
      averageRating: avgRating,
      reviews,
    });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to fetch reviews") },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const customer = await getCustomerSession();
    if (!customer) {
      return NextResponse.json(
        { error: "Please log in to submit a review." },
        { status: 401 }
      );
    }

    const rateCheck = checkRateLimit(`review:${customer.customerId}`, 5, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait before submitting another review." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { productId, rating, comment, images } = body;

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
    }

    const numRating = Number(rating);
    if (!numRating || numRating < 1 || numRating > 5) {
      return NextResponse.json(
        { error: "Rating must be between 1 and 5 stars." },
        { status: 400 }
      );
    }

    if (!comment || comment.trim().length < 5) {
      return NextResponse.json(
        { error: "Review comment must be at least 5 characters long." },
        { status: 400 }
      );
    }

    // Server-side check for verified purchase
    const customerOrders = await getOrdersByCustomerFromStore(customer.customerId);
    const hasPurchased = customerOrders.some(
      (o) =>
        (o.status === "Delivered" || o.status === "Shipped" || o.status === "Confirmed") &&
        o.items?.some((i: OrderItem) => String(i.id) === String(productId))
    );

    // Sanitized display name (e.g. "Tanvir A.") to protect customer privacy
    const nameParts = customer.name.trim().split(" ");
    const sanitizedName =
      nameParts.length > 1
        ? `${nameParts[0]} ${nameParts[nameParts.length - 1][0]}.`
        : nameParts[0];

    const reviewPayload = {
      productId,
      customerId: customer.customerId,
      customerName: sanitizedName,
      rating: numRating,
      comment: comment.trim(),
      images: Array.isArray(images) ? images : [],
      isVerifiedPurchase: hasPurchased,
      status: "approved", // Automatically approve or pending
    };

    const newReview = await createReviewInStore(reviewPayload);

    // Recalculate product rating & review count
    const allApproved = await getReviewsFromStore(productId);
    const newCount = allApproved.length;
    const newAvg = Number(
      (allApproved.reduce((sum, r) => sum + r.rating, 0) / newCount).toFixed(1)
    );

    await updateProductInStore(productId, {
      rating: newAvg,
      reviewCount: newCount,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Thank you! Your review has been published.",
        review: newReview,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to submit review") },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getAdminSession();
    if (!admin || !hasAdminPermission(admin.role, ["super_admin", "product_manager", "support"])) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { reviewId, status } = await request.json();
    if (!reviewId || !["approved", "rejected", "pending"].includes(status)) {
      return NextResponse.json({ error: "Invalid review ID or status." }, { status: 400 });
    }

    const updated = await updateReviewStatusInStore(reviewId, status);
    return NextResponse.json({ success: true, review: updated });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to update review") },
      { status: 500 }
    );
  }
}
