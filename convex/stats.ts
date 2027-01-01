import { query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Canonical platform statistics.
 *
 * Every public stats surface (/impact, the homepage counters, /leaderboard and
 * campaign totals) reads from this module instead of the legacy materialized
 * `platformStats` document. The old document was stale/zeroed and counted
 * creators as campaigns; it is no longer used for public numbers.
 *
 * Definitions (also returned in the payload so the UI and tests share one copy):
 *   - Completed contribution: donation.status === "completed" AND it has no
 *     approved refund AND no open/pending refund request.
 *   - Active campaign: creator.isActive === true (cancelled/completed campaigns
 *     are deactivated per the existing product semantics).
 *   - Funded campaign: has at least one completed, non-refunded contribution.
 *   - Verified funded: funded and the creator has a verified tier
 *     (community/journalist/organization/platform).
 *   - Raised gross: sum of gift amounts (before platform/processing fees).
 *   - Raised net: sum of creator credits (after the 5% platform fee and the
 *     actual PayPal processing fee). Legacy records without fee data fall back
 *     to gift - platform fee and set incompleteFeeData = true.
 *   - Platform fees: sum of the 5% platform fee recorded on each completed
 *     gift ("eligible gross"), not a 5% estimate of total raised. If the
 *     fee-mode experiment ever changes the rate, this is the recorded amount.
 */

export const VERIFIED_TIERS = ["community", "journalist", "organization", "platform"] as const;
export type VerificationTier = (typeof VERIFIED_TIERS)[number];

export interface StatsDonation {
  _id: string;
  creatorId: string;
  gallons: number;
  amountCents: number;
  platformFeeCents: number;
  paypalFeeCents?: number | null;
  creatorCreditCents?: number | null;
  status: string;
  createdAt: number;
  donorEmail?: string | null;
}

export interface StatsCreator {
  _id: string;
  slug: string;
  displayName: string;
  isActive: boolean;
  verificationStatus?: string | null;
  category?: string | null;
  goal?: number | null;
}

export interface StatsRefund {
  donationId: string;
  status: string;
}

export interface StatsInput {
  donations: StatsDonation[];
  creators: StatsCreator[];
  refunds: StatsRefund[];
  now?: number;
}

export interface CanonicalStats {
  generatedAt: number;
  totals: {
    gallons: number;
    raisedGrossCents: number;
    raisedNetCents: number;
    platformFeesCents: number;
    processingFeesCents: number;
    donationCount: number;
    donorCount: number;
    incompleteFeeData: boolean;
  };
  campaigns: {
    total: number;
    active: number;
    funded: number;
    verifiedFunded: number;
    unverifiedFunded: number;
  };
  excluded: {
    pendingRefundDonations: number;
    approvedRefundDonations: number;
    pendingDonations: number;
    failedDonations: number;
  };
  last24h: {
    donationCount: number;
    gallons: number;
    raisedGrossCents: number;
    creatorCreditCents: number;
  };
  definitions: {
    activeCampaign: string;
    fundedCampaign: string;
    platformFees: string;
    inclusion: string;
    exclusion: string;
  };
}

export const STATS_DEFINITIONS = {
  activeCampaign:
    "Active campaigns are creators currently accepting donations (isActive = true); cancelled and completed campaigns are excluded.",
  fundedCampaign:
    "Funded campaigns have at least one completed, non-refunded contribution. Unverified campaigns count when they have a completed contribution; verified-funded is reported separately.",
  platformFees:
    "Platform fees are the 5% platform fee recorded on each completed gift (5% of eligible gift amount), summed. They are not an estimate of total raised.",
  inclusion:
    "Includes all campaigns with completed contributions; pending and refunded donations are excluded.",
  exclusion:
    "Excludes pending and failed donations, and donations with an approved or open (pending) refund request. Unverified campaigns are included; verified-funded is shown separately.",
} as const;

export function isVerifiedTier(status?: string | null): boolean {
  return VERIFIED_TIERS.includes((status ?? "") as VerificationTier);
}

export function computeStats(input: StatsInput): CanonicalStats {
  const now = input.now ?? Date.now();
  const donations = input.donations;
  const creators = input.creators;
  const refunds = input.refunds;

  const approvedRefundIds = new Set(
    refunds.filter(r => r.status === "approved").map(r => r.donationId),
  );
  const pendingRefundIds = new Set(
    refunds.filter(r => r.status === "open").map(r => r.donationId),
  );

  const included = donations.filter(
    d =>
      d.status === "completed" &&
      !approvedRefundIds.has(d._id) &&
      !pendingRefundIds.has(d._id),
  );
  const pendingRefundDonations = donations.filter(
    d => d.status === "completed" && pendingRefundIds.has(d._id),
  ).length;
  const approvedRefundCount = donations.filter(
    d => d.status === "completed" && approvedRefundIds.has(d._id),
  ).length;
  const pendingDonations = donations.filter(d => d.status === "pending").length;
  const failedDonations = donations.filter(d => d.status === "failed").length;

  let raisedGrossCents = 0;
  let raisedNetCents = 0;
  let platformFeesCents = 0;
  let processingFeesCents = 0;
  let incompleteFeeData = false;

  for (const d of included) {
    raisedGrossCents += d.amountCents;
    platformFeesCents += d.platformFeeCents ?? 0;
    const paypalFee = d.paypalFeeCents ?? null;
    if (d.creatorCreditCents != null) {
      raisedNetCents += d.creatorCreditCents;
    } else if (paypalFee != null) {
      raisedNetCents += d.amountCents - (d.platformFeeCents ?? 0) - paypalFee;
    } else {
      // Legacy record: no fee data at all. Fall back to gift minus platform fee.
      raisedNetCents += d.amountCents - (d.platformFeeCents ?? 0);
      incompleteFeeData = true;
    }
    if (paypalFee != null) processingFeesCents += paypalFee;
  }

  const gallons = included.reduce((sum, d) => sum + d.gallons, 0);
  const donorEmails = new Set(
    included
      .map(d => d.donorEmail?.trim().toLowerCase())
      .filter((e): e is string => Boolean(e)),
  );

  const fundedCreatorIds = new Set(included.map(d => d.creatorId));
  const activeCreators = creators.filter(c => c.isActive);
  const fundedCreators = creators.filter(c => fundedCreatorIds.has(c._id));
  const verifiedFunded = fundedCreators.filter(c => isVerifiedTier(c.verificationStatus));

  const since24h = now - 86_400_000;
  const recent = included.filter(d => d.createdAt >= since24h);

  return {
    generatedAt: now,
    totals: {
      gallons,
      raisedGrossCents,
      raisedNetCents,
      platformFeesCents,
      processingFeesCents,
      donationCount: included.length,
      donorCount: donorEmails.size,
      incompleteFeeData,
    },
    campaigns: {
      total: creators.length,
      active: activeCreators.length,
      funded: fundedCreators.length,
      verifiedFunded: verifiedFunded.length,
      unverifiedFunded: fundedCreators.length - verifiedFunded.length,
    },
    excluded: {
      pendingRefundDonations,
      approvedRefundDonations: approvedRefundCount,
      pendingDonations,
      failedDonations,
    },
    last24h: {
      donationCount: recent.length,
      gallons: recent.reduce((sum, d) => sum + d.gallons, 0),
      raisedGrossCents: recent.reduce((sum, d) => sum + d.amountCents, 0),
      creatorCreditCents: recent.reduce(
        (sum, d) =>
          sum +
          (d.creatorCreditCents ??
            d.amountCents - (d.platformFeeCents ?? 0) - (d.paypalFeeCents ?? 0)),
        0,
      ),
    },
    definitions: { ...STATS_DEFINITIONS },
  };
}

export type StatsResult =
  | { ok: true; data: CanonicalStats }
  | { ok: false; error: string };

export function evaluateStatsSource(
  source: () => { donations: StatsDonation[]; creators: StatsCreator[]; refunds: StatsRefund[] },
): StatsResult {
  try {
    return { ok: true, data: computeStats(source()) };
  } catch (err) {
    console.error("canonical stats aggregation failed", err);
    return {
      ok: false,
      error: "Live stats are temporarily unavailable. Please retry in a moment.",
    };
  }
}

/** Async variant for Convex queries that load their source with await. */
export async function evaluateStatsSourceAsync(
  source: () => Promise<{
    donations: StatsDonation[];
    creators: StatsCreator[];
    refunds: StatsRefund[];
  }>,
): Promise<StatsResult> {
  try {
    return { ok: true, data: computeStats(await source()) };
  } catch (err) {
    console.error("canonical stats aggregation failed", err);
    return {
      ok: false,
      error: "Live stats are temporarily unavailable. Please retry in a moment.",
    };
  }
}

async function loadSource(ctx: any) {
  const [donations, creators, refunds] = await Promise.all([
    ctx.db.query("donations").collect(),
    ctx.db.query("creators").collect(),
    ctx.db
      .query("refundRequests")
      .withIndex("by_status", q => q.eq("status", "approved"))
      .collect(),
  ]);
  const openRefunds = await ctx.db
    .query("refundRequests")
    .withIndex("by_status", q => q.eq("status", "open"))
    .collect();
  return {
    donations: donations as StatsDonation[],
    creators: creators as StatsCreator[],
    refunds: [...refunds, ...openRefunds].map(r => ({
      donationId: r.donationId,
      status: r.status,
    })),
  };
}

export async function getStatsFromCtx(
  ctx: any,
): Promise<StatsResult> {
  return evaluateStatsSourceAsync(() => loadSource(ctx));
}

// Public, error-safe canonical stats. Never returns zeros for a failed query:
// the page renders an error/retry state instead.
export const getStats = query({
  args: { nonce: v.optional(v.number()) },
  handler: async (ctx, { nonce }) => {
    void nonce; // cache-bust only; the computation is live either way
    return getStatsFromCtx(ctx);
  },
});

// Admin/overview variant that surfaces the raw error (server logs keep the detail).
export const getStatsUnsafe = query({
  args: {},
  handler: async (ctx: any) => {
    const source = await loadSource(ctx);
    return computeStats({
      donations: source.donations,
      creators: source.creators,
      refunds: source.refunds,
    });
  },
});

export interface CampaignStats {
  creatorId: string;
  slug: string;
  displayName: string;
  active: boolean;
  verified: boolean;
  funded: boolean;
  gallons: number;
  donationCount: number;
  raisedGrossCents: number;
  raisedNetCents: number;
  platformFeesCents: number;
  processingFeesCents: number;
  incompleteFeeData: boolean;
}

/**
 * Public-safe view of a campaign's donation list: completed gifts only, with
 * any donation that has an approved or open refund request removed. The campaign
 * wall, live flash and totals must all agree, so the list uses the same rule as
 * the canonical aggregates instead of showing a refunded gift it no longer counts.
 */
export function filterRefundedCompleted<T extends { _id: string; status: string }>(
  donations: readonly T[],
  refunds: readonly StatsRefund[],
): T[] {
  const excluded = new Set(
    refunds
      .filter(r => r.status === "approved" || r.status === "open")
      .map(r => r.donationId),
  );
  return donations.filter(
    d => d.status === "completed" && !excluded.has(d._id),
  );
}

export function computeCampaignStats(
  creator: StatsCreator,
  donations: StatsDonation[],
  refunds: StatsRefund[],
): CampaignStats {
  const approved = new Set(
    refunds.filter(r => r.status === "approved").map(r => r.donationId),
  );
  const pending = new Set(
    refunds.filter(r => r.status === "open").map(r => r.donationId),
  );
  const mine = donations.filter(
    d => d.creatorId === creator._id && d.status === "completed",
  );
  const included = mine.filter(
    d => !approved.has(d._id) && !pending.has(d._id),
  );
  let raisedGrossCents = 0;
  let raisedNetCents = 0;
  let platformFeesCents = 0;
  let processingFeesCents = 0;
  let incompleteFeeData = false;
  for (const d of included) {
    raisedGrossCents += d.amountCents;
    platformFeesCents += d.platformFeeCents ?? 0;
    if (d.creatorCreditCents != null) raisedNetCents += d.creatorCreditCents;
    else if (d.paypalFeeCents != null)
      raisedNetCents += d.amountCents - (d.platformFeeCents ?? 0) - d.paypalFeeCents;
    else {
      raisedNetCents += d.amountCents - (d.platformFeeCents ?? 0);
      incompleteFeeData = true;
    }
    if (d.paypalFeeCents != null) processingFeesCents += d.paypalFeeCents;
  }
  return {
    creatorId: creator._id,
    slug: creator.slug,
    displayName: creator.displayName,
    active: creator.isActive,
    verified: isVerifiedTier(creator.verificationStatus),
    funded: included.length > 0,
    gallons: included.reduce((sum, d) => sum + d.gallons, 0),
    donationCount: included.length,
    raisedGrossCents,
    raisedNetCents,
    platformFeesCents,
    processingFeesCents,
    incompleteFeeData,
  };
}

export const getCampaignStats = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const creator = await ctx.db
      .query("creators")
      .withIndex("by_slug", q => q.eq("slug", slug))
      .first();
    if (!creator) return null;
    const [donations, refunds] = await Promise.all([
      ctx.db.query("donations").collect(),
      ctx.db.query("refundRequests").collect(),
    ]);
    return computeCampaignStats(creator as unknown as StatsCreator, donations as unknown as StatsDonation[], refunds as unknown as StatsRefund[]);
  },
});
export interface CreatorStat extends StatsCreator {
  gallons: number;
  donationCount: number;
  raisedGrossCents: number;
  raisedNetCents: number;
  platformFeesCents: number;
  funded: boolean;
  verified: boolean;
}

export type CreatorStatsResult =
  | { ok: true; creators: CreatorStat[] }
  | { ok: false; error: string };

/** Per-campaign canonical totals, used for category breakdowns and campaign pages. */
export function computeCreatorStatsList(
  creators: StatsCreator[],
  donations: StatsDonation[],
  refunds: StatsRefund[],
): CreatorStat[] {
  const approved = new Set(
    refunds.filter(r => r.status === "approved").map(r => r.donationId),
  );
  const pending = new Set(
    refunds.filter(r => r.status === "open").map(r => r.donationId),
  );
  const byCreator = new Map<string, StatsDonation[]>();
  for (const d of donations) {
    if (d.status !== "completed") continue;
    if (approved.has(d._id) || pending.has(d._id)) continue;
    const list = byCreator.get(d.creatorId) ?? [];
    list.push(d);
    byCreator.set(d.creatorId, list);
  }
  return creators.map(c => {
    const mine = byCreator.get(c._id) ?? [];
    let raisedGrossCents = 0;
    let raisedNetCents = 0;
    let platformFeesCents = 0;
    for (const d of mine) {
      raisedGrossCents += d.amountCents;
      platformFeesCents += d.platformFeeCents ?? 0;
      raisedNetCents +=
        d.creatorCreditCents ??
        d.amountCents - (d.platformFeeCents ?? 0) - (d.paypalFeeCents ?? 0);
    }
    return {
      ...c,
      gallons: mine.reduce((sum, d) => sum + d.gallons, 0),
      donationCount: mine.length,
      raisedGrossCents,
      raisedNetCents,
      platformFeesCents,
      funded: mine.length > 0,
      verified: isVerifiedTier(c.verificationStatus),
    };
  });
}

export async function getCreatorStatsFromCtx(
  ctx: any,
): Promise<CreatorStatsResult> {
  try {
    const [creators, donations, refunds] = await Promise.all([
      ctx.db.query("creators").collect(),
      ctx.db.query("donations").collect(),
      ctx.db.query("refundRequests").collect(),
    ]);
    return {
      ok: true,
      creators: computeCreatorStatsList(
        creators as unknown as StatsCreator[],
        donations as unknown as StatsDonation[],
        refunds as unknown as StatsRefund[],
      ),
    };
  } catch (err) {
    console.error("creator stats aggregation failed", err);
    return {
      ok: false,
      error: "Live stats are temporarily unavailable. Please retry in a moment.",
    };
  }
}

/** Per-campaign canonical totals for lists/dashboards (never the denormalized counters). */
export const getCreatorStats = query({
  args: {},
  handler: async (ctx) => getCreatorStatsFromCtx(ctx),
});
