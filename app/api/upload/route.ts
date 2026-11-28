import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import { v2 as cloudinary } from "cloudinary";
import path from "path";
import fs from "fs";
import { getAdminSession, hasAdminPermission } from "@/lib/auth";
import { generateSecureToken } from "@/lib/auth";

// Configure Cloudinary if env variables are present
if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

interface UploadResult {
  secure_url: string;
}

export async function POST(request: Request) {
  try {
    // 1. Authorization check
    const admin = await getAdminSession();
    if (!admin || !hasAdminPermission(admin.role, ["super_admin", "product_manager"])) {
      return NextResponse.json(
        { error: "Unauthorized. Administrator or Product Manager privileges required." },
        { status: 401 }
      );
    }

    // 2. Parse FormData
    const formData = await request.formData();
    const files = formData.getAll("images") as File[];
    const singleFile = formData.get("image") as File | null;

    const allFiles: File[] = [];
    if (singleFile && singleFile.size > 0) allFiles.push(singleFile);
    for (const f of files) {
      if (f && f.size > 0 && !allFiles.some((existing) => existing.name === f.name && existing.size === f.size)) {
        allFiles.push(f);
      }
    }

    if (allFiles.length === 0) {
      return NextResponse.json(
        { error: "No image file provided. Please select at least one image." },
        { status: 400 }
      );
    }

    const uploadedUrls: string[] = [];

    const isCloudinaryConfigured = Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    );

    for (const file of allFiles) {
      // Validate file type
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        return NextResponse.json(
          {
            error: `Invalid file type for "${file.name}". Only JPEG, PNG, WEBP, and AVIF are permitted.`,
          },
          { status: 400 }
        );
      }

      // Validate size
      if (file.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          {
            error: `File "${file.name}" exceeds the maximum allowed size of 5MB.`,
          },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      if (isCloudinaryConfigured) {
        // Upload to Cloudinary
        const uploadResult = await new Promise<UploadResult>((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            {
              folder: "padachinho/products",
              resource_type: "image",
              transformation: [{ quality: "auto", fetch_format: "auto" }],
            },
            (error, result) => {
              if (error) reject(error);
              else resolve(result as UploadResult);
            }
          );
          uploadStream.end(buffer);
        });

        uploadedUrls.push(uploadResult.secure_url);
      } else {
        // Local persistent file storage
        const uploadsDir = path.join(process.cwd(), "public", "uploads");
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }

        const ext = path.extname(file.name) || ".jpg";
        const safeName = `product_${Date.now()}_${generateSecureToken(8)}${ext}`;
        const filePath = path.join(uploadsDir, safeName);

        fs.writeFileSync(filePath, buffer);
        uploadedUrls.push(`/uploads/${safeName}`);
      }
    }

    return NextResponse.json({
      success: true,
      urls: uploadedUrls,
      url: uploadedUrls[0],
      provider: isCloudinaryConfigured ? "cloudinary" : "local_storage",
      message: `Successfully uploaded ${uploadedUrls.length} image(s).`,
    });
  } catch (error) {
    console.error("Image upload exception:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to process image upload") },
      { status: 500 }
    );
  }
}
