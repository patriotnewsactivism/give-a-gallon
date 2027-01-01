import { describe, expect, it } from "vitest";
import {
  DEFAULT_MAX_GIFT_CENTS,
  creditFromDonation,
  finalizeCapture,
  maxGallonsFor,
  quoteFee,
} from "../convex/feeMath";

describe("fee quote", () => {
  it("keeps $4.25 = 1 gallon and the 5% platform fee", () => {
    const r = quoteFee({ gallons: 1, feeCover: false });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.quote.giftCents).toBe(425);
    expect(r.quote.platformFeeCents).toBe(21);
    // estimate is computed on gift + platform fee: (446 * 3.49%) + 0.49
    expect(r.quote.processingFeeEstimateCents).toBe(65);
    expect(r.quote.feeCoverCents).toBe(0);
    expect(r.quote.totalChargedCents).toBe(425);
    // 425 - 21 - 65 = 339
    expect(r.quote.creatorCreditCents).toBe(339);
    expect(r.quote.feeCoverMode).toBe("standard");
  });

  it("defaults to 5 gallons ($21.25) when the donor accepts the recommended preset", () => {
    const r = quoteFee({ gallons: 5, feeCover: false });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.quote.giftCents).toBe(2125);
    expect(r.quote.platformFeeCents).toBe(106);
    expect(r.quote.totalChargedCents).toBe(2125);
    expect(r.quote.processingFeeEstimateCents).toBe(127);
    expect(r.quote.creatorCreditCents).toBe(2125 - 106 - 127); // 1892
  });

  it("honours a configurable platform fee rate (experimental arm plumbing)", () => {
    const r = quoteFee({ gallons: 10, feeCover: false, platformFeeBps: 300 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.quote.platformFeeCents).toBe(128); // 3% of 4250 = 127.5 -> 128
    expect(r.quote.platformFeeBps).toBe(300);
  });

  it("rejects zero, negative, fractional and over-max gallons", () => {
    expect(quoteFee({ gallons: 0, feeCover: false }).ok).toBe(false);
    expect(quoteFee({ gallons: -3, feeCover: false }).ok).toBe(false);
    expect(quoteFee({ gallons: 2.5, feeCover: false }).ok).toBe(false);
    expect(quoteFee({ gallons: maxGallonsFor(DEFAULT_MAX_GIFT_CENTS) + 1, feeCover: false }).ok).toBe(false);
  });

  it("caps custom gifts at $1,000 (235 gallons)", () => {
    expect(maxGallonsFor()).toBe(235);
    expect(quoteFee({ gallons: 235, feeCover: false }).ok).toBe(true);
    expect(quoteFee({ gallons: 236, feeCover: false }).ok).toBe(false);
  });
});

describe("fee cover", () => {
  it("charges gift + platform fee + estimate and credits the full gift", () => {
    const r = quoteFee({ gallons: 1, feeCover: true });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.quote.totalChargedCents).toBe(425 + 21 + 65);
    expect(r.quote.feeCoverCents).toBe(86);
    expect(r.quote.creatorCreditCents).toBe(425);
  });

  it("reconciles a higher actual fee: platform absorbs up to $0.50, then true-up", () => {
    // quote for $4.25: estimate 65; actual 72 (7c over)
    const res = finalizeCapture({
      giftCents: 425,
      platformFeeCents: 21,
      processingFeeEstimateCents: 65,
      processingFeeActualCents: 72,
      feeCover: true,
      totalChargedCents: 511,
    });
    expect(res.status).toBe("credited");
    expect(res.creatorCreditCents).toBe(425);
    expect(res.platformReceivesCents).toBe(21);
    expect(res.paypalReceivesCents).toBe(72);
    expect(res.platformAbsorbedCents).toBe(7);
    expect(res.trueUpCents).toBe(0);
    expect(res.donorOverageRefundCents).toBe(0);
  });

  it("true-ups the excess over the absorption cap", () => {
    const res = finalizeCapture({
      giftCents: 2125,
      platformFeeCents: 106,
      processingFeeEstimateCents: 127,
      processingFeeActualCents: 300, // 173c over
      feeCover: true,
      totalChargedCents: 2358,
    });
    expect(res.status).toBe("credited");
    expect(res.creatorCreditCents).toBe(2125);
    expect(res.platformAbsorbedCents).toBe(50);
    expect(res.trueUpCents).toBe(123);
    expect(res.trueUpReason).toContain("true-up");
  });

  it("holds a donor overage for refund when actual processing is cheaper", () => {
    const res = finalizeCapture({
      giftCents: 2125,
      platformFeeCents: 106,
      processingFeeEstimateCents: 127,
      processingFeeActualCents: 120,
      feeCover: true,
      totalChargedCents: 2358,
    });
    expect(res.status).toBe("credited");
    expect(res.creatorCreditCents).toBe(2125);
    expect(res.donorOverageRefundCents).toBe(7);
    expect(res.platformAbsorbedCents).toBe(0);
    expect(res.trueUpCents).toBe(0);
  });

  it("does not credit a fee-cover capture that does not cover the platform fee", () => {
    const res = finalizeCapture({
      giftCents: 2125,
      platformFeeCents: 106,
      processingFeeEstimateCents: 161,
      processingFeeActualCents: 200,
      feeCover: true,
      totalChargedCents: 2200, // short of gift + platform + estimate
    });
    expect(res.status).toBe("needs_review");
    expect(res.reason).toContain("cover the platform and processing fees");
  });

  // Regression: a gift + platform-only charge used to pass the old
  // `feeCoverCents >= platformFeeCents` check and credit the full gift while
  // leaving processing to the platform/creator. It must now be reviewed.
  it("rejects a fee-cover charge that covers the platform fee but not processing", () => {
    const quote = quoteFee({ gallons: 5, feeCover: true });
    if (!quote.ok) throw new Error("quote failed");
    const q = quote.quote;
    const res = finalizeCapture({
      giftCents: q.giftCents,
      platformFeeCents: q.platformFeeCents,
      processingFeeEstimateCents: q.processingFeeEstimateCents,
      processingFeeActualCents: q.processingFeeEstimateCents,
      feeCover: true,
      totalChargedCents: q.giftCents + q.platformFeeCents, // no processing cover
    });
    expect(res.status).toBe("needs_review");
    expect(res.reason).toContain("platform and processing fees");
    expect(res.creatorCreditCents).toBe(0);
    expect(res.platformReceivesCents).toBe(0);
    expect(res.paypalReceivesCents).toBe(0);
  });

  it("credits the full gift only when the charge matches the quote exactly", () => {
    const quote = quoteFee({ gallons: 10, feeCover: true });
    if (!quote.ok) throw new Error("quote failed");
    const q = quote.quote;
    expect(q.totalChargedCents).toBe(q.giftCents + q.feeCoverCents);
    const res = finalizeCapture({
      giftCents: q.giftCents,
      platformFeeCents: q.platformFeeCents,
      processingFeeEstimateCents: q.processingFeeEstimateCents,
      processingFeeActualCents: q.processingFeeEstimateCents,
      feeCover: true,
      totalChargedCents: q.totalChargedCents,
    });
    expect(res.status).toBe("credited");
    expect(res.creatorCreditCents).toBe(q.giftCents);
    expect(res.platformReceivesCents).toBe(q.platformFeeCents);
    expect(res.paypalReceivesCents).toBe(q.processingFeeEstimateCents);
    expect(res.feeCoverCents).toBe(q.feeCoverCents);
  });

  it("rejects a fee-cover charge that overcharges beyond the quote", () => {
    const res = finalizeCapture({
      giftCents: 425,
      platformFeeCents: 21,
      processingFeeEstimateCents: 65,
      processingFeeActualCents: 65,
      feeCover: true,
      totalChargedCents: 512, // $1 over the $511 quote
    });
    expect(res.status).toBe("needs_review");
    expect(res.reason).toContain("does not match the fee quote");
  });
});

describe("donation ledger reconciliation", () => {
  it("credits a legacy standard donation from gift minus actual fees", () => {
    // Legacy rows have no feeCoverMode/giftCents; amountCents was the gift.
    const res = creditFromDonation(
      {
        gallons: 10,
        amountCents: 4250,
        platformFeeCents: 213,
      },
      197,
    );
    expect(res.status).toBe("credited");
    expect(res.creatorCreditCents).toBe(4250 - 213 - 197);
    expect(res.platformReceivesCents).toBe(213);
    expect(res.paypalReceivesCents).toBe(197);
    expect(res.feeCoverCents).toBe(0);
  });

  it("credits the full gift and routes actual processing to PayPal on fee cover", () => {
    const q = quoteFee({ gallons: 5, feeCover: true });
    if (!q.ok) throw new Error("quote failed");
    const res = creditFromDonation(
      {
        gallons: 5,
        amountCents: q.quote.totalChargedCents,
        platformFeeCents: q.quote.platformFeeCents,
        feeCoverMode: "cover",
        giftCents: q.quote.giftCents,
        platformFeeBps: q.quote.platformFeeBps,
      },
      q.quote.processingFeeEstimateCents, // actual == estimate
    );
    expect(res.status).toBe("credited");
    expect(res.creatorCreditCents).toBe(2125);
    expect(res.platformReceivesCents).toBe(106);
    expect(res.paypalReceivesCents).toBe(127);
    expect(res.feeCoverCents).toBe(233);
  });

  it("reviews a fee-cover donation whose charge omits processing", () => {
    const res = creditFromDonation(
      {
        gallons: 5,
        amountCents: 2125 + 106, // gift + platform only
        platformFeeCents: 106,
        feeCoverMode: "cover",
        giftCents: 2125,
      },
      127,
    );
    expect(res.status).toBe("needs_review");
    expect(res.reason).toContain("platform and processing fees");
    expect(res.creatorCreditCents).toBe(0);
  });

  it("applies the absorption cap and true-up on a fee-cover overage", () => {
      // Quote for 10 gallons: gift 4250 + platform 213 + estimate (derived).
      // Actual processing 300 exceeds the estimate by 95: the platform absorbs
      // the 50 cap and 45 is a true-up from the creator's next payout.
      const q = quoteFee({ gallons: 10, feeCover: true });
      if (!q.ok) throw new Error("quote failed");
      const res = creditFromDonation(
        {
          gallons: 10,
          amountCents: q.quote.totalChargedCents,
          platformFeeCents: q.quote.platformFeeCents,
          feeCoverMode: "cover",
          giftCents: q.quote.giftCents,
        },
        300,
      );
      expect(res.status).toBe("credited");
      expect(res.creatorCreditCents).toBe(4250);
      expect(res.platformAbsorbedCents).toBe(50);
      expect(res.trueUpCents).toBe(300 - q.quote.processingFeeEstimateCents - 50);
    });

    it("holds a donor overage when actual processing is cheaper", () => {
      const q = quoteFee({ gallons: 10, feeCover: true });
      if (!q.ok) throw new Error("quote failed");
      const res = creditFromDonation(
        {
          gallons: 10,
          amountCents: q.quote.totalChargedCents,
          platformFeeCents: q.quote.platformFeeCents,
          feeCoverMode: "cover",
          giftCents: q.quote.giftCents,
        },
        180,
      );
      expect(res.status).toBe("credited");
      expect(res.donorOverageRefundCents).toBe(
        q.quote.processingFeeEstimateCents - 180,
      );
      expect(res.trueUpCents).toBe(0);
    });

  it("reviews a fee-cover donation whose charge exceeds the quote", () => {
    const res = creditFromDonation(
      {
        gallons: 1,
        amountCents: 425 + 21 + 65 + 1,
        platformFeeCents: 21,
        feeCoverMode: "cover",
        giftCents: 425,
      },
      65,
    );
    expect(res.status).toBe("needs_review");
    expect(res.reason).toContain("does not match the fee quote");
  });
});

describe("fee model experiment plumbing (flagged, default off)", () => {
  it("uses the configurable rate without changing the public default", () => {
    const standard = quoteFee({ gallons: 20, feeCover: false });
    const arm = quoteFee({ gallons: 20, feeCover: false, platformFeeBps: 300 });
    expect(standard.ok && arm.ok).toBe(true);
    if (!standard.ok || !arm.ok) return;
    expect(standard.quote.platformFeeBps).toBe(500);
    expect(arm.quote.platformFeeBps).toBe(300);
    expect(arm.quote.platformFeeCents).toBeLessThan(standard.quote.platformFeeCents);
    // A platform3 donation reconciles with the same ledger rules.
    const res = creditFromDonation(
      {
        gallons: 20,
        amountCents: arm.quote.totalChargedCents,
        platformFeeCents: arm.quote.platformFeeCents,
        feeCoverMode: "standard",
        giftCents: arm.quote.giftCents,
        platformFeeBps: 300,
      },
      arm.quote.processingFeeEstimateCents,
    );
    expect(res.status).toBe("credited");
    expect(res.creatorCreditCents).toBe(
      arm.quote.giftCents - arm.quote.platformFeeCents - arm.quote.processingFeeEstimateCents,
    );
  });
});

describe("standard capture reconciliation", () => {
  it("credits gift minus platform fee minus actual processing", () => {
    const res = finalizeCapture({
      giftCents: 4250,
      platformFeeCents: 213,
      processingFeeEstimateCents: 197,
      processingFeeActualCents: 197,
      feeCover: false,
      totalChargedCents: 4250,
    });
    expect(res.status).toBe("credited");
    expect(res.creatorCreditCents).toBe(3840);
    expect(res.platformReceivesCents).toBe(213);
    expect(res.paypalReceivesCents).toBe(197);
  });

  it("flags fees that exceed the gift instead of netting negative", () => {
    const res = finalizeCapture({
      giftCents: 100,
      platformFeeCents: 5,
      processingFeeEstimateCents: 84,
      processingFeeActualCents: 99,
      feeCover: false,
      totalChargedCents: 100,
    });
    expect(res.status).toBe("needs_review");
    expect(res.reason).toContain("exceed");
  });
});