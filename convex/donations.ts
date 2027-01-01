import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { ownedCompletedDonations } from "./donorOwnership";
import { filterRefundedCompleted, getStatsFromCtx } from "./stats";
import { internalMutation, query } from "./_generated/server";

const GALLON_PRICE_CENTS = 425; // $4.25
const PLATFORM_FEE_PCT = 0.05; // 5%

// Get recent donations for a creator (public)
export const listForCreator = query({
  args: { creatorId: v.id("creators"), limit: v.optional(v.number()) },
  handler: async (ctx, { creatorId, limit }) => {
    const donations = await ctx.db
      .query("donations")
      .withIndex("by_creator", q => q.eq("creatorId", creatorId))
      .order("desc")
      .take(Math.min((limit ?? 50) * 3, 150));

    // Public campaign pages only show completed, non-refunded gifts. Pending
    // checkout ids must not be listed, refunded gifts must not appear on the wall
    // (or flash live) even though they are excluded from the totals, and donor
    // emails are never returned.
    const refunds = await ctx.db.query("refundRequests").collect();
    return filterRefundedCompleted(donations, refunds)
      .slice(0, limit ?? 50)
      .map(d => ({
        _id: d._id,
        gallons: d.gallons,
        amountCents: d.amountCents,
        donorName: d.isAnonymous ? "Anonymous" : d.donorName || "Someone",
        message: d.message,
        isAnonymous: d.isAnonymous,
        createdAt: d.createdAt,
        status: d.status,
      }));
  },
});

// Pending donations are created only by the PayPal checkout action.
export const create = internalMutation({
  args: {
    creatorId: v.id("creators"),
    gallons: v.number(),
    donorName: v.optional(v.string()),
    donorEmail: v.optional(v.string()),
    message: v.optional(v.string()),
    isAnonymous: v.boolean(),
  },
  handler: async (ctx, args) => {
    if (
      !Number.isInteger(args.gallons) ||
      args.gallons < 1 ||
      args.gallons > 1000
    ) {
      throw new Error("Gallons must be a whole number between 1 and 1000");
    }

    const creator = await ctx.db.get(args.creatorId);
    if (!creator?.isActive) {
      throw new Error("Creator not found or inactive");
    }

    const amountCents = Math.round(args.gallons * GALLON_PRICE_CENTS);
    const platformFeeCents = Math.round(amountCents * PLATFORM_FEE_PCT);

    const donationId = await ctx.db.insert("donations", {
      creatorId: args.creatorId,
      gallons: args.gallons,
      amountCents,
      platformFeeCents,
      donorName: args.donorName,
      donorEmail: args.donorEmail,
      message: args.message,
      isAnonymous: args.isAnonymous,
      status: "pending",
      createdAt: Date.now(),
    });

    return donationId;
  },
});

// Get the most recent completed donations across all creators (public live feed)
export const getRecent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    const donations = await ctx.db
      .query("donations")
      .withIndex("by_status", q => q.eq("status", "completed"))
      .order("desc")
      .take(limit ?? 8);

    const withCreators = await Promise.all(
      donations.map(async d => {
        const creator = await ctx.db.get(d.creatorId);
        return {
          _id: d._id,
          gallons: d.gallons,
          donorName: d.isAnonymous ? "Anonymous" : d.donorName || "Someone",
          message: d.message,
          createdAt: d.createdAt,
          creatorSlug: creator?.slug ?? "",
          creatorName: creator?.displayName ?? "",
        };
      }),
    );

    return withCreators;
  },
});

// Get platform stats (public) — canonical aggregation (see convex/stats.ts).
// Returns { ok: true, data } or { ok: false, error }; never zeros on failure.
export const platformStats = query({
  args: {},
  handler: async (ctx) => getStatsFromCtx(ctx),
});

// Get all donations by a logged-in donor (by email)

export const getByPayPalOrder = query({
  args: { sessionId: v.string() },
  handler: async (ctx, { sessionId }) => {
    // sessionId is the donation record ID for PayPal flows.
    // Return only the fields the success page needs — never the full document.
    const donationId = ctx.db.normalizeId("donations", sessionId);
    let donation = donationId ? await ctx.db.get(donationId) : null;
    if (!donation) {
      donation = await ctx.db
        .query("donations")
        .withIndex("by_stripeSession", q => q.eq("stripeSessionId", sessionId))
        .first();
    }
    if (!donation) return null;
    return {
      _id: donation._id,
      creatorId: donation.creatorId,
      gallons: donation.gallons,
      amountCents: donation.amountCents,
      status: donation.status,
      // Fee breakdown for the receipt/success screen. Deliberately excludes
      // donor name/email and any other donor PII.
      giftCents: donation.giftCents ?? donation.amountCents,
      platformFeeCents: donation.platformFeeCents,
      processingFeeEstimateCents: donation.processingFeeEstimateCents,
      processingFeeActualCents: donation.processingFeeActualCents,
      feeCoverCents: donation.feeCoverCents ?? 0,
      totalChargedCents: donation.totalChargedCents ?? donation.amountCents,
      feeCoverMode: donation.feeCoverMode ?? "standard",
      feeCoverVersion: donation.feeCoverVersion,
      feeQuoteVersion: donation.feeQuoteVersion,
      platformFeeBps: donation.platformFeeBps,
      creatorCreditCents: donation.creatorCreditCents,
      donorOverageRefundCents: donation.donorOverageRefundCents,
      platformAbsorbedCents: donation.platformAbsorbedCents,
      trueUpCents: donation.trueUpCents,
      trueUpReason: donation.trueUpReason,
      reconciledAt: donation.reconciledAt,
      feeReviewRequired: donation.feeReviewRequired,
    };
  },
});

export const getMyDonations = query({
  args: {},
  handler: async ctx => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const myDonations = await ownedCompletedDonations(ctx, userId);

    const withCreators = await Promise.all(
      myDonations.map(async d => {
        const creator = await ctx.db.get(d.creatorId);
        // Get updates posted after this donation
        const updates = creator
          ? await ctx.db
              .query("updates")
              .withIndex("by_creator", q =>
                q.eq("creatorId", d.creatorId).gt("createdAt", d.createdAt),
              )
              .take(3)
          : [];

        return {
          _id: d._id,
          gallons: d.gallons,
          amountCents: d.amountCents,
          message: d.message,
          createdAt: d.createdAt,
          hasReceiptEmail: !!d.donorEmail,
          creatorId: d.creatorId,
          creatorSlug: creator?.slug ?? "",
          creatorName: creator?.displayName ?? "",
          creatorCategory: creator?.category ?? "",
          creatorVerification: creator?.verificationStatus ?? "unverified",
          recentUpdates: updates.map(u => ({
            _id: u._id,
            title: u.title,
            impactTag: u.impactTag,
            createdAt: u.createdAt,
          })),
        };
      }),
    );

    return withCreators;
  },
});

// Donor impact summary
export const getMyImpactSummary = query({
  args: {},
  handler: async ctx => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const myDonations = await ownedCompletedDonations(ctx, userId);

    const totalGallons = myDonations.reduce((sum, d) => sum + d.gallons, 0);
    const totalAmountCents = myDonations.reduce(
      (sum, d) => sum + d.amountCents,
      0,
    );
    const uniqueCreators = new Set(myDonations.map(d => d.creatorId.toString()))
      .size;
    const estimatedMiles = Math.round(totalGallons * 30); // ~30 miles per gallon

    return {
      totalGallons,
      totalAmountCents,
      totalDonations: myDonations.length,
      uniqueCreators,
      estimatedMiles,
    };
  },
});
