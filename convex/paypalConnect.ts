"use node";
import { getAuthUserId } from "@convex-dev/auth/server";
// Give a Gallon — PayPal Payouts actions (Node.js runtime)
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { action } from "./_generated/server";
import { availableCreditCents, payoutSendCents } from "./payoutMath";
import {
  reconcileReservedPayout,
  sendReservedPayout,
} from "./paypalPayoutSend";

export const startOnboarding = action({
  args: { paypalEmail: v.string() },
  handler: async (ctx, { paypalEmail }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const creator: any = await ctx.runQuery(
      internal.paypalConnectMutations.getMyCreator,
      {},
    );
    if (!creator) throw new Error("Creator profile not found");
    await ctx.runMutation(internal.paypalConnectMutations.setPayPalEmail, {
      creatorId: creator._id,
      paypalEmail,
    });
    return { success: true };
  },
});

export const getBalance = action({
  args: {},
  handler: async (
    ctx,
  ): Promise<{
    creditCents: number;
    availableCents: number;
    pendingCents: number;
    pendingStatus: "pending" | null;
    accountStatus: string;
    currency: string;
  }> => {
    const creator: any = await ctx.runQuery(
      internal.paypalConnectMutations.getMyCreator,
      {},
    );
    if (!creator) throw new Error("Creator not found");
    const totalPaidOut = creator.payoutsCents ?? 0;
    const creditCents = availableCreditCents(
      creator.creatorCreditCents ?? 0,
      totalPaidOut,
    );
    const pending: { reservedCents: number } | null = await ctx.runQuery(
      internal.paypalConnectMutations.getPendingPayout,
      { creatorId: creator._id },
    );
    return {
      creditCents,
      availableCents: Math.max(0, payoutSendCents(creditCents)),
      pendingCents: pending?.reservedCents ?? 0,
      pendingStatus: pending ? "pending" : null,
      accountStatus: "active",
      currency: "USD",
    };
  },
});

export const requestPayout = action({
  args: { amountCents: v.number(), instant: v.boolean() },
  handler: async (
    ctx,
    { amountCents },
  ): Promise<{
    success: boolean;
    pending: boolean;
    payoutId: string;
    feeCents: number;
    netCents: number;
    creditCents: number;
    method: string;
  }> => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const creator: any = await ctx.runQuery(
      internal.paypalConnectMutations.getMyCreator,
      {},
    );
    if (!creator) throw new Error("Creator not found");
    if (!(creator as any).paypalEmail)
      throw new Error("No PayPal email on file — please add one in Settings.");
    // Reserve the balance before calling PayPal so two concurrent requests
    // cannot both pass the available-balance check.
    const reserved: {
      paypalEmail: string;
      amountCents: number;
      sendCents: number;
      senderBatchId: string;
    } = await ctx.runMutation(internal.paypalConnectMutations.reservePayout, {
      creatorId: creator._id,
      amountCents,
    });

    const sent = await sendReservedPayout(ctx, {
      creatorId: creator._id,
      paypalEmail: reserved.paypalEmail,
      amountCents: reserved.amountCents,
      sendCents: reserved.sendCents,
      senderBatchId: reserved.senderBatchId,
    });
    if (sent.outcome === "failed") {
      throw new Error("PayPal did not complete the payout");
    }

    return {
      success: sent.outcome === "paid",
      pending: sent.outcome === "pending",
      payoutId: sent.payoutId,
      feeCents: 25,
      netCents: sent.sendCents,
      creditCents: reserved.amountCents,
      method: "paypal_balance",
    };
  },
});

export const reconcileMyPayout = action({
  args: {},
  handler: async ctx => {
    const creator: any = await ctx.runQuery(
      internal.paypalConnectMutations.getMyCreator,
      {},
    );
    if (!creator) throw new Error("Creator not found");
    const pending = await ctx.runQuery(
      internal.paypalConnectMutations.getPendingPayout,
      { creatorId: creator._id },
    );
    if (!pending) return { pending: false };
    const sent = await reconcileReservedPayout(ctx, {
      creatorId: creator._id,
      paypalEmail: creator.paypalEmail,
      amountCents: pending.reservedCents,
      sendCents: pending.sendCents,
      senderBatchId: pending.senderBatchId,
      paypalBatchId: pending.paypalBatchId,
    });
    return {
      pending: sent.outcome === "pending",
      success: sent.outcome === "paid",
      payoutId: sent.payoutId,
    };
  },
});
