"use node";
import { getAuthUserId } from "@convex-dev/auth/server";
// Give a Gallon — PayPal Payouts actions (Node.js runtime)
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { action } from "./_generated/server";
import { availableCreditCents, MIN_PAYOUT_CENTS, payoutBatchOutcome, payoutSendCents } from "./payoutMath";

async function getPayPalToken(): Promise<string> {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_SECRET;
  if (!clientId || !secret) throw new Error("PayPal not configured");
  const base =
    process.env.PAYPAL_ENV === "sandbox"
      ? "https://api-m.sandbox.paypal.com"
      : "https://api-m.paypal.com";
  const res = await fetch(`${base}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${clientId}:${secret}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) throw new Error(`PayPal token error: ${await res.text()}`);
  return ((await res.json()) as any).access_token as string;
}

function paypalBase() {
  return process.env.PAYPAL_ENV === "sandbox"
    ? "https://api-m.sandbox.paypal.com"
    : "https://api-m.paypal.com";
}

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
  handler: async ctx => {
    const creator: any = await ctx.runQuery(
      internal.paypalConnectMutations.getMyCreator,
      {},
    );
    if (!creator) throw new Error("Creator not found");
    const totalPaidOut = creator.payoutsCents ?? 0;
    const netCents = payoutSendCents(
      availableCreditCents(creator.creatorCreditCents ?? 0, totalPaidOut),
    );
    return {
      availableCents: Math.max(0, netCents),
      pendingCents: 0,
      accountStatus: "active",
      currency: "USD",
    };
  },
});

export const requestPayout = action({
  args: { amountCents: v.number(), instant: v.boolean() },
  handler: async (ctx, { amountCents, instant }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const creator: any = await ctx.runQuery(
      internal.paypalConnectMutations.getMyCreator,
      {},
    );
    if (!creator) throw new Error("Creator not found");
    if (!(creator as any).paypalEmail)
      throw new Error("No PayPal email on file — please add one in Settings.");
    if (!Number.isInteger(amountCents) || amountCents < MIN_PAYOUT_CENTS) {
      throw new Error("Minimum payout is $1.00");
    }

    // Reserve the balance before calling PayPal so two concurrent requests
    // cannot both pass the available-balance check.
    const reserved = await ctx.runMutation(
      internal.paypalConnectMutations.reservePayout,
      {
        creatorId: creator._id,
        amountCents,
      },
    );

    // PayPal charges $0.25 per payout item. That fee is deducted once from
    // this payout, not from each donation.
    const feeCents = 25;
    const netCents = reserved.sendCents;

    const clientId = process.env.PAYPAL_CLIENT_ID;
    const secret = process.env.PAYPAL_SECRET;
    const batchId = `payout_${creator._id}_${reserved.payoutsCents}`;

    if (!clientId || !secret) {
      await ctx.runMutation(internal.paypalConnectMutations.releasePayout, {
        creatorId: creator._id,
        amountCents: reserved.amountCents,
      });
      throw new Error("PayPal not configured");
    }

    const token = await getPayPalToken();
    const amountUSD = (netCents / 100).toFixed(2);

    const res = await fetch(`${paypalBase()}/v1/payments/payouts`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": batchId,
      },
      body: JSON.stringify({
        sender_batch_header: {
          sender_batch_id: batchId,
          email_subject: "Your Give-A-Gallon payout is on its way!",
          email_message:
            "Thanks for being a creator on Give-A-Gallon. Your payout has been processed.",
        },
        items: [
          {
            recipient_type: "EMAIL",
            amount: { value: amountUSD, currency: "USD" },
            receiver: (creator as any).paypalEmail,
            note: "Give-A-Gallon creator payout",
            sender_item_id: batchId,
          },
        ],
      }),
    });

    if (!res.ok) {
      await ctx.runMutation(internal.paypalConnectMutations.releasePayout, {
        creatorId: creator._id,
        amountCents: reserved.amountCents,
      });
      throw new Error(`PayPal payout error: ${await res.text()}`);
    }

    const data = (await res.json()) as {
      batch_header?: { payout_batch_id?: string; batch_status?: string };
    };
    const outcome = payoutBatchOutcome(data.batch_header?.batch_status);
    if (outcome === "failed") {
      await ctx.runMutation(internal.paypalConnectMutations.releasePayout, {
        creatorId: creator._id,
        amountCents: reserved.amountCents,
      });
      throw new Error(
        `PayPal payout batch status: ${data.batch_header?.batch_status ?? "missing"}`,
      );
    }

    return {
      success: outcome === "paid",
      pending: outcome === "pending",
      payoutId: data.batch_header?.payout_batch_id ?? batchId,
      feeCents,
      netCents,
      method: "paypal_balance",
    };
  },
});
