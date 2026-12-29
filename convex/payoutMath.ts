/**
 * Option C creator credit, all integer cents.
 *
 * Platform fee = 5% of gross, rounded to the nearest cent.
 * Math.round is the rounding rule: a half cent rounds away from zero
 * for these positive amounts (0.5 -> 1).
 *
 * Donation credit = gross - platform fee - actual PayPal checkout fee.
 * The checkout fee must come from the capture. A missing fee is not estimated.
 *
 * Payout fee = 25 cents once per payout item, deducted from the amount sent.
 * The creator credit settled by a payout is the full available credit.
 * The PayPal item amount is that credit minus 25 cents.
 */

export const MIN_PAYOUT_CENTS = 100;
export const PAYOUT_FEE_CENTS = 25;

export function platformFeeCents(amountCents: number): number {
  return Math.round(amountCents * 0.05);
}

/** Parse a PayPal money string into integer cents. Returns null if unusable. */
export function paypalFeeToCents(
  value: string | undefined | null,
): number | null {
  if (!value || !/^\d+(\.\d{1,2})?$/.test(value)) return null;
  const [dollars, fraction = ""] = value.split(".");
  return Number(dollars) * 100 + Number((fraction + "00").slice(0, 2));
}

export type DonationCredit =
  | {
      status: "credited";
      platformFeeCents: number;
      paypalFeeCents: number;
      creatorCreditCents: number;
    }
  | { status: "needs_review"; reason: string };

export function donationCredit(
  grossCents: number,
  paypalFeeValue: string | undefined | null,
): DonationCredit {
  if (!Number.isInteger(grossCents) || grossCents <= 0) {
    return {
      status: "needs_review",
      reason: "Donation amount is not a positive integer number of cents",
    };
  }
  const paypalFeeCents = paypalFeeToCents(paypalFeeValue);
  if (paypalFeeCents === null) {
    return { status: "needs_review", reason: "PayPal checkout fee is missing" };
  }
  const platformFee = platformFeeCents(grossCents);
  const creatorCreditCents = grossCents - platformFee - paypalFeeCents;
  if (creatorCreditCents < 0) {
    return {
      status: "needs_review",
      reason: "Fees exceed the donation amount",
    };
  }
  return {
    status: "credited",
    platformFeeCents: platformFee,
    paypalFeeCents,
    creatorCreditCents,
  };
}

export function availableCreditCents(
  creatorCreditCents: number,
  payoutsCents: number,
): number {
  return Math.max(0, creatorCreditCents - payoutsCents);
}

/** Amount sent to PayPal after the per-payout fee. Never negative. */
export function payoutSendCents(availableCents: number): number {
  if (availableCents < MIN_PAYOUT_CENTS) return 0;
  const send = availableCents - PAYOUT_FEE_CENTS;
  return send > 0 ? send : 0;
}

/**
 * Verified tiers from the creator verification workflow:
 * verificationStatus is community, journalist, organization, or platform.
 * unverified, missing, and any other value stay locked.
 */
export function isPayoutVerified(
  verificationStatus: string | undefined | null,
): boolean {
  return (
    verificationStatus === "community" ||
    verificationStatus === "journalist" ||
    verificationStatus === "organization" ||
    verificationStatus === "platform"
  );
}

export function isPayPalEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function payoutBatchOutcome(
  status: string | undefined,
): "paid" | "pending" | "failed" {
  if (status === "SUCCESS") return "paid";
  if (status === "PENDING" || status === "PROCESSING" || status === "NEW") {
    return "pending";
  }
  return "failed";
}

export type CronCreator = {
  isActive: boolean;
  paypalEmail?: string | null;
  verificationStatus?: string | null;
  creatorCreditCents?: number | null;
  payoutsCents?: number | null;
};

/** Cron eligibility and send amount, using stored creator credit. */
export function cronPayoutPlan(
  creator: CronCreator,
): { creditCents: number; sendCents: number } | null {
  if (!creator.isActive || !creator.paypalEmail) return null;
  if (!isPayoutVerified(creator.verificationStatus)) return null;
  const creditCents = availableCreditCents(
    creator.creatorCreditCents ?? 0,
    creator.payoutsCents ?? 0,
  );
  const sendCents = payoutSendCents(creditCents);
  if (creditCents < MIN_PAYOUT_CENTS || sendCents <= 0) return null;
  return { creditCents, sendCents };
}

/**
 * Classify a PayPal payout HTTP result.
 * A missing status means the request threw before a response arrived.
 */
export function classifyPayoutHttp(
  status: number | null,
): "ok" | "definitive" | "ambiguous" {
  if (status === null) return "ambiguous";
  if (status >= 200 && status < 300) return "ok";
  if (status === 408 || status === 429 || status >= 500) return "ambiguous";
  if (status >= 400) return "definitive";
  return "ambiguous";
}

export function isDuplicateSenderBatch(body: string): boolean {
  const text = body.toLowerCase();
  return (
    text.includes("sender_batch_id") &&
    (text.includes("duplicate") || text.includes("already"))
  );
}
