// Give a Gallon — PayPal Connect internal mutations/queries (non-Node runtime)

import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";
import { availablePayoutCents, isPayPalEmail, MIN_PAYOUT_CENTS } from "./payoutMath";

const PAYOUT_HOLD_MS = 24 * 60 * 60 * 1000;

export const getMyCreator = internalQuery({
  args: {},
  handler: async ctx => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    return ctx.db
      .query("creators")
      .withIndex("by_userId", q => q.eq("userId", userId))
      .first();
  },
});

export const setPayPalEmail = internalMutation({
  args: { creatorId: v.id("creators"), paypalEmail: v.string() },
  handler: async (ctx, { creatorId, paypalEmail }) => {
    const email = paypalEmail.trim().toLowerCase();
    if (!isPayPalEmail(email)) {
      throw new Error("Enter a valid PayPal email address");
    }
    await ctx.db.patch(creatorId, {
      paypalEmail: email,
      stripeAccountId: "paypal_payout",
      stripeAccountStatus: "active",
    });
  },
});

export const reservePayout = internalMutation({
  args: { creatorId: v.id("creators"), amountCents: v.number() },
  handler: async (ctx, { creatorId, amountCents }) => {
    if (!Number.isInteger(amountCents) || amountCents < MIN_PAYOUT_CENTS) {
      throw new Error("Minimum payout is $1.00");
    }
    const creator = await ctx.db.get(creatorId);
    if (!creator) throw new Error("Creator not found");
    if (!creator.paypalEmail) {
      throw new Error("No PayPal email on file");
    }
    if (Date.now() - creator.createdAt < PAYOUT_HOLD_MS) {
      throw new Error("Payouts unlock 24 hours after the campaign is created");
    }
    const available = availablePayoutCents(
      creator.totalAmountCents,
      creator.payoutsCents ?? 0,
    );
    if (amountCents > available) {
      throw new Error("Insufficient funds available for payout.");
    }
    const payoutsCents = (creator.payoutsCents ?? 0) + amountCents;
    await ctx.db.patch(creatorId, { payoutsCents });
    return { paypalEmail: creator.paypalEmail, amountCents, payoutsCents };
  },
});

export const releasePayout = internalMutation({
  args: { creatorId: v.id("creators"), amountCents: v.number() },
  handler: async (ctx, { creatorId, amountCents }) => {
    const creator = await ctx.db.get(creatorId);
    if (!creator) throw new Error("Creator not found");
    await ctx.db.patch(creatorId, {
      payoutsCents: Math.max(0, (creator.payoutsCents ?? 0) - amountCents),
    });
  },
});

export const setStripeAccount = internalMutation({
  args: {
    creatorId: v.id("creators"),
    stripeAccountId: v.string(),
    stripeAccountStatus: v.union(
      v.literal("pending"),
      v.literal("active"),
      v.literal("restricted"),
    ),
  },
  handler: async (ctx, { creatorId, stripeAccountId, stripeAccountStatus }) => {
    await ctx.db.patch(creatorId, { stripeAccountId, stripeAccountStatus });
  },
});
