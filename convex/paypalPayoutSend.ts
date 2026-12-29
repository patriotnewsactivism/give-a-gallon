"use node";

import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import type { ActionCtx } from "./_generated/server";
import {
  classifyPayoutHttp,
  isDuplicateSenderBatch,
  payoutBatchOutcome,
} from "./payoutMath";
import { paypalBase } from "./paypalEnv";

type ReservedPayout = {
  creatorId: Id<"creators">;
  paypalEmail: string;
  amountCents: number;
  sendCents: number;
  senderBatchId: string;
};

type PayoutSendResult = {
  outcome: "paid" | "pending" | "failed";
  payoutId: string;
  sendCents: number;
};

async function getPayPalToken(): Promise<string> {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_SECRET;
  if (!clientId || !secret) throw new Error("PayPal not configured");
  const res = await fetch(`${paypalBase()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${clientId}:${secret}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) throw new Error(`PayPal token error: ${await res.text()}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

function payoutBody(reserved: ReservedPayout) {
  return {
    sender_batch_header: {
      sender_batch_id: reserved.senderBatchId,
      email_subject: "You received a payout from Give-A-Gallon",
      email_message:
        "Thank you for your campaign on Give-A-Gallon. Here is your latest payout.",
    },
    items: [
      {
        recipient_type: "EMAIL",
        amount: {
          value: (reserved.sendCents / 100).toFixed(2),
          currency: "USD",
        },
        note: "Give-A-Gallon campaign payout",
        receiver: reserved.paypalEmail,
        sender_item_id: reserved.senderBatchId,
      },
    ],
  };
}

async function release(
  ctx: ActionCtx,
  reserved: ReservedPayout,
): Promise<void> {
  await ctx.runMutation(internal.paypalConnectMutations.releasePayout, {
    creatorId: reserved.creatorId,
    amountCents: reserved.amountCents,
  });
}

async function readBatch(
  token: string,
  batchId: string,
): Promise<{ status?: string; batchId: string } | null> {
  const res = await fetch(
    `${paypalBase()}/v1/payments/payouts/${batchId}?fields=batch_header`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as {
    batch_header?: { payout_batch_id?: string; batch_status?: string };
  };
  return {
    status: data.batch_header?.batch_status,
    batchId: data.batch_header?.payout_batch_id ?? batchId,
  };
}

function batchIdFromDuplicate(body: string): string | null {
  const match = body.match(/\/v1\/payments\/payouts\/([A-Za-z0-9]+)/);
  return match?.[1] ?? null;
}

async function finishFromStatus(
  ctx: ActionCtx,
  reserved: ReservedPayout,
  batchId: string,
  batchStatus: string | undefined,
): Promise<PayoutSendResult> {
  const outcome = payoutBatchOutcome(batchStatus);
  if (outcome === "failed") {
    await release(ctx, reserved);
    return { outcome, payoutId: batchId, sendCents: reserved.sendCents };
  }
  await ctx.runMutation(internal.paypalConnectMutations.markPayoutAttempt, {
    senderBatchId: reserved.senderBatchId,
    status: outcome === "paid" ? "paid" : "pending",
    paypalBatchId: batchId,
  });
  return { outcome, payoutId: batchId, sendCents: reserved.sendCents };
}

/** Send a reserved payout. Ambiguous PayPal results stay reserved. */
export async function sendReservedPayout(
  ctx: ActionCtx,
  reserved: ReservedPayout,
): Promise<PayoutSendResult> {
  let token: string;
  try {
    token = await getPayPalToken();
  } catch (error) {
    await release(ctx, reserved);
    throw error;
  }

  let res: Response;
  try {
    res = await fetch(`${paypalBase()}/v1/payments/payouts`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": reserved.senderBatchId,
      },
      body: JSON.stringify(payoutBody(reserved)),
    });
  } catch {
    return {
      outcome: "pending",
      payoutId: reserved.senderBatchId,
      sendCents: reserved.sendCents,
    };
  }

  const body = await res.text();
  const kind = classifyPayoutHttp(res.status);
  if (kind === "ambiguous") {
    return {
      outcome: "pending",
      payoutId: reserved.senderBatchId,
      sendCents: reserved.sendCents,
    };
  }
  if (kind === "definitive") {
    if (isDuplicateSenderBatch(body)) {
      const existingId = batchIdFromDuplicate(body);
      if (existingId) {
        const batch = await readBatch(token, existingId);
        if (batch) {
          return finishFromStatus(ctx, reserved, batch.batchId, batch.status);
        }
      }
      return {
        outcome: "pending",
        payoutId: existingId ?? reserved.senderBatchId,
        sendCents: reserved.sendCents,
      };
    }
    await release(ctx, reserved);
    throw new Error("PayPal rejected the payout");
  }

  const data = JSON.parse(body) as {
    batch_header?: { payout_batch_id?: string; batch_status?: string };
  };
  const batchId = data.batch_header?.payout_batch_id ?? reserved.senderBatchId;
  return finishFromStatus(
    ctx,
    reserved,
    batchId,
    data.batch_header?.batch_status,
  );
}

/** Check a pending payout by PayPal batch id, or by resubmitting the same sender batch id. */
export async function reconcileReservedPayout(
  ctx: ActionCtx,
  reserved: ReservedPayout & { paypalBatchId?: string },
): Promise<PayoutSendResult> {
  const token = await getPayPalToken();
  if (reserved.paypalBatchId) {
    const batch = await readBatch(token, reserved.paypalBatchId);
    if (!batch) {
      return {
        outcome: "pending",
        payoutId: reserved.paypalBatchId,
        sendCents: reserved.sendCents,
      };
    }
    return finishFromStatus(ctx, reserved, batch.batchId, batch.status);
  }
  return sendReservedPayout(ctx, reserved);
}
