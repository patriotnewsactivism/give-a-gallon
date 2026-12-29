// Give a Gallon — PayPal Connect internal mutations/queries (non-Node runtime)

import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";
import {
  availableCreditCents,
  isPayoutVerified,
  isPayPalEmail,
  MIN_PAYOUT_CENTS,
  payoutSendCents,
} from "./payoutMath";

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
    const creator = await ctx.db.get(creatorId);
    if (!creator) throw new Error("Creator not found");
    if (!creator.paypalEmail) {
      throw new Error("No PayPal email on file");
    }
    if (!isPayoutVerified(creator.verificationStatus)) {
      throw new Error("Payouts unlock once you're verified");
    }
    const pending = await ctx.db
      .query("payoutAttempts")
      .withIndex("by_creator_status", q =>
        q.eq("creatorId", creatorId).eq("status", "pending"),
      )
      .first();
    if (pending) {
      throw new Error("A payout is already pending");
    }
    const available = availableCreditCents(
      creator.creatorCreditCents ?? 0,
      creator.payoutsCents ?? 0,
    );
    // One server rule: gross creator credit must be at least $1.00.
    // The $0.25 PayPal fee is subtracted from the amount sent, not from
    // the minimum. amountCents is accepted for compatibility and ignored
    // when it is the net figure the dashboard used to submit.
    if (available < MIN_PAYOUT_CENTS) {
      throw new Error("Minimum payout is $1.00");
    }
    if (
      Number.isInteger(amountCents) &&
      amountCents > available &&
      amountCents !== payoutSendCents(available)
    ) {
      throw new Error("Insufficient funds available for payout.");
    }
    const sendCents = payoutSendCents(available);
    if (sendCents <= 0) {
      throw new Error(
        "Payout would not be positive after the PayPal payout fee.",
      );
    }
    // Settle the full available credit. PayPal receives that credit minus the
    // $0.25 payout fee, so the fee cannot make the transfer negative.
    const payoutsCents = (creator.payoutsCents ?? 0) + available;
    const senderBatchId = `payout_${creatorId}_${payoutsCents}`;
    await ctx.db.patch(creatorId, { payoutsCents });
    await ctx.db.insert("payoutAttempts", {
      creatorId,
      senderBatchId,
      reservedCents: available,
      sendCents,
      status: "pending",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    return {
      paypalEmail: creator.paypalEmail,
      amountCents: available,
      sendCents,
      payoutsCents,
      senderBatchId,
    };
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
    const pending = await ctx.db
      .query("payoutAttempts")
      .withIndex("by_creator_status", q =>
        q.eq("creatorId", creatorId).eq("status", "pending"),
      )
      .first();
    if (pending) {
      await ctx.db.patch(pending._id, {
        status: "failed",
        updatedAt: Date.now(),
      });
    }
  },
});

export const getCreatorPayoutTarget = internalQuery({
  args: { creatorId: v.id("creators") },
  handler: async (ctx, { creatorId }) => {
    const creator = await ctx.db.get(creatorId);
    if (!creator?.paypalEmail) return null;
    return { paypalEmail: creator.paypalEmail };
  },
});

export const getPendingPayout = internalQuery({
  args: { creatorId: v.id("creators") },
  handler: async (ctx, { creatorId }) => {
    return ctx.db
      .query("payoutAttempts")
      .withIndex("by_creator_status", q =>
        q.eq("creatorId", creatorId).eq("status", "pending"),
      )
      .first();
  },
});

export const markPayoutAttempt = internalMutation({
  args: {
    senderBatchId: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("failed"),
    ),
    paypalBatchId: v.optional(v.string()),
  },
  handler: async (ctx, { senderBatchId, status, paypalBatchId }) => {
    const attempt = await ctx.db
      .query("payoutAttempts")
      .withIndex("by_sender", q => q.eq("senderBatchId", senderBatchId))
      .first();
    if (!attempt) return;
    await ctx.db.patch(attempt._id, {
      status,
      updatedAt: Date.now(),
      ...(paypalBatchId ? { paypalBatchId } : {}),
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
