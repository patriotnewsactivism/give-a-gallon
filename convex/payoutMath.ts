/** Integer-cent payout math. Platform fee is 5%, rounded to the nearest cent. */

/** Manual and scheduled payouts share this $1.00 minimum. */
export const MIN_PAYOUT_CENTS = 100;

export function platformFeeCents(amountCents: number): number {
  return Math.round(amountCents * 0.05);
}

export function creatorNetCents(amountCents: number): number {
  return amountCents - platformFeeCents(amountCents);
}

export function availablePayoutCents(
  totalAmountCents: number,
  payoutsCents: number,
): number {
  return Math.max(0, creatorNetCents(totalAmountCents) - payoutsCents);
}

export function isPayPalEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/** SUCCESS is the only batch status that means PayPal accepted the payout as paid. */
export function payoutBatchOutcome(
  status: string | undefined,
): "paid" | "pending" | "failed" {
  if (status === "SUCCESS") return "paid";
  if (status === "PENDING" || status === "PROCESSING" || status === "NEW") {
    return "pending";
  }
  return "failed";
}
