// Public fee disclosures. Update all displayed fee figures here.
export const FEE_DISCLOSURE = {
  platformFee: "5%",
  checkoutFee: "3.49% + $0.49",
  payoutFee: "$0.25",
  instantPersonal: "1.75%",
  instantPersonalMin: "$0.25",
  instantPersonalMax: "$25",
  instantBusiness: "1.5%",
  instantBusinessMin: "$0.50",
  examples: [
    { contribution: "$4.25", creatorReceives: "$3.15" },
    { contribution: "$42.50", creatorReceives: "$38.15" },
  ],
} as const;

const f = FEE_DISCLOSURE;

export const FEE_COPY = {
  short: `Give-A-Gallon keeps ${f.platformFee}. PayPal's processing and payout fees also apply.`,
  breakdown: [
    `Give-A-Gallon keeps ${f.platformFee}.`,
    `PayPal's checkout fee (published rate ${f.checkoutFee}) and PayPal's ${f.payoutFee} payout fee come out of the creator's share.`,
    `Standard transfers to the creator's PayPal are free. Instant transfers are charged by PayPal: ${f.instantPersonal} for personal accounts (${f.instantPersonalMin} min, ${f.instantPersonalMax} max) or ${f.instantBusiness} for business accounts (${f.instantBusinessMin} min). Give-A-Gallon adds no fee on transfers.`,
  ],
  examples: f.examples.map(
    e =>
      `A ${e.contribution} contribution leaves the creator about ${e.creatorReceives} (depends on PayPal's actual fee).`,
  ),
};
