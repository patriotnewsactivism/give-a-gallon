/** Integer-cent helpers for PayPal amounts. No network or Convex imports. */

export function paypalValueToCents(value: string): number {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    throw new Error(`Invalid PayPal amount: ${value}`);
  }
  const [dollars, fraction = ""] = value.split(".");
  const cents = Number(dollars) * 100 + Number((fraction + "00").slice(0, 2));
  if (!Number.isInteger(cents)) {
    throw new Error(`Invalid PayPal amount: ${value}`);
  }
  return cents;
}

export function assertCapturedPayment(args: {
  donationId: string;
  expectedAmountCents: number;
  captureId: string | undefined;
  captureStatus: string | undefined;
  currency: string | undefined;
  capturedValue: string | undefined;
  customId: string | undefined;
}): void {
  if (!args.captureId) throw new Error("PayPal capture id missing");
  if (args.captureStatus !== "COMPLETED") {
    throw new Error(`PayPal capture is not completed: ${args.captureStatus ?? "missing"}`);
  }
  if (args.currency !== "USD") {
    throw new Error(`Unexpected PayPal currency: ${args.currency ?? "missing"}`);
  }
  if (!args.capturedValue) throw new Error("PayPal capture amount missing");
  const capturedCents = paypalValueToCents(args.capturedValue);
  if (capturedCents !== args.expectedAmountCents) {
    throw new Error(
      `PayPal capture amount ${capturedCents} does not match donation ${args.expectedAmountCents}`,
    );
  }
  if (args.customId !== args.donationId) {
    throw new Error("PayPal capture custom_id does not match donation");
  }
}

export function isWholeGallonCount(gallons: number): boolean {
  return Number.isInteger(gallons) && gallons >= 1 && gallons <= 1000;
}
