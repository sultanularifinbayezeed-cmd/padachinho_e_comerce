import { checkRateLimit } from "@/lib/rate-limit";

describe("Backend Rate Limiter", () => {
  it("allows initial requests within limit", () => {
    const key = `test-ip-${Date.now()}`;
    const result = checkRateLimit(key, 5, 60000);

    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(4);
    expect(result.resetInSec).toBeGreaterThan(0);
  });

  it("decrements remaining requests on subsequent calls", () => {
    const key = `test-ip-multi-${Date.now()}`;
    checkRateLimit(key, 3, 60000); // 1st
    const second = checkRateLimit(key, 3, 60000); // 2nd

    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(1);
  });

  it("blocks requests once limit is exceeded", () => {
    const key = `test-ip-block-${Date.now()}`;
    const max = 3;

    for (let i = 0; i < max; i++) {
      checkRateLimit(key, max, 60000);
    }

    const blockedResult = checkRateLimit(key, max, 60000);
    expect(blockedResult.allowed).toBe(false);
    expect(blockedResult.remaining).toBe(0);
    expect(blockedResult.resetInSec).toBeGreaterThan(0);
  });
});
