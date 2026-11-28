import { GET } from "@/app/api/products/route";

describe("GET /api/products API Route", () => {
  it("returns all products successfully", async () => {
    const request = new Request("http://localhost:3000/api/products");
    const response = await GET(request);

    expect(response.status).toBe(200);
    const data = await response.json();

    expect(data.success).toBe(true);
    expect(typeof data.count).toBe("number");
    expect(data.count).toBeGreaterThan(0);
    expect(Array.isArray(data.products)).toBe(true);
  });

  it("filters products by search query", async () => {
    const request = new Request("http://localhost:3000/api/products?q=shoe");
    const response = await GET(request);

    expect(response.status).toBe(200);
    const data = await response.json();

    expect(data.success).toBe(true);
    data.products.forEach((product: any) => {
      const match =
        product.name.toLowerCase().includes("shoe") ||
        product.description.toLowerCase().includes("shoe") ||
        product.category.toLowerCase().includes("shoe");
      expect(match).toBe(true);
    });
  });

  it("filters products by deals filter", async () => {
    const request = new Request("http://localhost:3000/api/products?filter=deals");
    const response = await GET(request);

    expect(response.status).toBe(200);
    const data = await response.json();

    expect(data.success).toBe(true);
    data.products.forEach((product: any) => {
      const isDeal = product.isFlashDeal || product.discountPercent > 0;
      expect(isDeal).toBe(true);
    });
  });
});
