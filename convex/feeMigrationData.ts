import { verifiedEmail } from "./donorOwnership";
import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";

export const listCompletedDonations = internalQuery({
  args: {},
  handler: async ctx => {
    const donations = await ctx.db.query("donations").collect();
    return donations
      .filter(donation => donation.status === "completed")
      .map(donation => ({
        id: donation._id,
        creatorId: donation.creatorId,
        status: donation.status,
        amountCents: donation.amountCents,
        paypalFeeCents: donation.paypalFeeCents,
        creatorCreditCents: donation.creatorCreditCents,
        feeReviewRequired: donation.feeReviewRequired,
        captureId: donation.stripePaymentIntentId,
        orderId: donation.stripeSessionId,
      }));
  },
});

export const listCreators = internalQuery({
  args: {},
  handler: async ctx => {
    const creators = await ctx.db.query("creators").collect();
    return creators.map(creator => {
      const row = creator as typeof creator & {
        totalAmountCents?: number;
        payoutsCents?: number;
      };
      return {
        id: row._id,
        slug: row.slug,
        totalAmountCents: row.totalAmountCents ?? 0,
        payoutsCents: row.payoutsCents ?? 0,
        creatorCreditCents: row.creatorCreditCents,
      };
    });
  },
});

export const applyDonationPlan = internalMutation({
  args: {
    donationId: v.id("donations"),
    action: v.union(v.literal("credit"), v.literal("review")),
    platformFeeCents: v.optional(v.number()),
    paypalFeeCents: v.optional(v.number()),
    creatorCreditCents: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const donation = await ctx.db.get(args.donationId);
    if (!donation || donation.status !== "completed") return;
    if (
      typeof donation.paypalFeeCents === "number" &&
      typeof donation.creatorCreditCents === "number" &&
      !donation.feeReviewRequired
    ) {
      return;
    }
    if (args.action === "review") {
      await ctx.db.patch(donation._id, { feeReviewRequired: true });
      return;
    }
    await ctx.db.patch(donation._id, {
      platformFeeCents: args.platformFeeCents,
      paypalFeeCents: args.paypalFeeCents,
      creatorCreditCents: args.creatorCreditCents,
      feeReviewRequired: false,
    });
  },
});

export const setCreatorCredit = internalMutation({
  args: {
    creatorId: v.id("creators"),
    creatorCreditCents: v.number(),
  },
  handler: async (ctx, { creatorId, creatorCreditCents }) => {
    await ctx.db.patch(creatorId, { creatorCreditCents });
  },
});

export const assertAdminUser = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    const user = await ctx.db.get(userId);
    const adminEmail = process.env.ADMIN_EMAIL?.trim();
    if (!adminEmail) throw new Error("ADMIN_EMAIL not configured");
    if (verifiedEmail(user) !== adminEmail.trim().toLowerCase()) {
      throw new Error("Not authorized");
    }
    return true;
  },
});
