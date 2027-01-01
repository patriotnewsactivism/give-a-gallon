"use node";
// Give a Gallon — PayPal Checkout actions (Node.js runtime)
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { api, internal } from "./_generated/api";
import { action, internalAction } from "./_generated/server";
import { paypalBase } from "./paypalEnv";
import { assertCapturedPayment, isWholeGallonCount } from "./paypalMoney";
import { quoteFee, DEFAULT_PLATFORM_FEE_BPS, EXPERIMENTAL_PLATFORM_FEE_BPS } from "./feeMath";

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

type PayPalCapture = {
  id?: string;
  status?: string;
  custom_id?: string;
  amount?: { currency_code?: string; value?: string };
  seller_receivable_breakdown?: { paypal_fee?: { value?: string } };
};

async function readCapture(
  token: string,
  captureId: string,
): Promise<PayPalCapture> {
  const res = await fetch(`${paypalBase()}/v2/payments/captures/${captureId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(`Failed to load PayPal capture: ${await res.text()}`);
  }
  return (await res.json()) as PayPalCapture;
}

async function creditCapturedDonation(
  ctx: { runQuery: Function; runMutation: Function },
  token: string,
  donation: {
    _id: string;
    amountCents: number;
    status: string;
    stripeSessionId?: string;
  },
  captureId: string,
): Promise<void> {
  const capture = await readCapture(token, captureId);
  let customId = capture.custom_id;
  if (!customId && donation.stripeSessionId) {
    const orderRes = await fetch(
      `${paypalBase()}/v2/checkout/orders/${donation.stripeSessionId}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (!orderRes.ok) {
      throw new Error(`Failed to load PayPal order: ${await orderRes.text()}`);
    }
    const order = (await orderRes.json()) as {
      purchase_units?: Array<{
        custom_id?: string;
        payments?: { captures?: Array<{ id?: string }> };
      }>;
    };
    const unit = order.purchase_units?.[0];
    const listed = unit?.payments?.captures?.some(c => c.id === captureId);
    if (!listed) throw new Error("Capture is not part of the donation order");
    customId = unit?.custom_id;
  }
  assertCapturedPayment({
    donationId: donation._id,
    expectedAmountCents: donation.amountCents,
    captureId: capture.id,
    captureStatus: capture.status,
    currency: capture.amount?.currency_code,
    capturedValue: capture.amount?.value,
    customId,
  });
  await ctx.runMutation(internal.paypalMutations.completeDonation, {
    donationId: donation._id,
    paypalCaptureId: captureId,
    capturedAmountCents: donation.amountCents,
    paypalFeeValue: capture.seller_receivable_breakdown?.paypal_fee?.value,
  });
}

export const createCheckoutSession = action({
  args: {
    creatorId: v.id("creators"),
    gallons: v.number(),
    feeCover: v.boolean(),
    donorName: v.optional(v.string()),
    donorEmail: v.optional(v.string()),
    message: v.optional(v.string()),
    isAnonymous: v.boolean(),
    referralCode: v.optional(v.string()),
  },
  handler: async (
    ctx,
    args,
  ): Promise<{ url: string; orderId: string; donationId: string }> => {
    if (!isWholeGallonCount(args.gallons))
      throw new Error("Gallons must be a whole number between 1 and 1000");
    // The server quotes the fee split and charges that total. The client only
    // chooses gallons + fee cover; it never supplies amounts.
    const creator = await ctx.runQuery(api.creators.getById, {
      id: args.creatorId,
    });
    if (!creator) throw new Error("Creator not found");
    const feeMode = (creator as { feeMode?: string } | null)?.feeMode;
    const platformFeeBps =
      feeMode === "platform3"
        ? EXPERIMENTAL_PLATFORM_FEE_BPS
        : DEFAULT_PLATFORM_FEE_BPS;
    const quote = quoteFee({
      gallons: args.gallons,
      feeCover: args.feeCover,
      platformFeeBps,
    });
    if (!quote.ok) throw new Error(quote.error);
    const q = quote.quote;
    const amountUSD = (q.totalChargedCents / 100).toFixed(2);

    const donorUserId = (await getAuthUserId(ctx)) ?? undefined;
    const donationId: string = await ctx.runMutation(
      internal.paypalMutations.createPendingDonation,
      {
        creatorId: args.creatorId,
        gallons: args.gallons,
        amountCents: q.totalChargedCents,
        platformFeeCents: q.platformFeeCents,
        giftCents: q.giftCents,
        processingFeeEstimateCents: q.processingFeeEstimateCents,
        totalChargedCents: q.totalChargedCents,
        feeCover: q.feeCoverMode === "cover",
        platformFeeBps: q.platformFeeBps,
        donorName: args.donorName,
        donorEmail: args.donorEmail,
        donorUserId,
        message: args.message,
        isAnonymous: args.isAnonymous,
        referralCode: args.referralCode,
      },
    );

    const siteUrl = process.env.SITE_URL || "https://www.giveagallon.org";
    const token = await getPayPalToken();

    const orderRes = await fetch(`${paypalBase()}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": donationId,
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            reference_id: donationId,
            description:
              `${args.gallons} Gallon${args.gallons > 1 ? "s" : ""} of Fuel — Give-A-Gallon` +
              (q.feeCoverMode === "cover"
                ? " (donor covers platform + processing fees)"
                : ""),
            custom_id: donationId,
            amount: { currency_code: "USD", value: amountUSD },
          },
        ],
        application_context: {
          brand_name: "Give-A-Gallon",
          landing_page: "NO_PREFERENCE",
          user_action: "PAY_NOW",
          return_url: `${siteUrl}/donation-success?donation_id=${donationId}`,
          cancel_url: `${siteUrl}/donation-cancel`,
        },
      }),
    });

    if (!orderRes.ok)
      throw new Error(
        `Failed to create PayPal order: ${await orderRes.text()}`,
      );
    const orderData = (await orderRes.json()) as {
      id: string;
      links: Array<{ rel: string; href: string }>;
    };
    const approveLink = orderData.links?.find(l => l.rel === "approve")?.href;
    if (!approveLink) throw new Error("No PayPal approve link returned");

    await ctx.runMutation(internal.paypalMutations.setPayPalOrderId, {
      donationId: donationId as any,
      paypalOrderId: orderData.id,
    });

    return { url: approveLink, orderId: orderData.id, donationId };
  },
});

export const captureOrder = action({
  args: { orderId: v.string() },
  handler: async (
    ctx,
    { orderId },
  ): Promise<{ success: boolean; donationId: string }> => {
    const donation = await ctx.runQuery(
      internal.paypalMutations.getDonationByPayPalOrderId,
      { paypalOrderId: orderId },
    );
    if (!donation) throw new Error("Unknown PayPal order");
    if (donation.status === "completed") {
      return { success: true, donationId: donation._id };
    }

    const token = await getPayPalToken();
    const res = await fetch(
      `${paypalBase()}/v2/checkout/orders/${orderId}/capture`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "PayPal-Request-Id": `capture-${donation._id}`,
        },
      },
    );

    let captureId: string | undefined;
    if (res.ok) {
      const data = (await res.json()) as {
        purchase_units?: Array<{
          payments?: { captures?: Array<{ id?: string }> };
        }>;
      };
      captureId = data.purchase_units?.[0]?.payments?.captures?.[0]?.id;
    } else {
      // A retry after a successful capture is safe: reload the order and
      // credit only if PayPal already captured this donation's amount.
      const orderRes = await fetch(
        `${paypalBase()}/v2/checkout/orders/${orderId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!orderRes.ok) {
        throw new Error(`Failed to capture PayPal order: ${await res.text()}`);
      }
      const order = (await orderRes.json()) as {
        purchase_units?: Array<{
          payments?: { captures?: Array<{ id?: string }> };
        }>;
      };
      captureId = order.purchase_units?.[0]?.payments?.captures?.[0]?.id;
    }

    if (!captureId) throw new Error("PayPal capture id missing");
    await creditCapturedDonation(ctx, token, donation, captureId);
    return { success: true, donationId: donation._id };
  },
});

export const handleWebhook = internalAction({
  args: { payload: v.string(), headers: v.string() },
  handler: async (
    ctx,
    { payload, headers },
  ): Promise<{ received: boolean }> => {
    const parsedHeaders = JSON.parse(headers) as Record<string, string>;

    const transmissionId = parsedHeaders["paypal-transmission-id"];
    const transmissionTime = parsedHeaders["paypal-transmission-time"];
    const certUrl = parsedHeaders["paypal-cert-url"];
    const authAlgo = parsedHeaders["paypal-auth-algo"];
    const transmissionSig = parsedHeaders["paypal-transmission-sig"];

    if (
      !transmissionId ||
      !transmissionTime ||
      !certUrl ||
      !authAlgo ||
      !transmissionSig
    ) {
      throw new Error("Missing PayPal webhook signature headers");
    }

    const webhookId = process.env.PAYPAL_WEBHOOK_ID;
    if (!webhookId) {
      throw new Error("PAYPAL_WEBHOOK_ID environment variable not configured");
    }

    const token = await getPayPalToken();

    const verifyRes = await fetch(
      `${paypalBase()}/v1/notifications/verify-webhook-signature`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          auth_algo: authAlgo,
          cert_url: certUrl,
          transmission_id: transmissionId,
          transmission_sig: transmissionSig,
          transmission_time: transmissionTime,
          webhook_id: webhookId,
          webhook_event: JSON.parse(payload),
        }),
      },
    );

    if (!verifyRes.ok) {
      const errorText = await verifyRes.text();
      console.error(`PayPal webhook verification failed: ${errorText}`);
      throw new Error("Webhook signature verification failed");
    }

    const verifyData = (await verifyRes.json()) as {
      verification_status: string;
    };

    if (verifyData.verification_status !== "SUCCESS") {
      throw new Error(
        `Webhook verification status: ${verifyData.verification_status}`,
      );
    }

    const event = JSON.parse(payload) as {
      id?: string;
      event_type: string;
      resource: {
        id?: string;
        custom_id?: string;
      };
    };

    // Approval is not payment. Credit only a completed capture, after PayPal
    // confirms amount, currency, and donation id.
    if (event.event_type !== "PAYMENT.CAPTURE.COMPLETED") {
      return { received: true };
    }

    const captureId = event.resource?.id;
    const donationId = event.resource?.custom_id;
    if (!captureId || !donationId) {
      throw new Error("Capture webhook missing capture id or donation id");
    }

    const donation = await ctx.runQuery(
      internal.paypalMutations.getDonationForCapture,
      { donationId },
    );
    if (!donation) throw new Error("Donation not found for capture");
    // Credit first. completeDonation is idempotent, so a PayPal retry after a
    // crash still records the gift. Claiming the event first would drop the retry.
    await creditCapturedDonation(ctx, token, donation, captureId);
    await ctx.runMutation(internal.paypalMutations.claimWebhookEvent, {
      eventKey: event.id || transmissionId,
    });
    return { received: true };
  },
});
