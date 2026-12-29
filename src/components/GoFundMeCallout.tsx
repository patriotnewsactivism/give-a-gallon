import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function GoFundMeCallout() {
  return (
    <section aria-labelledby="gofundme-callout-heading" className="relative border-y border-border/30 py-12 sm:py-16">
      <div className="container px-4 sm:px-6">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-fuel/30 bg-card px-5 py-10 text-center sm:px-12 sm:py-14">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-fuel/[0.12] via-fuel/[0.04] to-transparent" />
          <div className="relative">
            <h2 id="gofundme-callout-heading" className="text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl" style={{ fontFamily: "var(--font-display)" }}>
              GoFundMe, Inc. is listed as the registrant of gofuckme.com. Let that sink in. We built the alternative instead.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-foreground/90 sm:text-lg">
              Find and support creators on Give-A-Gallon.
            </p>
            <div className="mt-8 flex justify-center">
              <Button size="lg" asChild className="h-auto min-h-12 w-full whitespace-normal bg-fuel px-8 py-3 text-base font-semibold text-fuel-foreground shadow-lg shadow-fuel/20 hover:bg-fuel/90 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:w-auto">
                <Link to="/explore">Browse Campaigns <ArrowRight aria-hidden="true" className="ml-1 size-4" /></Link>
              </Button>
            </div>
            <p className="mx-auto mt-5 text-sm text-muted-foreground">
              See our <Link to="/terms" className="font-medium text-fuel underline underline-offset-4">Terms of Service</Link>.
              {" "}Give-A-Gallon is not affiliated with GoFundMe, Inc.
            </p>
            <p className="mx-auto mt-3 text-xs text-muted-foreground">Registrant organization per the <a href="https://rdap.lexsynergy.com/domain/GOFUCKME.COM" target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">public RDAP record</a>, checked December 29, 2026.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
