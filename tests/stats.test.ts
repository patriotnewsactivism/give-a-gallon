import { describe, expect, it } from "vitest";
import { computeStats, computeCampaignStats, computeCreatorStatsList, evaluateStatsSource, filterRefundedCompleted, type StatsCreator, type StatsDonation } from "../convex/stats";

const NOW = Date.UTC(2027, 0, 10, 12, 0, 0);

function creator(over: Partial<StatsCreator> & { _id: string; slug: string }): StatsCreator {
  return {
    displayName: over.slug,
    isActive: true,
    verificationStatus: "unverified",
    ...over,
  };
}

function donation(over: Partial<StatsDonation> & { _id: string; creatorId: string }): StatsDonation {
  return {
    gallons: 1,
    amountCents: 425,
    platformFeeCents: 21,
    paypalFeeCents: 65,
    creatorCreditCents: 339,
    status: "completed",
    createdAt: NOW - 1000,
    donorEmail: "donor@example.com",
    ...over,
  };
}

const UNVERIFIED = creator({ _id: "c_unv", slug: "unverified-creator" });
const VERIFIED = creator({
  _id: "c_ver",
  slug: "verified-creator",
  verificationStatus: "journalist",
});
const ZERO_GOAL = creator({ _id: "c_zero", slug: "zero-creator", goal: 100 });

describe("computeStats definitions", () => {
  it("returns true zeros for an empty platform (not an error)", () => {
    const s = computeStats({ donations: [], creators: [], refunds: [], now: NOW });
    expect(s.totals.gallons).toBe(0);
    expect(s.totals.raisedGrossCents).toBe(0);
    expect(s.totals.raisedNetCents).toBe(0);
    expect(s.totals.donationCount).toBe(0);
    expect(s.campaigns.total).toBe(0);
    expect(s.campaigns.active).toBe(0);
    expect(s.campaigns.funded).toBe(0);
    expect(s.last24h.donationCount).toBe(0);
  });

  it("counts one donation on an unverified campaign as funded", () => {
    const s = computeStats({
      donations: [donation({ _id: "d1", creatorId: "c_unv" })],
      creators: [UNVERIFIED],
      refunds: [],
      now: NOW,
    });
    expect(s.totals.gallons).toBe(1);
    expect(s.totals.raisedGrossCents).toBe(425);
    expect(s.totals.raisedNetCents).toBe(339);
    expect(s.totals.platformFeesCents).toBe(21);
    expect(s.totals.processingFeesCents).toBe(65);
    expect(s.campaigns.total).toBe(1);
    expect(s.campaigns.active).toBe(1);
    expect(s.campaigns.funded).toBe(1);
    expect(s.campaigns.unverifiedFunded).toBe(1);
    expect(s.campaigns.verifiedFunded).toBe(0);
  });

  it("counts one donation on a verified campaign as verified funded", () => {
    const s = computeStats({
      donations: [donation({ _id: "d1", creatorId: "c_ver" })],
      creators: [VERIFIED],
      refunds: [],
      now: NOW,
    });
    expect(s.campaigns.funded).toBe(1);
    expect(s.campaigns.verifiedFunded).toBe(1);
    expect(s.campaigns.unverifiedFunded).toBe(0);
  });

  it("includes unverified campaigns by default and reports verified-funded separately", () => {
    const s = computeStats({
      donations: [
        donation({ _id: "d1", creatorId: "c_unv" }),
        donation({ _id: "d2", creatorId: "c_ver" }),
      ],
      creators: [UNVERIFIED, VERIFIED],
      refunds: [],
      now: NOW,
    });
    expect(s.campaigns.funded).toBe(2);
    expect(s.campaigns.verifiedFunded).toBe(1);
    expect(s.campaigns.unverifiedFunded).toBe(1);
    expect(s.totals.raisedGrossCents).toBe(850);
  });

  it("excludes pending donations from totals but counts them", () => {
    const s = computeStats({
      donations: [
        donation({ _id: "d1", creatorId: "c_unv" }),
        donation({ _id: "d2", creatorId: "c_unv", status: "pending", amountCents: 850, gallons: 2 }),
      ],
      creators: [UNVERIFIED],
      refunds: [],
      now: NOW,
    });
    expect(s.totals.donationCount).toBe(1);
    expect(s.totals.raisedGrossCents).toBe(425);
    expect(s.excluded.pendingDonations).toBe(1);
  });

  it("excludes failed donations", () => {
    const s = computeStats({
      donations: [
        donation({ _id: "d1", creatorId: "c_unv" }),
        donation({ _id: "d2", creatorId: "c_unv", status: "failed" }),
      ],
      creators: [UNVERIFIED],
      refunds: [],
      now: NOW,
    });
    expect(s.totals.donationCount).toBe(1);
    expect(s.excluded.failedDonations).toBe(1);
  });

  it("excludes donations with an approved refund", () => {
    const s = computeStats({
      donations: [
        donation({ _id: "d1", creatorId: "c_unv" }),
        donation({ _id: "d2", creatorId: "c_unv" }),
      ],
      creators: [UNVERIFIED],
      refunds: [{ donationId: "d2", status: "approved" }],
      now: NOW,
    });
    expect(s.totals.donationCount).toBe(1);
    expect(s.totals.raisedGrossCents).toBe(425);
    expect(s.excluded.approvedRefundDonations).toBe(1);
  });

  it("excludes donations with an open (pending) refund request", () => {
    const s = computeStats({
      donations: [
        donation({ _id: "d1", creatorId: "c_unv" }),
        donation({ _id: "d2", creatorId: "c_unv" }),
      ],
      creators: [UNVERIFIED],
      refunds: [{ donationId: "d2", status: "open" }],
      now: NOW,
    });
    expect(s.totals.donationCount).toBe(1);
    expect(s.excluded.pendingRefundDonations).toBe(1);
  });

  it("counts a zero-gallon campaign as active but not funded", () => {
    const s = computeStats({
      donations: [donation({ _id: "d1", creatorId: "c_unv" })],
      creators: [UNVERIFIED, ZERO_GOAL],
      refunds: [],
      now: NOW,
    });
    expect(s.campaigns.total).toBe(2);
    expect(s.campaigns.active).toBe(2);
    expect(s.campaigns.funded).toBe(1);
  });

  it("counts inactive campaigns as not active but still funded", () => {
    const s = computeStats({
      donations: [donation({ _id: "d1", creatorId: "c_unv" })],
      creators: [UNVERIFIED, creator({ _id: "c_off", slug: "paused", isActive: false })],
      refunds: [],
      now: NOW,
    });
    expect(s.campaigns.total).toBe(2);
    expect(s.campaigns.active).toBe(1);
    expect(s.campaigns.funded).toBe(1); // funded is independent of active
  });

  it("computes last-24h from completed non-refunded donations only", () => {
    const s = computeStats({
      donations: [
        donation({ _id: "d1", creatorId: "c_unv", createdAt: NOW - 3600_000 }),
        donation({ _id: "d2", creatorId: "c_unv", createdAt: NOW - 86_400_000 - 1 }),
        donation({ _id: "d3", creatorId: "c_unv", createdAt: NOW - 1000, status: "pending" }),
      ],
      creators: [UNVERIFIED],
      refunds: [],
      now: NOW,
    });
    expect(s.last24h.donationCount).toBe(1);
    expect(s.last24h.gallons).toBe(1);
    expect(s.last24h.raisedGrossCents).toBe(425);
  });

  it("counts unique donors by normalized email (anonymous no-email rows add no email)", () => {
    const s = computeStats({
      donations: [
        donation({ _id: "d1", creatorId: "c_unv", donorEmail: "A@Example.com" }),
        donation({ _id: "d2", creatorId: "c_unv", donorEmail: "a@example.com" }),
        donation({ _id: "d3", creatorId: "c_unv", donorEmail: "other@example.com" }),
        donation({ _id: "d4", creatorId: "c_unv", donorEmail: null }),
      ],
      creators: [UNVERIFIED],
      refunds: [],
      now: NOW,
    });
    expect(s.totals.donorCount).toBe(2); // case-insensitive; anonymous null not counted
  });

  it("falls back to gift minus platform fee when fee data is missing and flags it", () => {
    const s = computeStats({
      donations: [donation({ _id: "d1", creatorId: "c_unv", creatorCreditCents: null, paypalFeeCents: null })],
      creators: [UNVERIFIED],
      refunds: [],
      now: NOW,
    });
    expect(s.totals.incompleteFeeData).toBe(true);
    expect(s.totals.raisedNetCents).toBe(425 - 21);
  });

  it("uses recorded creator credit when present (fee-cover donations)", () => {
    const s = computeStats({
      donations: [donation({ _id: "d1", creatorId: "c_unv", amountCents: 511, creatorCreditCents: 425, platformFeeCents: 21, paypalFeeCents: 65 })],
      creators: [UNVERIFIED],
      refunds: [],
      now: NOW,
    });
    expect(s.totals.raisedGrossCents).toBe(511);
    expect(s.totals.raisedNetCents).toBe(425);
    expect(s.totals.platformFeesCents).toBe(21);
  });

  it("evaluates a failing query as an error, not zeros", () => {
    const result = evaluateStatsSource(() => {
      throw new Error("Convex backend unavailable");
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toContain("temporarily unavailable");
    expect(result).not.toHaveProperty("data");
  });

  it("returns ok true with data when the source works", () => {
    const result = evaluateStatsSource(() => ({
      donations: [donation({ _id: "d1", creatorId: "c_unv" })],
      creators: [UNVERIFIED],
      refunds: [],
    }));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.totals.gallons).toBe(1);
  });
});

describe("computeCampaignStats", () => {
  it("matches the platform total for a single-campaign creator", () => {
    const donations = [
      donation({ _id: "d1", creatorId: "c_unv" }),
      donation({ _id: "d2", creatorId: "c_unv", gallons: 2, amountCents: 850, creatorCreditCents: 678 }),
    ];
    const s = computeCampaignStats(UNVERIFIED, donations, []);
    expect(s.slug).toBe("unverified-creator");
    expect(s.active).toBe(true);
    expect(s.verified).toBe(false);
    expect(s.funded).toBe(true);
    expect(s.gallons).toBe(3);
    expect(s.donationCount).toBe(2);
    expect(s.raisedGrossCents).toBe(1275);
    expect(s.raisedNetCents).toBe(339 + 678);
  });

  it("excludes refunded donations from campaign totals", () => {
    const donations = [donation({ _id: "d1", creatorId: "c_unv" }), donation({ _id: "d2", creatorId: "c_unv" })];
    const s = computeCampaignStats(UNVERIFIED, donations, [{ donationId: "d2", status: "approved" }]);
    expect(s.donationCount).toBe(1);
    expect(s.gallons).toBe(1);
  });

  it("reports unfunded campaigns as zero", () => {
    const s = computeCampaignStats(ZERO_GOAL, [], []);
    expect(s.funded).toBe(false);
    expect(s.gallons).toBe(0);
    expect(s.donationCount).toBe(0);
    expect(s.raisedGrossCents).toBe(0);
  });
});
describe("canonical parity across surfaces", () => {
  it("sums per-campaign totals to the platform totals (multiple campaigns)", () => {
    const creators = [UNVERIFIED, VERIFIED, creator({ _id: "c_zero", slug: "empty", goal: 50 })];
    const donations = [
      donation({ _id: "d1", creatorId: "c_unv", gallons: 1, amountCents: 425, creatorCreditCents: 339 }),
      donation({ _id: "d2", creatorId: "c_unv", gallons: 2, amountCents: 850, creatorCreditCents: 678 }),
      donation({ _id: "d3", creatorId: "c_ver", gallons: 3, amountCents: 1275, creatorCreditCents: 1017 }),
      donation({ _id: "d4", creatorId: "c_ver", status: "pending", gallons: 9, amountCents: 3825, creatorCreditCents: 0 }),
      donation({ _id: "d5", creatorId: "c_unv", status: "failed", gallons: 4, amountCents: 1700, creatorCreditCents: 0 }),
    ];
    const platform = computeStats({ donations, creators, refunds: [], now: NOW });
    const perCreator = computeCreatorStatsList(creators, donations, []);
    const sumGallons = perCreator.reduce((s, c) => s + c.gallons, 0);
    const sumGross = perCreator.reduce((s, c) => s + c.raisedGrossCents, 0);
    const sumNet = perCreator.reduce((s, c) => s + c.raisedNetCents, 0);
    const sumCount = perCreator.reduce((s, c) => s + c.donationCount, 0);

    expect(platform.totals.gallons).toBe(sumGallons);
    expect(platform.totals.raisedGrossCents).toBe(sumGross);
    expect(platform.totals.raisedNetCents).toBe(sumNet);
    expect(platform.totals.donationCount).toBe(sumCount);
    expect(platform.totals.gallons).toBe(6); // 1 + 2 + 3; pending/failed excluded
    expect(platform.totals.raisedGrossCents).toBe(2550); // 425 + 850 + 1275
    expect(platform.campaigns.total).toBe(3);
    expect(platform.campaigns.active).toBe(3);
    expect(platform.campaigns.funded).toBe(2);
    expect(platform.campaigns.verifiedFunded).toBe(1);
    expect(platform.campaigns.unverifiedFunded).toBe(1);
  });

  it("treats fee-cover gross as donor-charged and net as the creator gift", () => {
    // 5 gallons with fee cover: donor pays 2125 + 106 + 127 = 2358, creator gets 2125.
    const s = computeStats({
      donations: [
        donation({
          _id: "d1",
          creatorId: "c_unv",
          gallons: 5,
          amountCents: 2358,
          platformFeeCents: 106,
          paypalFeeCents: 127,
          creatorCreditCents: 2125,
        }),
      ],
      creators: [UNVERIFIED],
      refunds: [],
      now: NOW,
    });
    expect(s.totals.raisedGrossCents).toBe(2358); // gross includes fees
    expect(s.totals.raisedNetCents).toBe(2125); // creator gift
    expect(s.totals.platformFeesCents).toBe(106);
    expect(s.totals.processingFeesCents).toBe(127);
  });

  it("labels every total as zero only when there is truly nothing", () => {
    const empty = computeStats({ donations: [], creators: [], refunds: [], now: NOW });
    expect(empty.totals.gallons).toBe(0);
    expect(empty.totals.raisedGrossCents).toBe(0);
    expect(empty.totals.donationCount).toBe(0);
    expect(empty.campaigns.total).toBe(0);
    // A platform with campaigns but no donations is not all-zero.
    const withCampaign = computeStats({
      donations: [],
      creators: [UNVERIFIED],
      refunds: [],
      now: NOW,
    });
    expect(withCampaign.totals.gallons).toBe(0);
    expect(withCampaign.campaigns.total).toBe(1);
    expect(withCampaign.campaigns.active).toBe(1);
    expect(withCampaign.campaigns.funded).toBe(0);
  });
});

describe("public campaign donation list (wall + live flash)", () => {
  it("keeps completed gifts and drops pending/failed rows", () => {
    const rows = [
      { _id: "d1", status: "completed" },
      { _id: "d2", status: "pending" },
      { _id: "d3", status: "failed" },
    ];
    expect(filterRefundedCompleted(rows, []).map(r => r._id)).toEqual(["d1"]);
  });

  it("drops approved and open refund requests but keeps denied/no refund", () => {
    const rows = [
      { _id: "d1", status: "completed" },
      { _id: "d2", status: "completed" },
      { _id: "d3", status: "completed" },
      { _id: "d4", status: "completed" },
    ];
    const refunds = [
      { donationId: "d2", status: "approved" },
      { donationId: "d3", status: "open" },
      { donationId: "d4", status: "denied" },
    ];
    expect(filterRefundedCompleted(rows, refunds).map(r => r._id)).toEqual([
      "d1",
      "d4",
    ]);
  });

  it("agrees with campaign totals: a refunded gift is on neither wall nor totals", () => {
    const donations = [
      donation({ _id: "d1", creatorId: "c_unv" }),
      donation({ _id: "d2", creatorId: "c_unv", gallons: 5, amountCents: 2125 }),
    ];
    const refunds = [{ donationId: "d2", status: "approved" }];
    const wall = filterRefundedCompleted(donations, refunds);
    const campaign = computeCampaignStats(UNVERIFIED, donations, refunds);
    expect(wall.map(d => d._id)).toEqual(["d1"]);
    expect(campaign.gallons).toBe(1);
    expect(campaign.donationCount).toBe(1);
    expect(campaign.raisedGrossCents).toBe(425);
  });
});
