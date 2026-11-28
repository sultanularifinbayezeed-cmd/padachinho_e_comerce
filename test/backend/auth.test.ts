import {
  hashPassword,
  comparePassword,
  generateSecureToken,
  hashToken,
  createCustomerToken,
  verifyCustomerToken,
  createAdminToken,
  verifyAdminToken,
  hasAdminPermission,
} from "@/lib/auth";

describe("Backend Auth Utilities", () => {
  describe("Password Hashing & Verification", () => {
    it("hashes password and verifies successfully with correct password", async () => {
      const password = "SuperSecretPassword123!";
      const hash = await hashPassword(password);

      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);

      const isMatch = await comparePassword(password, hash);
      expect(isMatch).toBe(true);
    });

    it("rejects incorrect password", async () => {
      const password = "CorrectPassword123!";
      const hash = await hashPassword(password);

      const isMatch = await comparePassword("WrongPassword!", hash);
      expect(isMatch).toBe(false);
    });

    it("returns false for empty password or hash", async () => {
      expect(await comparePassword("", "hash")).toBe(false);
      expect(await comparePassword("pass", "")).toBe(false);
    });
  });

  describe("Token Generation & Hashing", () => {
    it("generates a random hex token with specified length", () => {
      const token32 = generateSecureToken(32);
      expect(token32).toHaveLength(64); // 32 bytes = 64 hex characters

      const token16 = generateSecureToken(16);
      expect(token16).toHaveLength(32);
    });

    it("hashes token consistently using SHA-256", () => {
      const token = "my-secret-token";
      const hash1 = hashToken(token);
      const hash2 = hashToken(token);

      expect(hash1).toBe(hash2);
      expect(hash1).toHaveLength(64);
    });
  });

  describe("Customer Sessions (HMAC-SHA256)", () => {
    it("signs and verifies customer payload", () => {
      const customer = {
        id: "cust-123",
        email: "john@example.com",
        name: "John Doe",
        phone: "+8801700000000",
      };

      const token = createCustomerToken(customer, 1);
      expect(typeof token).toBe("string");

      const payload = verifyCustomerToken(token);
      expect(payload).not.toBeNull();
      expect(payload?.customerId).toBe("cust-123");
      expect(payload?.email).toBe("john@example.com");
      expect(payload?.name).toBe("John Doe");
      expect(payload?.phone).toBe("+8801700000000");
    });

    it("rejects tampered customer token", () => {
      const customer = {
        id: "cust-123",
        email: "john@example.com",
        name: "John Doe",
        phone: "+8801700000000",
      };

      const token = createCustomerToken(customer, 1);
      const tamperedToken = token.slice(0, -4) + "abcd";

      const payload = verifyCustomerToken(tamperedToken);
      expect(payload).toBeNull();
    });
  });

  describe("Admin Sessions (HMAC-SHA256)", () => {
    it("signs and verifies admin payload", () => {
      const admin = {
        id: "admin-1",
        email: "admin@padachinho.com",
        name: "Super Admin",
        role: "super_admin" as const,
      };

      const token = createAdminToken(admin, 2);
      expect(typeof token).toBe("string");

      const payload = verifyAdminToken(token);
      expect(payload).not.toBeNull();
      expect(payload?.adminId).toBe("admin-1");
      expect(payload?.role).toBe("super_admin");
    });
  });

  describe("Role-based Authorization Check", () => {
    it("allows super_admin for any permissions", () => {
      expect(hasAdminPermission("super_admin", ["order_manager"])).toBe(true);
      expect(hasAdminPermission("super_admin", ["support"])).toBe(true);
    });

    it("allows roles that are explicitly listed", () => {
      expect(
        hasAdminPermission("product_manager", ["order_manager", "product_manager"])
      ).toBe(true);
      expect(hasAdminPermission("support", ["support"])).toBe(true);
    });

    it("denies roles that are not listed", () => {
      expect(
        hasAdminPermission("support", ["product_manager", "order_manager"])
      ).toBe(false);
    });
  });
});
