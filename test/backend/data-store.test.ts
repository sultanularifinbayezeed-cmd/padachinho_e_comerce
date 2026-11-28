import {
  getAllProductsFromStore,
  getProductByIdFromStore,
  logAuditEvent,
  getAuditLogsFromStore,
} from "@/lib/data-store";

describe("Backend Data Store (Local Fallback & Operations)", () => {
  it("retrieves all products from local json store", async () => {
    const products = await getAllProductsFromStore();
    expect(Array.isArray(products)).toBe(true);
    expect(products.length).toBeGreaterThan(0);

    const firstProduct = products[0];
    expect(firstProduct).toHaveProperty("id");
    expect(firstProduct).toHaveProperty("name");
    expect(firstProduct).toHaveProperty("price");
  });

  it("retrieves a single product by id", async () => {
    const all = await getAllProductsFromStore();
    const targetId = String(all[0].id ?? "");

    const product = await getProductByIdFromStore(targetId);
    expect(product).not.toBeNull();
    expect(product?.id).toBe(targetId);
    expect(product?.name).toBe(all[0].name);
  });

  it("returns null for non-existent product id", async () => {
    const product = await getProductByIdFromStore("non-existent-product-id-99999");
    expect(product).toBeNull();
  });

  it("records and retrieves audit log events", async () => {
    const testAction = "TEST_AUDIT_ACTION_" + Date.now();
    await logAuditEvent(
      { id: "admin-1", email: "test-admin@padachinho.com", role: "super_admin" },
      testAction,
      "System",
      undefined,
      { note: "Jest test audit entry" }
    );

    const logs = await getAuditLogsFromStore();
    expect(Array.isArray(logs)).toBe(true);

    const match = logs.find((l) => l.action === testAction);
    expect(match).toBeDefined();
    expect(match?.actor?.email).toBe("test-admin@padachinho.com");
  });
});
