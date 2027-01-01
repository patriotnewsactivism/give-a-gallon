/**
 * Give-A-Gallon fee math — the single source of truth.
 *
 * The Convex checkout/capture code and the donation form both import this pure
 * module, so the pre-payment breakdown cannot drift from what is charged.
 *
 * All amounts are integer cents. Rounding is Math.round (half away from zero
 * for positive amounts). Never do money math in floats.
 *
 * Standard (fee cover off — current behaviour):
 *   donor pays the gift
 *   platform fee = platformFeeBps of the gift (default 5%)
 *   PayPal's actual checkout fee is deducted from the gift
 *   creator credit = gift - platform fee - actual processing fee
 *
 * Fee cover (on):
 *   donor pays gift + platform fee + processing estimate
 *   creator credit = full gift (the whole gallon reaches the creator)
 *   platform receives its platform fee
 *   PayPal receives the actual processing fee
 *   if actual processing differs from the estimate, the platform absorbs up to
 *   FEE_COVER_ABSORB_CAP_CENTS; any excess is a true-up deducted from the
 *   creator's next payout (recorded per donation and on the creator).
 *
 * If actual processing is lower than the estimate, the difference is a donor
 * overage held for refund at reconciliation (donorOverageRefundCents).
 *
 * The experimental fee-model arm (Ticket 1.5) is not enabled here: the public
 * fee stays 5% unless Matthew explicitly approves a different mode and a
 * legal/ToS review has happened. Platform fee rate stays configurable so the
 * arm can be switched without a code change.
 */

export const GALLON_PRICE_CENTS = 425; // $4.25 = one gallon
export const DEFAULT_PLATFORM_FEE_BPS = 500; // 5%
export const DEFAULT_MAX_GIFT_CENTS = 100_000; // $1,000 cap (Matthew: confirm)
export const PAYPAL_PERCENT_BPS = 349; // 3.49%
export const PAYPAL_FIXED_CENTS = 49; // $0.49
export const PAYOUT_FEE_CENTS = 25; // $0.25 per payout, once
export const FEE_COVER_ABSORB_CAP_CENTS = 50; // platform absorbs this overage/donation
export const FEE_COVER_VERSION = "v1";
export const FEE_QUOTE_VERSION = "v1";
/** 3% Givebutter-style arm (Ticket 1 §5). Off by default: needs Matthew + legal. */
export const EXPERIMENTAL_PLATFORM_FEE_BPS = 300;
export const FEE_MODE_DEFAULT = "platform5";

export type FeeMode = "platform5" | "platform3";
export type FeeCoverMode = "standard" | "cover";

export interface FeeQuote {
  giftCents: number;
  platformFeeCents: number;
  processingFeeEstimateCents: number;
  feeCoverCents: number;
  totalChargedCents: number;
  /** Expected creator credit before the actual processing fee is known. */
  creatorCreditCents: number;
  feeCoverMode: FeeCoverMode;
  feeCoverVersion: string;
  feeQuoteVersion: string;
  platformFeeBps: number;
}

export type QuoteResult =
  | { ok: true; quote: FeeQuote }
  | { ok: false; error: string };

export interface QuoteInput {
  gallons: number;
  feeCover: boolean;
  platformFeeBps?: number;
  maxGiftCents?: number;
}

/** Whole gallons that fit under the maximum gift amount. */
export function maxGallonsFor(maxGiftCents = DEFAULT_MAX_GIFT_CENTS): number {
  return Math.floor(maxGiftCents / GALLON_PRICE_CENTS);
}

export function quoteFee(input: QuoteInput): QuoteResult {
  const { gallons, feeCover } = input;
  const platformFeeBps = input.platformFeeBps ?? DEFAULT_PLATFORM_FEE_BPS;
  const maxGiftCents = input.maxGiftCents ?? DEFAULT_MAX_GIFT_CENTS;

  if (!Number.isInteger(gallons) || gallons < 1) {
    return { ok: false, error: "Choose at least 1 gallon ($4.25)." };
  }
  const maxGallons = maxGallonsFor(maxGiftCents);
  if (gallons > maxGallons) {
    return {
      ok: false,
      error: `Maximum is ${maxGallons} gallons ($${(
        maxGallons * GALLON_PRICE_CENTS /
        100
      ).toFixed(2)}).`,
    };
  }

  const giftCents = gallons * GALLON_PRICE_CENTS;
  const platformFeeCents = Math.round((giftCents * platformFeeBps) / 10_000);
  const subtotalCents = giftCents + platformFeeCents;
  const processingFeeEstimateCents = Math.round(
    (subtotalCents * PAYPAL_PERCENT_BPS) / 10_000 + PAYPAL_FIXED_CENTS,
  );

  if (feeCover) {
    const feeCoverCents = platformFeeCents + processingFeeEstimateCents;
    return {
      ok: true,
      quote: {
        giftCents,
        platformFeeCents,
        processingFeeEstimateCents,
        feeCoverCents,
        totalChargedCents: giftCents + feeCoverCents,
        creatorCreditCents: giftCents,
        feeCoverMode: "cover",
        feeCoverVersion: FEE_COVER_VERSION,
        feeQuoteVersion: FEE_QUOTE_VERSION,
        platformFeeBps,
      },
    };
  }

  const creatorCreditCents = giftCents - platformFeeCents - processingFeeEstimateCents;
  if (creatorCreditCents < 0) {
    return { ok: false, error: "Fees exceed the gift amount; choose a larger amount." };
  }
  return {
    ok: true,
    quote: {
      giftCents,
      platformFeeCents,
      processingFeeEstimateCents,
      feeCoverCents: 0,
      totalChargedCents: giftCents,
      creatorCreditCents,
      feeCoverMode: "standard",
      feeCoverVersion: FEE_COVER_VERSION,
      feeQuoteVersion: FEE_QUOTE_VERSION,
      platformFeeBps,
    },
  };
}

export interface CaptureInput {
  giftCents: number;
  platformFeeCents: number;
  processingFeeEstimateCents: number;
  processingFeeActualCents: number;
  feeCover: boolean;
  /** What the donor was actually charged (quote totalChargedCents). */
  totalChargedCents: number;
}

export interface CaptureResult {
  status: "credited" | "needs_review";
  reason?: string;
  creatorCreditCents: number;
  platformReceivesCents: number;
  paypalReceivesCents: number;
  /** What the donor paid above the gift (0 in standard mode). */
  feeCoverCents: number;
  /** Money held back to refund the donor if actual processing was cheaper. */
  donorOverageRefundCents: number;
  /** Platform's share of any overage above the estimate, up to the cap. */
  platformAbsorbedCents: number;
  /** True-up deducted from the creator's next payout. */
  trueUpCents: number;
  trueUpReason?: string;
}

/**
 * Reconcile a captured PayPal payment against the quoted fee split.
 * Deterministic in cents; never estimates at capture (the actual fee is used).
 */
export function finalizeCapture(input: CaptureInput): CaptureResult {
  const {
    giftCents,
    platformFeeCents,
    processingFeeEstimateCents,
    processingFeeActualCents,
    feeCover,
    totalChargedCents,
  } = input;

  if (!Number.isInteger(giftCents) || giftCents <= 0) {
    return { status: "needs_review", reason: "Gift is not a positive integer number of cents", creatorCreditCents: 0, platformReceivesCents: 0, paypalReceivesCents: 0, feeCoverCents: 0, donorOverageRefundCents: 0, platformAbsorbedCents: 0, trueUpCents: 0 };
  }
  if (!Number.isInteger(processingFeeActualCents) || processingFeeActualCents < 0) {
    return { status: "needs_review", reason: "PayPal actual fee is missing or invalid", creatorCreditCents: 0, platformReceivesCents: 0, paypalReceivesCents: 0, feeCoverCents: 0, donorOverageRefundCents: 0, platformAbsorbedCents: 0, trueUpCents: 0 };
  }

  if (!feeCover) {
    const creatorCreditCents = giftCents - platformFeeCents - processingFeeActualCents;
    if (creatorCreditCents < 0) {
      return { status: "needs_review", reason: "Fees exceed the gift amount", creatorCreditCents: 0, platformReceivesCents: platformFeeCents, paypalReceivesCents: processingFeeActualCents, feeCoverCents: 0, donorOverageRefundCents: 0, platformAbsorbedCents: 0, trueUpCents: 0 };
    }
    return {
      status: "credited",
      creatorCreditCents,
      platformReceivesCents: platformFeeCents,
      paypalReceivesCents: processingFeeActualCents,
      feeCoverCents: 0,
      donorOverageRefundCents: 0,
      platformAbsorbedCents: 0,
      trueUpCents: 0,
    };
  }

  const overageCents = processingFeeActualCents - processingFeeEstimateCents;
  const platformAbsorbedCents = Math.max(0, Math.min(overageCents, FEE_COVER_ABSORB_CAP_CENTS));
  const trueUpCents = Math.max(0, overageCents - FEE_COVER_ABSORB_CAP_CENTS);
  const donorOverageRefundCents = Math.max(0, -overageCents);
  const feeCoverCents = totalChargedCents - giftCents;

  // A fee-cover charge must cover the platform fee AND the processing fee the
  // donor agreed to cover. Checking only the platform fee lets a gift + platform
  // charge through, which credits the full gift while leaving processing to the
  // platform/creator. The charge must also equal the quoted total exactly: the
  // amount is fixed at quote time, so any other value means the ledger and the
  // captured payment disagree and must be reviewed.
  const expectedCoverCents = platformFeeCents + processingFeeEstimateCents;
  if (feeCoverCents < expectedCoverCents) {
    return { status: "needs_review", reason: "Charged amount does not cover the platform and processing fees", creatorCreditCents: 0, platformReceivesCents: 0, paypalReceivesCents: 0, feeCoverCents: 0, donorOverageRefundCents: 0, platformAbsorbedCents: 0, trueUpCents: 0 };
  }
  if (feeCoverCents !== expectedCoverCents) {
    return { status: "needs_review", reason: "Charged amount does not match the fee quote", creatorCreditCents: 0, platformReceivesCents: 0, paypalReceivesCents: 0, feeCoverCents: 0, donorOverageRefundCents: 0, platformAbsorbedCents: 0, trueUpCents: 0 };
  }

  return {
    status: "credited",
    creatorCreditCents: giftCents,
    platformReceivesCents: platformFeeCents,
    paypalReceivesCents: processingFeeActualCents,
    feeCoverCents,
    donorOverageRefundCents,
    platformAbsorbedCents,
    trueUpCents,
    ...(trueUpCents > 0
      ? { trueUpReason: `Processing fee exceeded estimate by ${overageCents}c; platform absorbed ${platformAbsorbedCents}c, true-up ${trueUpCents}c` }
      : {}),
  };
}

/**
 * Reconcile a stored donation against the actual PayPal fee.
 *
 * Takes the fields persisted on the donation at quote time plus the actual
 * PayPal fee (parsed by the caller), so the checkout UI, the capture path and
 * the tests all share one decision. Returns needs_review (and credits nothing)
 * when the captured amount does not match the quoted fee cover.
 */
export interface DonationFeeFields {
  gallons: number;
  /** Total charged / captured amount (includes fee cover when applicable). */
  amountCents: number;
  platformFeeCents: number;
  feeCoverMode?: string | null;
  giftCents?: number | null;
  platformFeeBps?: number | null;
}

export function creditFromDonation(
  donation: DonationFeeFields,
  processingFeeActualCents: number,
): CaptureResult {
  const feeCover = donation.feeCoverMode === "cover";
  const giftCents = donation.giftCents ?? donation.amountCents;
  const quote = quoteFee({
    gallons: donation.gallons,
    feeCover,
    platformFeeBps: donation.platformFeeBps ?? DEFAULT_PLATFORM_FEE_BPS,
  });
  if (!quote.ok) {
    return {
      status: "needs_review",
      reason: quote.error,
      creatorCreditCents: 0,
      platformReceivesCents: 0,
      paypalReceivesCents: 0,
      feeCoverCents: 0,
      donorOverageRefundCents: 0,
      platformAbsorbedCents: 0,
      trueUpCents: 0,
    };
  }
  return finalizeCapture({
    giftCents,
    platformFeeCents: donation.platformFeeCents,
    processingFeeEstimateCents: quote.quote.processingFeeEstimateCents,
    processingFeeActualCents,
    feeCover,
    totalChargedCents: donation.amountCents,
  });
}

/** Amount sent to PayPal after the per-payout fee. Never negative. */
export function payoutSendCents(availableCents: number): number {
  if (availableCents < PAYOUT_FEE_CENTS + 1) return 0;
  const send = availableCents - PAYOUT_FEE_CENTS;
  return send > 0 ? send : 0;
}