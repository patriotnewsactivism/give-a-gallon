import { describe, expect, it } from "vitest";
import {
  donationCredit,
  isPayoutVerified,
  payoutSendCents,
  platformFeeCents,
} from "../convex/payoutMath";

describe("option C fee math", () => {
  it("credits one gallon after the platform fee and the actual checkout fee", () => {
    expect(platformFeeCents(425)).toBe(21);
    const credit = donationCredit(425, "0.64");
    expect(credit).toEqual({
      status: "credited",
      platformFeeCents: 21,
      paypalFeeCents: 64,
      creatorCreditCents: 340,
    });
    // Paid out alone: $3.40 credit minus the $0.25 payout fee.
    expect(payoutSendCents(340)).toBe(315);
  });

  it("credits ten gallons and charges the payout fee once", () => {
    expect(platformFeeCents(4250)).toBe(213);
    const credit = donationCredit(4250, "1.97");
    expect(credit.status).toBe("credited");
    if (credit.status !== "credited") return;
    expect(credit.creatorCreditCents).toBe(3840);
    expect(payoutSendCents(3840)).toBe(3815);
  });

  it("rounds an odd-cent platform fee to the nearest cent", () => {
    // 5% of 101 cents is 5.05, which rounds to 5.
    expect(platformFeeCents(101)).toBe(5);
    const credit = donationCredit(101, "0.53");
    expect(credit).toMatchObject({
      status: "credited",
      platformFeeCents: 5,
      paypalFeeCents: 53,
      creatorCreditCents: 43,
    });
  });

  it("flags a missing PayPal fee for review instead of estimating it", () => {
    expect(donationCredit(425, undefined)).toEqual({
      status: "needs_review",
      reason: "PayPal checkout fee is missing",
    });
    expect(donationCredit(425, "")).toMatchObject({ status: "needs_review" });
  });

  it("locks payouts unless verificationStatus is a verified tier", () => {
    expect(isPayoutVerified("unverified")).toBe(false);
    expect(isPayoutVerified(undefined)).toBe(false);
    expect(isPayoutVerified("community")).toBe(true);
    expect(isPayoutVerified("journalist")).toBe(true);
    expect(isPayoutVerified("organization")).toBe(true);
    expect(isPayoutVerified("platform")).toBe(true);
  });

  it("does not send a payout that the fee would make negative", () => {
    expect(payoutSendCents(25)).toBe(0);
    expect(payoutSendCents(99)).toBe(0);
    expect(payoutSendCents(100)).toBe(75);
  });
});
