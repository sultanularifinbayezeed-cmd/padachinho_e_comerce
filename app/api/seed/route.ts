import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import { connectToDatabase } from "@/lib/mongodb";
import { ProductModel } from "@/models/Product";
import { PRODUCTS } from "@/app/data/products";
import { getAllProductsFromStore, ensureDefaultAdminUser } from "@/lib/data-store";

export async function POST() {
  try {
    const conn = await connectToDatabase();

    // Ensure default admin user is initialized
    await ensureDefaultAdminUser();

    if (!conn) {
      // Local store migration
      const localProducts = await getAllProductsFromStore();
      return NextResponse.json({
        success: true,
        source: "local_store",
        message: `Catalog active with ${localProducts.length} Padachinho products in local persistent store. (Set MONGODB_URI to sync to MongoDB Atlas).`,
        count: localProducts.length,
      });
    }

    // Upsert all products to avoid duplicate key errors and preserve existing data
    let upsertedCount = 0;
    for (const p of PRODUCTS) {
      await ProductModel.findOneAndUpdate(
        { id: p.id },
        {
          ...p,
          status: "active",
          variantStock: p.sizes.map((s) => ({
            size: s,
            color: p.colors[0]?.name || "Standard",
            stock: 25,
          })),
          totalStock: p.sizes.length * 25,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      upsertedCount++;
    }

    return NextResponse.json({
      success: true,
      source: "mongodb_atlas",
      message: `Successfully migrated and synchronized ${upsertedCount} Padachinho footwear products to MongoDB!`,
      count: upsertedCount,
    });
  } catch (error) {
    console.error("Seeding error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to seed catalog") },
      { status: 500 }
    );
  }
}
