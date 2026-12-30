import { Link } from "react-router-dom";

export function RefundPolicyPage() {
  return (
    <div className="min-h-screen">
      <div className="container max-w-3xl py-14 sm:py-16">
        <h1
          className="text-4xl font-bold tracking-tight sm:text-5xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Refund <span className="text-fuel">policy</span>
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          This page restates the refund language already published in the Terms
          of Service and Support FAQ.
        </p>

        <section className="mt-10 space-y-4 text-base leading-relaxed">
          <p>
            Donations are generally non-refundable. Because funds may be paid
            out to campaign creators, refunds cannot be guaranteed once a
            donation is processed.
          </p>
          <p>
            A completed donation is available for payout as soon as payment
            capture completes. There is no multi-day clearing hold. Payouts
            unlock once a campaign is verified.
          </p>
          <p>
            If you believe a donation was made fraudulently using your payment
            method, or a charge was unauthorized, contact us right away and we
            will investigate.
          </p>
          <p>
            Signed-in donors can also request a refund review from their
            donation history. A request is reviewed by a person and does not
            guarantee a refund.
          </p>
        </section>

        <section className="mt-10 space-y-3 text-base leading-relaxed">
          <h2 className="text-2xl font-semibold">How to ask for a review</h2>
          <p>
            Email{" "}
            <a
              href="mailto:support@giveagallon.org"
              className="font-medium text-fuel underline"
            >
              support@giveagallon.org
            </a>{" "}
            with the date, amount, campaign name, and payment reference if you
            have it. You can also use the{" "}
            <Link to="/support" className="font-medium text-fuel underline">
              contact form
            </Link>
            .
          </p>
          <p>
            The full terms are on the{" "}
            <Link to="/tos" className="font-medium text-fuel underline">
              Terms of Service
            </Link>{" "}
            page.
          </p>
        </section>
      </div>
    </div>
  );
}
