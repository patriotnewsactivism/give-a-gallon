import { describe, expect, it } from "vitest";
import {
  availablePayoutCents,
  creatorNetCents,
  isPayPalEmail,
  MIN_PAYOUT_CENTS,
  payoutBatchOutcome,
  platformFeeCents,
} from "../convex/payoutMath";

describe("payout math", () => {
  it("keeps fee and creator net in integer cents that sum to the donation", () => {
    expect(platformFeeCents(425)).toBe(21);
    expect(creatorNetCents(425)).toBe(404);
    expect(platformFeeCents(425) + creatorNetCents(425)).toBe(425);
    expect(availablePayoutCents(425, 0)).toBe(404);
    expect(availablePayoutCents(425, 404)).toBe(0);
  });

  it("rejects malformed payout emails", () => {
    expect(isPayPalEmail("creator@example.com")).toBe(true);
    expect(isPayPalEmail("not-an-email")).toBe(false);
  });

  it("uses one $1.00 minimum for manual and scheduled payouts", () => {
    expect(MIN_PAYOUT_CENTS).toBe(100);
  });

  it("treats only SUCCESS as a paid payout", () => {
    expect(payoutBatchOutcome("SUCCESS")).toBe("paid");
    expect(payoutBatchOutcome("PENDING")).toBe("pending");
    expect(payoutBatchOutcome("PROCESSING")).toBe("pending");
    expect(payoutBatchOutcome(undefined)).toBe("failed");
    expect(payoutBatchOutcome("DENIED")).toBe("failed");
  });
});
