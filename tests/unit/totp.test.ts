import { describe, expect, it } from "vitest";
import { totp, verifyTotp } from "@/lib/totp";

// RFC 6238 test secret "12345678901234567890" in base32.
const SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";

describe("totp", () => {
  it("matches the RFC 6238 SHA-1 vectors (last 6 digits)", () => {
    expect(totp(SECRET, 59_000)).toBe("287082");
    expect(totp(SECRET, 1111111109_000)).toBe("081804");
    expect(totp(SECRET, 2000000000_000)).toBe("279037");
  });
  it("verifies with one step of drift and rejects wrong codes", () => {
    expect(verifyTotp(SECRET, "287082", 59_000 + 30_000)).toBe(true);
    expect(verifyTotp(SECRET, "000000", 59_000)).toBe(false);
  });
});
