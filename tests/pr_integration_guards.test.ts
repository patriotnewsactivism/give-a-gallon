import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { safeWallName } from "../convex/wall";
import { verifiedEmail } from "../convex/donorOwnership";

describe("merged feature safeguards", () => {
  it("never publishes an email-derived default wall display name", () => {
    expect(safeWallName("  Alice ", "alice@example.com")).toBe("Supporter");
    expect(safeWallName("ALICE@EXAMPLE.COM", "alice@example.com")).toBe("Supporter");
    expect(safeWallName("Reporter Alice", "alice@example.com")).toBe("Reporter Alice");
    expect(safeWallName(undefined, undefined)).toBe("Supporter");
  });
  it("requires verified email before trusting an admin address", () => {
    expect(verifiedEmail({ email: "admin@example.com" })).toBeUndefined();
    expect(verifiedEmail({ email: " ADMIN@example.com ", emailVerificationTime: 1 })).toBe("admin@example.com");
    for (const file of ["admin", "creators", "feeMigrationData", "refunds", "reports", "verification"]) {
      expect(readFileSync(`convex/${file}.ts`, "utf8")).toContain("verifiedEmail(");
    }
  });
  it("uses the donor ownership rule on refund requests", () => {
    expect(readFileSync("convex/refunds.ts", "utf8")).toContain("canAccessDonation(donation, userId, user)");
  });
  it("rejects membership checkout before making requests to PayPal", () => {
    const source = readFileSync("convex/subscriptions.ts", "utf8");
    expect(source).toContain("const MEMBERSHIP_CHECKOUT_ENABLED = false");
    const handler = source.slice(source.indexOf("export const createSubscriptionOrder"));
    expect(handler.indexOf("if (!MEMBERSHIP_CHECKOUT_ENABLED)")).toBeGreaterThan(-1);
    expect(handler.indexOf("if (!MEMBERSHIP_CHECKOUT_ENABLED)")).toBeLessThan(handler.indexOf("const token = await getPayPalToken()"));
  });
});
