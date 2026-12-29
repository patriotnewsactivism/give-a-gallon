import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

// Temporary copy: edit this object to change all wording in this section.
// The WHOIS record only identifies the registrant; it does not prove a motive.
const GOFUNDME_CALLOUT_COPY = {
  headline:
    "GoFundMe bought gofuckme.com so nobody else could say it. We built the alternative instead.",
  // Alternate headline (option 2), for Matthew to choose from.
  // To use it, replace the headline value above with the following text:
  // "GoFundMe, Inc. owns gofuckme.com. We built the alternative instead."
  ourRemovalPolicy:
    "We don't remove campaigns for their viewpoint. Ever. Removals happen only for fraud, illegal activity, or payment-processor rule violations, and we tell you why.",
  // Our removal policy: these words must match exactly to become the link.
  ourRemovalPolicyLinkText: "payment-processor rule violations",
  ourRemovalPolicyTo: "/terms",
  subhead: "Find and support creators on Give-A-Gallon.",
  ctaLabel: "Browse Campaigns",
  ctaTo: "/explore",
  footnote:
    "Per public domain registration records as of Dec 29, 2026. Give-A-Gallon is not affiliated with GoFundMe, Inc.",
  // These words in the footnote must match exactly to become the source link.
  footnoteLinkText: "public domain registration records",
  footnoteHref: "https://www.whois.com/whois/gofuckme.com",
};

export function GoFundMeCallout() {
  const copy = GOFUNDME_CALLOUT_COPY;
  const linkStart = copy.footnote.indexOf(copy.footnoteLinkText);
  const linkEnd = linkStart + copy.footnoteLinkText.length;
  const rulesStart = copy.ourRemovalPolicy.indexOf(
    copy.ourRemovalPolicyLinkText,
  );
  const rulesEnd = rulesStart + copy.ourRemovalPolicyLinkText.length;

  return (
    <section
      aria-labelledby="gofundme-callout-heading"
      className="relative border-y border-border/30 py-12 sm:py-16"
    >
      <div className="container px-4 sm:px-6">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-fuel/30 bg-card px-5 py-10 text-center sm:px-12 sm:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-fuel/[0.12] via-fuel/[0.04] to-transparent"
          />
          <div className="relative">
            <h2
              id="gofundme-callout-heading"
              className="text-3xl font-extrabold leading-tight tracking-tight text-foreground [overflow-wrap:anywhere] sm:text-4xl lg:text-5xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {copy.headline}
            </h2>
            {/* Our removal policy */}
            <section
              aria-label="Our removal policy"
              className="mx-auto mt-7 max-w-3xl rounded-2xl border border-border/60 bg-background/60 px-4 py-5 sm:px-8 sm:py-6 [overflow-wrap:anywhere]"
            >
              <p className="text-base leading-relaxed text-foreground sm:text-lg">
                {rulesStart >= 0 ? (
                  <>
                    {copy.ourRemovalPolicy.slice(0, rulesStart)}
                    <Link
                      to={copy.ourRemovalPolicyTo}
                      className="rounded-sm font-medium text-fuel underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      {copy.ourRemovalPolicyLinkText}
                    </Link>
                    {copy.ourRemovalPolicy.slice(rulesEnd)}
                  </>
                ) : (
                  copy.ourRemovalPolicy
                )}
              </p>
            </section>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-foreground/90 sm:text-lg">
              {copy.subhead}
            </p>
            <div className="mt-8 flex justify-center">
              <Button
                size="lg"
                asChild
                className="h-auto min-h-12 w-full whitespace-normal bg-fuel px-8 py-3 text-base font-semibold text-fuel-foreground shadow-lg shadow-fuel/20 hover:bg-fuel/90 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:w-auto"
              >
                <Link to={copy.ctaTo}>
                  {copy.ctaLabel}
                  <ArrowRight aria-hidden="true" className="ml-1 size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
        <p className="mx-auto mt-4 max-w-5xl text-center text-sm leading-relaxed text-foreground/90 [overflow-wrap:anywhere]">
          {linkStart >= 0 ? (
            <>
              {copy.footnote.slice(0, linkStart)}
              <a
                href={copy.footnoteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm font-medium text-fuel underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {copy.footnoteLinkText}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              {copy.footnote.slice(linkEnd)}
            </>
          ) : (
            copy.footnote
          )}
        </p>
      </div>
    </section>
  );
}
