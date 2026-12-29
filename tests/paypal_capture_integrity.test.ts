import { describe, expect, it } from "vitest";
import {
  assertCapturedPayment,
  isWholeGallonCount,
  paypalValueToCents,
} from "../convex/paypalMoney";

describe("PayPal capture integrity", () => {
  it("converts PayPal decimal strings to integer cents", () => {
    expect(paypalValueToCents("4.25")).toBe(425);
    expect(paypalValueToCents("4.2")).toBe(420);
    expect(paypalValueToCents("10")).toBe(1000);
  });

  it("rejects a capture whose amount, currency, status, or donation id does not match", () => {
    const base = {
      donationId: "donation_1",
      expectedAmountCents: 425,
      captureId: "CAP-1",
      captureStatus: "COMPLETED",
      currency: "USD",
      capturedValue: "4.25",
      customId: "donation_1",
    };
    expect(() => assertCapturedPayment(base)).not.toThrow();
    expect(() =>
      assertCapturedPayment({ ...base, capturedValue: "1.00" }),
    ).toThrow(/does not match/);
    expect(() =>
      assertCapturedPayment({ ...base, currency: "EUR" }),
    ).toThrow(/currency/);
    expect(() =>
      assertCapturedPayment({ ...base, captureStatus: "PENDING" }),
    ).toThrow(/not completed/);
    expect(() =>
      assertCapturedPayment({ ...base, customId: "other" }),
    ).toThrow(/custom_id/);
  });

  it("accepts only whole gallon counts in range", () => {
    expect(isWholeGallonCount(1)).toBe(true);
    expect(isWholeGallonCount(1.5)).toBe(false);
    expect(isWholeGallonCount(0)).toBe(false);
    expect(isWholeGallonCount(1001)).toBe(false);
  });
});
