import { describe, expect, it } from "vitest";
import {
  classifyPayoutHttp,
  cronPayoutPlan,
  isDuplicateSenderBatch,
} from "../convex/payoutMath";
import { paypalBase } from "../convex/paypalEnv";

describe("cron payout plan", () => {
  it("pays a verified creator from stored creator credit", () => {
    const plan = cronPayoutPlan({
      isActive: true,
      paypalEmail: "creator@example.com",
      verificationStatus: "community",
      creatorCreditCents: 340,
      payoutsCents: 0,
    });
    expect(plan).toEqual({ creditCents: 340, sendCents: 315 });
  });

  it("does not treat a missing creator credit as payable", () => {
    expect(
      cronPayoutPlan({
        isActive: true,
        paypalEmail: "creator@example.com",
        verificationStatus: "community",
        payoutsCents: 0,
      }),
    ).toBeNull();
  });

  it("uses one $1.00 gross minimum before the payout fee", () => {
    expect(
      cronPayoutPlan({
        isActive: true,
        paypalEmail: "creator@example.com",
        verificationStatus: "platform",
        creatorCreditCents: 100,
        payoutsCents: 0,
      }),
    ).toEqual({ creditCents: 100, sendCents: 75 });
  });
});

describe("payout response handling", () => {
  it("keeps a reservation when PayPal's result is ambiguous", () => {
    expect(classifyPayoutHttp(null)).toBe("ambiguous");
    expect(classifyPayoutHttp(500)).toBe("ambiguous");
    expect(classifyPayoutHttp(503)).toBe("ambiguous");
    expect(classifyPayoutHttp(408)).toBe("ambiguous");
  });

  it("releases only a definitive PayPal rejection", () => {
    expect(classifyPayoutHttp(400)).toBe("definitive");
    expect(classifyPayoutHttp(422)).toBe("definitive");
    expect(classifyPayoutHttp(201)).toBe("ok");
  });

  it("recognizes a duplicate sender batch instead of treating it as a new failure", () => {
    expect(
      isDuplicateSenderBatch("sender_batch_id already exists for this payout"),
    ).toBe(true);
  });
});

describe("PAYPAL_ENV", () => {
  it("fails closed unless PAYPAL_ENV is live or sandbox", () => {
    const previous = process.env.PAYPAL_ENV;
    delete process.env.PAYPAL_ENV;
    expect(() => paypalBase()).toThrow(
      'PAYPAL_ENV must be set to "live" or "sandbox"',
    );
    process.env.PAYPAL_ENV = "sandbox";
    expect(paypalBase()).toBe("https://api-m.sandbox.paypal.com");
    process.env.PAYPAL_ENV = "live";
    expect(paypalBase()).toBe("https://api-m.paypal.com");
    if (previous === undefined) delete process.env.PAYPAL_ENV;
    else process.env.PAYPAL_ENV = previous;
  });
});
