import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const GOFUNDME_CALLOUT_COPY = {
  headline:
    "GoFundMe, Inc. is the registrant of gofuckme.com. We built the alternative instead.",
  contrast:
    "GoFundMe's Terms let it remove a fundraiser it decides, in its sole discretion, is unacceptable or objectionable.",
  removalPolicy:
    "Give-A-Gallon may remove a campaign that violates our Terms, is fraudulent or misleading, promotes illegal activity, or is the subject of a valid legal complaint. We make reasonable efforts to notify the creator.",
  removalLinkText: "removal terms",
  removalTo: "/terms#removal",
  subhead: "Find and support creators on Give-A-Gallon.",
  ctaLabel: "Browse Campaigns",
  ctaTo: "/explore",
  footnote:
    "Registrant organization from the public RDAP record, checked Dec 29, 2026. Give-A-Gallon is not affiliated with GoFundMe, Inc.",
  rdapLinkText: "public RDAP record",
  rdapHref: "https://rdap.lexsynergy.com/domain/GOFUCKME.COM",
  gofundmeTermsLinkText: "GoFundMe's Terms of Service",
  gofundmeTermsHref: "https://www.gofundme.com/c/terms",
};

export function GoFundMeCallout() {
  const copy = GOFUNDME_CALLOUT_COPY;
  const termsStart = copy.contrast.indexOf(copy.gofundmeTermsLinkText);
  const termsEnd = termsStart + copy.gofundmeTermsLinkText.length;
  const rdapStart = copy.footnote.indexOf(copy.rdapLinkText);
  const rdapEnd = rdapStart + copy.rdapLinkText.length;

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
            <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-foreground/90 sm:text-lg">
              {termsStart >= 0 ? (
                <>
                  {copy.contrast.slice(0, termsStart)}
                  <a
                    href={copy.gofundmeTermsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-sm font-medium text-fuel underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    {copy.gofundmeTermsLinkText}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  {copy.contrast.slice(termsEnd)}
                </>
              ) : (
                copy.contrast
              )}
            </p>
            <section
              aria-label="Our removal policy"
              className="mx-auto mt-7 max-w-3xl rounded-2xl border border-border/60 bg-background/60 px-4 py-5 sm:px-8 sm:py-6 [overflow-wrap:anywhere]"
            >
              <p className="text-base leading-relaxed text-foreground sm:text-lg">
                {copy.removalPolicy}{" "}
                <Link
                  to={copy.removalTo}
                  className="rounded-sm font-medium text-fuel underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {copy.removalLinkText}
                </Link>
                .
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
          {rdapStart >= 0 ? (
            <>
              {copy.footnote.slice(0, rdapStart)}
              <a
                href={copy.rdapHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm font-medium text-fuel underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {copy.rdapLinkText}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              {copy.footnote.slice(rdapEnd)}
            </>
          ) : (
            copy.footnote
          )}
        </p>
      </div>
    </section>
  );
}
