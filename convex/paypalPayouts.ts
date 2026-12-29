"use node";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalAction } from "./_generated/server";
import { availableCreditCents, payoutSendCents } from "./payoutMath";
import {
  reconcileReservedPayout,
  sendReservedPayout,
} from "./paypalPayoutSend";

export const triggerPayout = internalAction({
  args: {
    creatorId: v.id("creators"),
  },
  handler: async (ctx, { creatorId }) => {
    const creators = await ctx.runQuery(
      internal.paypalMutations.getEligibleCreatorsForPayout,
      {},
    );
    const creator = creators.find((c: { _id: string }) => c._id === creatorId);
    if (!creator) {
      return {
        success: false,
        message: "Creator not eligible for payout",
        payoutAmountCents: 0,
      };
    }

    const creditCents = availableCreditCents(
      creator.creatorCreditCents ?? 0,
      creator.payoutsCents,
    );
    const payoutAmountCents = payoutSendCents(creditCents);

    if (payoutAmountCents <= 0) {
      return {
        success: false,
        message: "No balance to pay out",
        payoutAmountCents: 0,
      };
    }

    const reserved = await ctx.runMutation(
      internal.paypalConnectMutations.reservePayout,
      { creatorId, amountCents: creditCents },
    );

    const sent = await sendReservedPayout(ctx, {
      creatorId,
      paypalEmail: reserved.paypalEmail,
      amountCents: reserved.amountCents,
      sendCents: reserved.sendCents,
      senderBatchId: reserved.senderBatchId,
    });

    if (sent.outcome === "failed") {
      return {
        success: false,
        message: "PayPal did not complete the payout",
        payoutAmountCents: 0,
      };
    }

    return {
      success: sent.outcome === "paid",
      message:
        sent.outcome === "paid"
          ? `Payout of $${(sent.sendCents / 100).toFixed(2)} sent`
          : `Payout of $${(sent.sendCents / 100).toFixed(2)} is pending at PayPal`,
      payoutAmountCents: sent.sendCents,
    };
  },
});

export const runWeeklyPayouts = internalAction({
  args: {},
  handler: async ctx => {
    const eligibleCreators = await ctx.runQuery(
      internal.paypalMutations.getEligibleCreatorsForPayout,
      {},
    );

    if (eligibleCreators.length === 0) {
      return { payoutsProcessed: 0, results: [] };
    }

    const results: Array<{
      creatorId: string;
      success: boolean;
      message: string;
    }> = [];

    for (const creator of eligibleCreators) {
      try {
        const result = await ctx.runAction(
          internal.paypalPayouts.triggerPayout,
          {
            creatorId: creator._id as any,
          },
        );
        results.push({
          creatorId: creator._id,
          success: result.success,
          message: result.message,
        });
      } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : String(error);
        results.push({
          creatorId: creator._id,
          success: false,
          message: msg,
        });
      }
    }

    const succeeded = results.filter(r => r.success).length;
    return { payoutsProcessed: succeeded, results };
  },
});

export const reconcilePendingPayout = internalAction({
  args: { creatorId: v.id("creators") },
  handler: async (ctx, { creatorId }) => {
    const pending = await ctx.runQuery(
      internal.paypalConnectMutations.getPendingPayout,
      { creatorId },
    );
    if (!pending) return { pending: false };
    const target = await ctx.runQuery(
      internal.paypalConnectMutations.getCreatorPayoutTarget,
      { creatorId },
    );
    const email = target?.paypalEmail ?? "";
    const sent = await reconcileReservedPayout(ctx, {
      creatorId,
      paypalEmail: email,
      amountCents: pending.reservedCents,
      sendCents: pending.sendCents,
      senderBatchId: pending.senderBatchId,
      paypalBatchId: pending.paypalBatchId,
    });
    return {
      pending: sent.outcome === "pending",
      success: sent.outcome === "paid",
    };
  },
});
