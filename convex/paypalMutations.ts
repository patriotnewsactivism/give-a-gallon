// Give a Gallon — PayPal internal mutations & queries (non-Node runtime)
import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { internalMutation, internalQuery } from "./_generated/server";

import { cronPayoutPlan, paypalFeeToCents } from "./payoutMath";
import { creditFromDonation, quoteFee, DEFAULT_PLATFORM_FEE_BPS } from "./feeMath";

export const createPendingDonation = internalMutation({
  args: {
    creatorId: v.id("creators"),
    gallons: v.number(),
    amountCents: v.number(),
    platformFeeCents: v.number(),
    giftCents: v.number(),
    processingFeeEstimateCents: v.number(),
    totalChargedCents: v.number(),
    feeCover: v.boolean(),
    platformFeeBps: v.optional(v.number()),
    donorName: v.optional(v.string()),
    donorEmail: v.optional(v.string()),
    donorUserId: v.optional(v.id("users")),
    message: v.optional(v.string()),
    isAnonymous: v.boolean(),
    referralCode: v.optional(v.string()),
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
    // Re-derive the quote server-side from gallons + fee cover; client-supplied
    // amounts must match exactly, so the fee breakdown cannot drift from the
    // charge (or be used to under-pay the platform fee).
    const quote = quoteFee({
      gallons: args.gallons,
      feeCover: args.feeCover,
      platformFeeBps: args.platformFeeBps ?? DEFAULT_PLATFORM_FEE_BPS,
    });
    if (!quote.ok) throw new Error(quote.error);
    const q = quote.quote;
    const expectedCharged = q.totalChargedCents;
    if (args.amountCents !== expectedCharged) {
      throw new Error("Donation amount does not match the fee quote");
    }
    if (
      args.giftCents !== q.giftCents ||
      args.platformFeeCents !== q.platformFeeCents ||
      args.processingFeeEstimateCents !== q.processingFeeEstimateCents
    ) {
      throw new Error("Fee breakdown does not match the quote");
    }
    const donor = args.donorUserId ? await ctx.db.get(args.donorUserId) : null;
    const explicitEmail = args.donorEmail?.trim().toLowerCase();
    const donorEmail = explicitEmail || donor?.email?.trim().toLowerCase() || undefined;
    if (donorEmail && (donorEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail))) {
      throw new Error("Enter a valid receipt email or leave it blank");
    }
    return ctx.db.insert("donations", {
      creatorId: args.creatorId,
      gallons: args.gallons,
      amountCents: q.totalChargedCents,
      platformFeeCents: q.platformFeeCents,
      giftCents: q.giftCents,
      processingFeeEstimateCents: q.processingFeeEstimateCents,
      totalChargedCents: q.totalChargedCents,
      feeCoverCents: q.feeCoverCents,
      feeCoverMode: q.feeCoverMode,
      feeCoverVersion: q.feeCoverVersion,
      feeQuoteVersion: q.feeQuoteVersion,
      platformFeeBps: q.platformFeeBps,
      donorName: args.donorName,
      donorEmail,
      donorUserId: args.donorUserId,
      message: args.message,
      isAnonymous: args.isAnonymous,
      referralCode: args.referralCode,
      status: "pending",
      createdAt: Date.now(),
    });
  },
});

export const setPayPalOrderId = internalMutation({
  args: { donationId: v.id("donations"), paypalOrderId: v.string() },
  handler: async (ctx, { donationId, paypalOrderId }) =>
    ctx.db.patch(donationId, { stripeSessionId: paypalOrderId }),
});

export const getByPayPalOrder = internalQuery({
  args: { donationId: v.string() },
  handler: async (ctx, { donationId }) => ctx.db.get(donationId as any),
});

export const getDonationByPayPalOrderId = internalQuery({
  args: { paypalOrderId: v.string() },
  handler: async (ctx, { paypalOrderId }) => {
    return ctx.db
      .query("donations")
      .withIndex("by_stripeSession", q =>
        q.eq("stripeSessionId", paypalOrderId),
      )
      .first();
  },
});

export const getDonationForCapture = internalQuery({
  args: { donationId: v.string() },
  handler: async (ctx, { donationId }) => {
    const id = ctx.db.normalizeId("donations", donationId);
    if (!id) return null;
    return ctx.db.get(id);
  },
});

export const claimWebhookEvent = internalMutation({
  args: { eventKey: v.string() },
  handler: async (ctx, { eventKey }) => {
    const existing = await ctx.db
      .query("webhookDeduplications")
      .withIndex("by_eventKey", q => q.eq("eventKey", eventKey))
      .first();
    if (existing) return false;
    await ctx.db.insert("webhookDeduplications", {
      eventKey,
      provider: "paypal",
      processedAt: Date.now(),
    });
    return true;
  },
});

export const completeDonation = internalMutation({
  args: {
    donationId: v.string(),
    paypalCaptureId: v.string(),
    capturedAmountCents: v.number(),
    paypalFeeValue: v.optional(v.string()),
  },
  handler: async (
    ctx,
    { donationId, paypalCaptureId, capturedAmountCents, paypalFeeValue },
  ) => {
    const donation = (await ctx.db.get(
      donationId as any,
    )) as Doc<"donations"> | null;
    if (!donation) throw new Error("Donation not found");
    if (donation.status === "completed") {
      if (
        donation.stripePaymentIntentId &&
        donation.stripePaymentIntentId !== paypalCaptureId
      ) {
        throw new Error("Donation already completed with a different capture");
      }
      return;
    }
    if (capturedAmountCents !== donation.amountCents) {
      throw new Error("Captured amount does not match donation");
    }

    const processingFeeActualCents = paypalFeeToCents(paypalFeeValue);
    if (processingFeeActualCents === null) {
      await ctx.db.patch(donation._id, { feeReviewRequired: true });
      return;
    }
    const giftCents = donation.giftCents ?? donation.amountCents;

    // Single reconciliation path: same quote/capture logic the checkout UI uses.
    // Standard mode credits gift - platform fee - actual processing; fee cover
    // credits the full gift and routes the actual processing fee to PayPal.
    const credit = creditFromDonation(donation, processingFeeActualCents);

    if (credit.status === "needs_review") {
      await ctx.db.patch(donation._id, {
        feeReviewRequired: true,
        ...(paypalCaptureId ? { stripePaymentIntentId: paypalCaptureId } : {}),
      });
      return;
    }

    await ctx.db.patch(donation._id, {
      status: "completed",
      paypalFeeCents: credit.paypalReceivesCents,
      creatorCreditCents: credit.creatorCreditCents,
      platformFeeCents: credit.platformReceivesCents,
      processingFeeActualCents,
      feeCoverCents: credit.feeCoverCents,
      donorOverageRefundCents: credit.donorOverageRefundCents,
      platformAbsorbedCents: credit.platformAbsorbedCents,
      trueUpCents: credit.trueUpCents,
      trueUpReason: credit.trueUpReason,
      reconciledAt: Date.now(),
      feeReviewRequired: false,
      ...(paypalCaptureId ? { stripePaymentIntentId: paypalCaptureId } : {}),
    });

    const creator = (await ctx.db.get(
      donation.creatorId,
    )) as Doc<"creators"> | null;
    if (creator) {
      // Creator totals use the gift, not the donor's fee-cover total: the fee
      // cover is money the donor paid on the creator's behalf, not creator revenue.
      await ctx.db.patch(creator._id, {
        totalGallons: creator.totalGallons + donation.gallons,
        totalDonations: creator.totalDonations + 1,
        totalAmountCents: creator.totalAmountCents + giftCents,
        creatorCreditCents:
          (creator.creatorCreditCents ?? 0) + credit.creatorCreditCents,
      });
    }

    const stats = await ctx.db
      .query("platformStats")
      .withIndex("by_key", q => q.eq("key", "global"))
      .first();
    if (stats) {
      await ctx.db.patch(stats._id, {
        totalDonationsCents: stats.totalDonationsCents + donation.amountCents,
        totalGallons: stats.totalGallons + donation.gallons,
        totalDonors: stats.totalDonors + 1,
        updatedAt: Date.now(),
      });
    } else {
      await ctx.db.insert("platformStats", {
        key: "global",
        totalDonationsCents: donation.amountCents,
        totalGallons: donation.gallons,
        totalDonors: 1,
        totalCreators: 1,
        totalCampaigns: 1,
        successfulCampaigns: 1,
        updatedAt: Date.now(),
      });
    }

    if (donation.referralCode) {
      await ctx.runMutation(internal.referrals.creditReferral, {
        referralCode: donation.referralCode,
        gallons: donation.gallons,
        donationId: donation._id,
      });
    }
  },
});

export const getEligibleCreatorsForPayout = internalQuery({
  args: {},
  handler: async (
    ctx,
  ): Promise<
    Array<{
      _id: string;
      paypalEmail: string;
      creatorCreditCents: number;
      payoutsCents: number;
    }>
  > => {
    const creators = await ctx.db.query("creators").collect();

    return creators.flatMap(c => {
      const plan = cronPayoutPlan(c);
      if (!plan || !c.paypalEmail) return [];
      return [
        {
          _id: c._id,
          paypalEmail: c.paypalEmail,
          creatorCreditCents: c.creatorCreditCents ?? 0,
          payoutsCents: c.payoutsCents ?? 0,
        },
      ];
    });
  },
});

export const updatePayoutsCents = internalMutation({
  args: {
    creatorId: v.id("creators"),
    payoutAmountCents: v.number(),
  },
  handler: async (ctx, { creatorId, payoutAmountCents }) => {
    const creator = await ctx.db.get(creatorId);
    if (!creator) throw new Error("Creator not found");

    const currentPayoutsCents = creator.payoutsCents ?? 0;

    await ctx.db.patch(creatorId, {
      payoutsCents: currentPayoutsCents + payoutAmountCents,
    });
  },
});
