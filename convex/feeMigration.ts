"use node";

import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { action, internalAction } from "./_generated/server";
import {
  type DonationPlan,
  planDonation,
  reportCreators,
} from "./feeMigrationMath";

function paypalBase(): string {
  return process.env.PAYPAL_ENV === "sandbox"
    ? "https://api-m.sandbox.paypal.com"
    : "https://api-m.paypal.com";
}

async function getPayPalToken(): Promise<string> {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_SECRET;
  if (!clientId || !secret) throw new Error("PayPal not configured");
  const res = await fetch(`${paypalBase()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) throw new Error(`PayPal token error: ${await res.text()}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

async function feeFromCapture(
  token: string,
  captureId: string,
): Promise<string | undefined> {
  const res = await fetch(`${paypalBase()}/v2/payments/captures/${captureId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return undefined;
  const data = (await res.json()) as {
    seller_receivable_breakdown?: { paypal_fee?: { value?: string } };
  };
  return data.seller_receivable_breakdown?.paypal_fee?.value;
}

async function feeForDonation(
  token: string,
  captureId: string | undefined,
  orderId: string | undefined,
): Promise<string | undefined> {
  if (captureId) {
    const fee = await feeFromCapture(token, captureId);
    if (fee) return fee;
  }
  if (!orderId) return undefined;
  const res = await fetch(`${paypalBase()}/v2/checkout/orders/${orderId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return undefined;
  const data = (await res.json()) as {
    purchase_units?: Array<{
      payments?: {
        captures?: Array<{
          id?: string;
          seller_receivable_breakdown?: { paypal_fee?: { value?: string } };
        }>;
      };
    }>;
  };
  const capture = data.purchase_units?.[0]?.payments?.captures?.[0];
  const fee = capture?.seller_receivable_breakdown?.paypal_fee?.value;
  if (fee) return fee;
  if (capture?.id) return feeFromCapture(token, capture.id);
  return undefined;
}

export const backfillOptionC = internalAction({
  args: { dryRun: v.boolean() },
  handler: async (ctx, { dryRun }) => {
    const donations = await ctx.runQuery(
      internal.feeMigrationData.listCompletedDonations,
      {},
    );
    const creators = await ctx.runQuery(
      internal.feeMigrationData.listCreators,
      {},
    );
    const token = await getPayPalToken();
    const plans: DonationPlan[] = [];

    for (const donation of donations) {
      const alreadyCredited =
        typeof donation.paypalFeeCents === "number" &&
        typeof donation.creatorCreditCents === "number" &&
        !donation.feeReviewRequired;
      const feeValue = alreadyCredited
        ? undefined
        : await feeForDonation(token, donation.captureId, donation.orderId);
      plans.push(planDonation(donation, feeValue));
    }

    const creatorsReport = reportCreators(creators, plans);

    if (!dryRun) {
      for (const plan of plans) {
        if (plan.action === "skip") continue;
        await ctx.runMutation(internal.feeMigrationData.applyDonationPlan, {
          donationId: plan.donationId as any,
          action: plan.action,
          ...(plan.action === "credit"
            ? {
                platformFeeCents: plan.platformFeeCents,
                paypalFeeCents: plan.paypalFeeCents,
                creatorCreditCents: plan.creatorCreditCents,
              }
            : {}),
        });
      }
      for (const creator of creatorsReport) {
        await ctx.runMutation(internal.feeMigrationData.setCreatorCredit, {
          creatorId: creator.creatorId as any,
          creatorCreditCents: creator.afterCreditCents,
        });
      }
    }

    return {
      dryRun,
      donationCount: plans.length,
      credited: plans.filter(plan => plan.action === "credit").length,
      skipped: plans.filter(plan => plan.action === "skip").length,
      review: plans.filter(plan => plan.action === "review").length,
      creators: creatorsReport,
    };
  },
});

export const runBackfill = action({
  args: { dryRun: v.optional(v.boolean()) },
  handler: async (ctx, { dryRun }): Promise<unknown> => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    await ctx.runQuery(internal.feeMigrationData.assertAdminUser, { userId });
    return await ctx.runAction(internal.feeMigration.backfillOptionC, {
      dryRun: dryRun ?? true,
    });
  },
});
