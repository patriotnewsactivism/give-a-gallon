import { availableCreditCents, donationCredit } from "./payoutMath";

export type MigrationDonation = {
  id: string;
  creatorId: string;
  status: string;
  amountCents: number;
  paypalFeeCents?: number;
  creatorCreditCents?: number;
  feeReviewRequired?: boolean;
};

export type MigrationCreator = {
  id: string;
  slug: string;
  totalAmountCents: number;
  payoutsCents: number;
  creatorCreditCents?: number;
};

export type DonationPlan =
  | {
      donationId: string;
      creatorId: string;
      action: "skip";
      creatorCreditCents: number;
    }
  | {
      donationId: string;
      creatorId: string;
      action: "credit";
      platformFeeCents: number;
      paypalFeeCents: number;
      creatorCreditCents: number;
    }
  | {
      donationId: string;
      creatorId: string;
      action: "review";
      reason: string;
    };

export type CreatorReport = {
  creatorId: string;
  slug: string;
  beforeAvailableCents: number;
  afterCreditCents: number;
  afterAvailableCents: number;
  payoutsCents: number;
  reviewDonationIds: string[];
};

/** Old payout balance: 95% of lifetime gross, rounded, minus payouts already sent. */
export function oldAvailableCents(
  totalAmountCents: number,
  payoutsCents: number,
): number {
  return Math.max(0, Math.round(totalAmountCents * 0.95) - payoutsCents);
}

export function planDonation(
  donation: MigrationDonation,
  paypalFeeValue: string | undefined | null,
): DonationPlan {
  if (donation.status !== "completed") {
    return {
      donationId: donation.id,
      creatorId: donation.creatorId,
      action: "review",
      reason: "Donation is not completed",
    };
  }
  if (
    typeof donation.paypalFeeCents === "number" &&
    typeof donation.creatorCreditCents === "number" &&
    !donation.feeReviewRequired
  ) {
    return {
      donationId: donation.id,
      creatorId: donation.creatorId,
      action: "skip",
      creatorCreditCents: donation.creatorCreditCents,
    };
  }
  const credit = donationCredit(donation.amountCents, paypalFeeValue);
  if (credit.status === "needs_review") {
    return {
      donationId: donation.id,
      creatorId: donation.creatorId,
      action: "review",
      reason: credit.reason,
    };
  }
  return {
    donationId: donation.id,
    creatorId: donation.creatorId,
    action: "credit",
    platformFeeCents: credit.platformFeeCents,
    paypalFeeCents: credit.paypalFeeCents,
    creatorCreditCents: credit.creatorCreditCents,
  };
}

export function reportCreators(
  creators: MigrationCreator[],
  plans: DonationPlan[],
): CreatorReport[] {
  return creators.map(creator => {
    const mine = plans.filter(plan => plan.creatorId === creator.id);
    const afterCreditCents = mine.reduce((sum, plan) => {
      if (plan.action === "review") return sum;
      return sum + plan.creatorCreditCents;
    }, 0);
    return {
      creatorId: creator.id,
      slug: creator.slug,
      beforeAvailableCents: oldAvailableCents(
        creator.totalAmountCents,
        creator.payoutsCents,
      ),
      afterCreditCents,
      afterAvailableCents: availableCreditCents(
        afterCreditCents,
        creator.payoutsCents,
      ),
      payoutsCents: creator.payoutsCents,
      reviewDonationIds: mine
        .filter(plan => plan.action === "review")
        .map(plan => plan.donationId),
    };
  });
}
