import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { AdminRole } from "@/models/AdminUser";

const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  process.env.ADMIN_AUTH_SECRET ||
  "padachinho-secure-jwt-and-session-secret-key-bangladesh-2026";

const CUSTOMER_COOKIE_NAME = "padachinho_customer_session";
const ADMIN_COOKIE_NAME = "padachinho_admin_session";

export interface CustomerSessionPayload {
  customerId: string;
  email: string;
  name: string;
  phone: string;
  exp: number;
}

export interface AdminSessionPayload {
  adminId: string;
  email: string;
  name: string;
  role: AdminRole;
  exp: number;
}

// Password hashing
export async function hashPassword(plainText: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainText, salt);
}

export async function comparePassword(plainText: string, hash: string): Promise<boolean> {
  if (!plainText || !hash) return false;
  return bcrypt.compare(plainText, hash);
}

// Generate random secure token (e.g. For password reset, guest tracking)
export function generateSecureToken(bytes: number = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

// Hash reset token for secure DB storage
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// Sign payload with HMAC SHA256
function signPayload(payload: object): string {
  const jsonStr = JSON.stringify(payload);
  const base64Payload = Buffer.from(jsonStr).toString("base64url");
  const signature = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(base64Payload)
    .digest("base64url");
  return `${base64Payload}.${signature}`;
}

// Verify payload
function verifyPayload<T>(token: string): T | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [base64Payload, signature] = parts;
    const expectedSig = crypto
      .createHmac("sha256", SESSION_SECRET)
      .update(base64Payload)
      .digest("base64url");

    if (
      !crypto.timingSafeEqual(
        Buffer.from(signature, "utf8"),
        Buffer.from(expectedSig, "utf8")
      )
    ) {
      return null;
    }

    const jsonStr = Buffer.from(base64Payload, "base64url").toString("utf8");
    const payload = JSON.parse(jsonStr);

    if (payload.exp && Date.now() > payload.exp) {
      return null; // Expired
    }

    return payload as T;
  } catch {
    return null;
  }
}

// --- Customer Session Management ---
export function createCustomerToken(
  customer: { id: string; email: string; name: string; phone: string },
  expiresInDays = 7
): string {
  const exp = Date.now() + expiresInDays * 24 * 60 * 60 * 1000;
  return signPayload({
    customerId: customer.id,
    email: customer.email,
    name: customer.name,
    phone: customer.phone,
    exp,
  });
}

export function verifyCustomerToken(token: string): CustomerSessionPayload | null {
  return verifyPayload<CustomerSessionPayload>(token);
}

export async function getCustomerSession(): Promise<CustomerSessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
    if (!token) return null;
    return verifyCustomerToken(token);
  } catch {
    return null;
  }
}

// --- Admin Session Management ---
export function createAdminToken(
  admin: { id: string; email: string; name: string; role: AdminRole },
  expiresInHours = 12
): string {
  const exp = Date.now() + expiresInHours * 60 * 60 * 1000;
  return signPayload({
    adminId: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role,
    exp,
  });
}

export function verifyAdminToken(token: string): AdminSessionPayload | null {
  return verifyPayload<AdminSessionPayload>(token);
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!token) return null;
    return verifyAdminToken(token);
  } catch {
    return null;
  }
}

// Role-based authorization checker
export function hasAdminPermission(
  userRole: AdminRole,
  allowedRoles: AdminRole[]
): boolean {
  if (userRole === "super_admin") return true;
  return allowedRoles.includes(userRole);
}

export { CUSTOMER_COOKIE_NAME, ADMIN_COOKIE_NAME };
