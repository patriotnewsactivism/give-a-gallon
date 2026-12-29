import { describe, expect, it } from "vitest";
import type { Id } from "../convex/_generated/dataModel";
import { canAccessDonation } from "../convex/donorOwnership";

const owner = "owner" as Id<"users">;
const other = "other" as Id<"users">;
const verified = { email: "donor@example.com", emailVerificationTime: 1 };

describe("donation ownership", () => {
  it("uses the authenticated owner before the receipt email", () => {
    expect(canAccessDonation({ donorUserId: owner, donorEmail: verified.email }, owner, null)).toBe(true);
    expect(canAccessDonation({ donorUserId: other, donorEmail: verified.email }, owner, verified)).toBe(false);
  });
  it("only permits verified matching email for guest donations", () => {
    const donation = { donorEmail: "DONOR@example.com" };
    expect(canAccessDonation(donation, owner, verified)).toBe(true);
    expect(canAccessDonation(donation, owner, { email: verified.email })).toBe(false);
    expect(canAccessDonation(donation, owner, null)).toBe(false);
  });
});
