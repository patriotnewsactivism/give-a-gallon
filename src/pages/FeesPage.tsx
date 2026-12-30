import { Link } from "react-router-dom";
import { FEE_COPY, FEE_DISCLOSURE } from "@/content/fees";
import { FEE_SPLIT_COPY, GALLON_PRICE, PAYOUT_COPY } from "@/lib/constants";

export function FeesPage() {
  return (
    <div className="min-h-screen">
      <div className="container max-w-3xl py-14 sm:py-16">
        <h1
          className="text-4xl font-bold tracking-tight sm:text-5xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Fees and <span className="text-fuel">payouts</span>
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Give-A-Gallon keeps 5%; payment processing fees are deducted
          separately. A gallon is ${GALLON_PRICE.toFixed(2)}.
        </p>

        <section className="mt-10 space-y-4 text-base leading-relaxed">
          <h2 className="text-2xl font-semibold">What comes out of a gift</h2>
          {FEE_COPY.breakdown.map(line => (
            <p key={line}>{line}</p>
          ))}
          <p>{FEE_SPLIT_COPY}</p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Worked examples</h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            These examples use the published checkout rate of{" "}
            {FEE_DISCLOSURE.checkoutFee}. Actual checkout fees can vary. The{" "}
            {FEE_DISCLOSURE.payoutFee} payout fee is charged once per payout,
            not once per donation.
          </p>
          <ul className="mt-4 space-y-2 text-base">
            {FEE_COPY.examples.map(example => (
              <li key={example}>{example}</li>
            ))}
          </ul>
        </section>

        <section className="mt-10 space-y-4 text-base leading-relaxed">
          <h2 className="text-2xl font-semibold">Payouts</h2>
          <p>{PAYOUT_COPY}</p>
          <p>
            Checkout shows an estimated creator credit before you pay. The
            actual processing fee is applied when the payment is captured.
          </p>
        </section>

        <p className="mt-10 text-base">
          Questions?{" "}
          <Link to="/support" className="font-medium text-fuel underline">
            Contact support
          </Link>{" "}
          or read the{" "}
          <Link to="/refund" className="font-medium text-fuel underline">
            refund policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
