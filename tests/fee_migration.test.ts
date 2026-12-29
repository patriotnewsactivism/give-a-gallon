import { describe, expect, it } from "vitest";
import {
  oldAvailableCents,
  planDonation,
  reportCreators,
} from "../convex/feeMigrationMath";

const donation = {
  id: "d1",
  creatorId: "c1",
  status: "completed",
  amountCents: 425,
};

describe("option C balance migration", () => {
  it("credits a historical donation from the actual PayPal fee", () => {
    expect(planDonation(donation, "0.64")).toEqual({
      donationId: "d1",
      creatorId: "c1",
      action: "credit",
      platformFeeCents: 21,
      paypalFeeCents: 64,
      creatorCreditCents: 340,
    });
  });

  it("flags a missing fee for review and does not credit it", () => {
    expect(planDonation(donation, undefined)).toMatchObject({
      action: "review",
      reason: "PayPal checkout fee is missing",
    });
  });

  it("skips a donation that already has a stored fee", () => {
    expect(
      planDonation(
        {
          ...donation,
          paypalFeeCents: 64,
          creatorCreditCents: 340,
        },
        "9.99",
      ),
    ).toEqual({
      donationId: "d1",
      creatorId: "c1",
      action: "skip",
      creatorCreditCents: 340,
    });
  });

  it("reports before and after amounts and subtracts payouts already sent", () => {
    const plans = [
      planDonation(donation, "0.64"),
      planDonation({ ...donation, id: "d2", amountCents: 425 }, undefined),
    ];
    const [report] = reportCreators(
      [
        {
          id: "c1",
          slug: "wtpnews",
          totalAmountCents: 850,
          payoutsCents: 100,
        },
      ],
      plans,
    );
    expect(oldAvailableCents(850, 100)).toBe(708);
    expect(report).toMatchObject({
      beforeAvailableCents: 708,
      afterCreditCents: 340,
      afterAvailableCents: 240,
      payoutsCents: 100,
      reviewDonationIds: ["d2"],
    });
  });
});
