import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import {
  internalAction,
  internalMutation,
  internalQuery,
  mutation,
} from "./_generated/server";
import { canAccessDonation } from "./donorOwnership";

const TAX_NOTE =
  "This receipt records your payment; it does not establish tax deductibility. Consult a qualified tax adviser if needed.";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Signed-in donor: resend a receipt for one of their own completed donations.
export const resendMyReceipt = mutation({
  args: { donationId: v.id("donations") },
  handler: async (ctx, { donationId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Sign in to resend a receipt");
    const user = await ctx.db.get(userId);
    const donation = await ctx.db.get(donationId);
    if (!donation || donation.status !== "completed") {
      throw new Error("Completed donation not found");
    }
    if (!canAccessDonation(donation, userId, user)) {
      throw new Error("You can only resend a receipt for your own donation");
    }
    if (!donation.donorEmail) {
      throw new Error("This donation has no saved email for a receipt");
    }

    const now = Date.now();
    if (donation.receiptLastRequestedAt !== undefined && now - donation.receiptLastRequestedAt < 60_000) {
      throw new Error("Please wait a minute before requesting another receipt");
    }
    await ctx.db.patch(donationId, { receiptLastRequestedAt: now });
    await ctx.scheduler.runAfter(0, internal.receipts.deliverReceipt, {
      donationId,
    });
    return { ok: true };
  },
});

export const deliverReceipt = internalAction({
  args: { donationId: v.id("donations") },
  handler: async (ctx, { donationId }) => {
    const payload = await ctx.runQuery(internal.receipts.loadReceipt, {
      donationId,
    });
    if (!payload) return;

    const key = process.env.RESEND_API_KEY;
    if (!key) {
      await ctx.runMutation(internal.receipts.logEmail, {
        to: payload.to,
        subject: payload.subject,
        status: "failed",
        error: "RESEND_API_KEY not set",
        relatedId: donationId,
      });
      return;
    }

    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Give-A-Gallon <alerts@giveagallon.org>",
          to: [payload.to],
          subject: payload.subject,
          html: payload.html,
        }),
      });
      if (!res.ok) {
        const err = await res.text();
        await ctx.runMutation(internal.receipts.logEmail, {
          to: payload.to,
          subject: payload.subject,
          status: "failed",
          error: err.slice(0, 500),
          relatedId: donationId,
        });
        return;
      }
      await ctx.runMutation(internal.receipts.logEmail, {
        to: payload.to,
        subject: payload.subject,
        status: "sent",
        relatedId: donationId,
      });
    } catch (err) {
      await ctx.runMutation(internal.receipts.logEmail, {
        to: payload.to,
        subject: payload.subject,
        status: "failed",
        error: err instanceof Error ? err.message : String(err),
        relatedId: donationId,
      });
    }
  },
});

export const loadReceipt = internalQuery({
  args: { donationId: v.id("donations") },
  handler: async (ctx, { donationId }) => {
    const donation = await ctx.db.get(donationId);
    if (!donation || donation.status !== "completed" || !donation.donorEmail) {
      return null;
    }
    const creator = await ctx.db.get(donation.creatorId);
    const creatorName = creator?.displayName ?? "a campaign";
    const creatorSlug = creator?.slug ?? "";
    const amount = "$" + (donation.amountCents / 100).toFixed(2);
    const date = new Date(donation.createdAt).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const link = "https://www.giveagallon.org/" + encodeURIComponent(creatorSlug);
    const subject = "Your Give-A-Gallon receipt for " + creatorName;
    const money = (cents: number) => "$" + (cents / 100).toFixed(2);
    const giftCents = donation.giftCents ?? donation.amountCents;
    const feeCover = donation.feeCoverMode === "cover";
    const hasFeeData =
      donation.processingFeeEstimateCents != null ||
      donation.processingFeeActualCents != null;
    const feeRows = hasFeeData
      ? [
          `<li>Gift (${donation.gallons} × $4.25): ${money(giftCents)}</li>`,
          `<li>Platform fee (5% of gift): ${money(donation.platformFeeCents)}</li>`,
          `<li>PayPal processing fee — estimate at checkout: ${money(
            donation.processingFeeEstimateCents ?? 0,
          )}</li>`,
          `<li>PayPal processing fee — actual: ${
            donation.processingFeeActualCents != null
              ? money(donation.processingFeeActualCents)
              : "reconciled later"
          }</li>`,
          feeCover
            ? `<li>Fees covered by donor (fee cover): ${money(
                donation.feeCoverCents ?? 0,
              )} — the full gift reaches the creator</li>`
            : `<li>Donor did not cover fees</li>`,
          `<li>Total charged: ${money(donation.amountCents)}</li>`,
          `<li>Creator receives (credit): ${money(
            donation.creatorCreditCents ?? 0,
          )}</li>`,
        ]
      : [
          `<li>Amount paid: ${amount}</li>`,
          `<li>Creator receives (credit): ${money(
            donation.creatorCreditCents ?? 0,
          )}</li>`,
        ];
    const reconciliationNote =
      feeCover && (donation.trueUpCents ?? 0) > 0
        ? `<p>True-up: ${money(
            donation.trueUpCents ?? 0,
          )} was deducted from the creator's next payout because actual processing exceeded the estimate by more than the $0.50 per-donation platform absorption cap.</p>`
        : "";
    const html =
      '<!DOCTYPE html><html><body style="font-family:sans-serif;background:#0a0a0a;color:#eee;padding:24px;">' +
      '<h1 style="font-size:20px;">Give-A-Gallon receipt</h1>' +
      '<p>Thank you for supporting <a href="' +
      escapeHtml(link) +
      '" style="color:#f97316;">' +
      escapeHtml(creatorName) +
      "</a>.</p><ul>" +
      "<li>Campaign: " +
      escapeHtml(creatorName) +
      "</li><li>Gallons: " +
      donation.gallons +
      "</li>" +
      feeRows.join("") +
      "<li>Date: " +
      escapeHtml(date) +
      "</li><li>Donation reference: " +
      escapeHtml(donation._id) +
      "</li></ul>" +
      (feeCover
        ? "<p>You chose to cover all fees, so the full gift reaches the creator.</p>"
        : "") +
      reconciliationNote +
      "<p>Actual PayPal processing fees are set by PayPal and may differ from the estimate shown at checkout. If the actual fee differs, the difference is reconciled: the platform absorbs up to $0.50 per donation, and any excess is a true-up deducted from the creator's next payout with notice; any donor overage is refunded.</p>" +
      "<p>" +
      TAX_NOTE +
      " This receipt does not establish tax deductibility. Donations are generally not tax-deductible unless the creator is a registered 501(c)(3) and the receipt meets the applicable requirements; consult a qualified tax adviser.</p>" +
      "<p>Questions or refund requests: <a href=\"mailto:support@giveagallon.org\" style=\"color:#f97316;\">support@giveagallon.org</a>.</p>" +
      "<p>Donations are generally non-refundable. If you believe a charge was unauthorized, contact support.</p>" +
      "</body></html>";
    return { to: donation.donorEmail, subject, html };
  },
});

export const logEmail = internalMutation({
  args: {
    to: v.string(),
    subject: v.string(),
    status: v.union(v.literal("sent"), v.literal("failed")),
    error: v.optional(v.string()),
    relatedId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("emailLog", {
      to: args.to,
      subject: args.subject,
      type: "donation_receipt",
      relatedId: args.relatedId,
      status: args.status,
      error: args.error,
      createdAt: Date.now(),
    });
  },
});
