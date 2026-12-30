import { useQuery } from "convex/react";
import {
  ArrowRight,
  CheckCircle2,
  Fuel,
  HeartHandshake,
  Search,
  Shield,
} from "lucide-react";
import { Link } from "react-router-dom";
import { CampaignCard } from "@/components/CampaignCard";
import { CountUp } from "@/components/CountUp";
import { DonationTicker } from "@/components/DonationTicker";
import { FuelGaugeMark } from "@/components/FuelGaugeMark";
import { GoFundMeCallout } from "@/components/GoFundMeCallout";
import { NetworkBanner } from "@/components/NetworkBanner";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/lib/categoryIcons";
import {
  CATEGORIES,
  FEE_SUMMARY,
  GALLON_PRICE,
  VERIFICATION_TIERS,
} from "@/lib/constants";
import {
  shouldShowHomepageCounters,
  shouldShowHomepageLiveFeed,
} from "@/lib/homepageActivity";
import { api } from "../../convex/_generated/api";

function HeroSection() {
  const stats = useQuery(api.donations.platformStats);
  const recentDonations = useQuery(api.donations.getRecent, { limit: 6 });
  const featured = useQuery(api.creators.listFeatured);
  const active = useQuery(api.creators.listActive, { limit: 1 });
  const spotlight = featured?.[0] ?? active?.[0] ?? null;
  const showCounters = shouldShowHomepageCounters(stats);
  const showFeed = shouldShowHomepageLiveFeed(recentDonations);

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-700/[0.16] via-transparent to-transparent" />
        <div className="absolute -top-24 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-fuel/[0.08] blur-3xl" />
      </div>

      <div className="container grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:py-16">
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-fuel">
            Fundraising, by the gallon
          </p>
          <h1
            className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Fuel the people
            <span className="mt-1 block text-fuel">who show up.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-foreground/90 sm:text-xl">
            ${GALLON_PRICE.toFixed(2)} = 1 gallon for activists, journalists,
            and veterans who need to get somewhere important.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              className="h-12 bg-fuel px-7 text-base font-semibold text-fuel-foreground hover:bg-fuel/90"
              asChild
            >
              <Link to="/explore">
                Browse Campaigns
                <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 border-border px-7 text-base"
              asChild
            >
              <Link to="/signup">Start a Campaign</Link>
            </Button>
          </div>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground/85">
            Payments are processed securely. Read the{" "}
            <Link
              to="/refund"
              className="font-medium text-fuel underline underline-offset-4"
            >
              refund policy
            </Link>{" "}
            or{" "}
            <Link
              to="/support"
              className="font-medium text-fuel underline underline-offset-4"
            >
              contact us
            </Link>
            . {FEE_SUMMARY}{" "}
            <Link
              to="/fees"
              className="font-medium text-fuel underline underline-offset-4"
            >
              See fees
            </Link>
            .
          </p>

          <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
            New campaigns start unverified. Creators can request a review.
            Payouts unlock after a campaign receives a verification badge.
          </p>

          {showCounters && stats && (
            <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-border/50 pt-6">
              <HeroStat value={stats.totalGallons} label="Gallons fueled" />
              <HeroStat value={stats.totalCreators} label="Active campaigns" />
              <HeroStat
                value={stats.totalDonors ?? stats.totalDonations}
                label="Supporters"
              />
            </div>
          )}

          {showFeed && recentDonations && (
            <div className="mt-6">
              <DonationTicker donations={recentDonations} />
            </div>
          )}
        </div>

        <div className="hidden lg:block">
          {spotlight ? (
            <CampaignCard campaign={spotlight} />
          ) : (
            <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-fuel/30 bg-card/70 px-6 py-10 text-center">
              <FuelGaugeMark className="mb-4 size-14 text-fuel" />
              <p
                className="text-2xl font-bold"
                style={{ fontFamily: "var(--font-display)" }}
              >
                ${GALLON_PRICE.toFixed(2)} = 1 gallon
              </p>
              <p className="mt-3 max-w-sm text-base leading-relaxed text-muted-foreground">
                Campaign photos will appear here. No stock photo is used in
                place of a real campaign.
              </p>
            </div>
          )}
        </div>
      </div>

      <p className="border-y border-border/40 bg-fuel/[0.04] px-4 py-3 text-center text-base text-foreground/90">
        A gallon is ${GALLON_PRICE.toFixed(2)} — gas money for people who have
        to be there.
      </p>
    </section>
  );
}

function HeroStat({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div
        className="text-3xl font-bold text-fuel"
        style={{ fontFamily: "var(--font-display)" }}
      >
        <CountUp value={value} />
      </div>
      <div className="mt-1 text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

function FeaturedCampaignsSection() {
  const featured = useQuery(api.creators.listFeatured);
  const active = useQuery(api.creators.listActive, { limit: 6 });
  const campaigns = featured && featured.length > 0 ? featured : (active ?? []);
  const loaded = featured !== undefined && active !== undefined;

  return (
    <section className="section-warm py-10 sm:py-12">
      <div className="container">
        <Reveal className="mb-8 max-w-2xl">
          <h2
            className="text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Campaigns
          </h2>
          <p className="mt-3 text-lg leading-relaxed">
            Give a gallon to a real campaign. Each card shows the goal,
            progress, and verification status.
          </p>
        </Reveal>

        {!loaded ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map(i => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-2xl bg-black/5"
              />
            ))}
          </div>
        ) : campaigns.length > 0 ? (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {campaigns.map(campaign => (
                <CampaignCard key={campaign._id} campaign={campaign} />
              ))}
            </div>
            <div className="mt-8">
              <Button
                variant="outline"
                className="border-black/20 bg-white text-[color:var(--warm-fg)] hover:bg-white/80"
                asChild
              >
                <Link to="/explore">Browse all campaigns</Link>
              </Button>
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-black/15 bg-white/70 p-8 text-center">
            <p className="text-lg">No campaigns are live yet.</p>
            <Button className="mt-4 bg-fuel text-fuel-foreground" asChild>
              <Link to="/signup">Start a Campaign</Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

function HowItWorksSection() {
  const steps = [
    {
      icon: Search,
      title: "Find a campaign",
      description:
        "Browse activists, journalists, and veterans who need gas money to get where the work is.",
    },
    {
      icon: Fuel,
      title: "Give gallons",
      description: `Each gallon is $${GALLON_PRICE.toFixed(2)}. Before checkout you can see the estimated amount the creator receives.`,
    },
    {
      icon: HeartHandshake,
      title: "They get there",
      description:
        "The creator uses the fuel to drive to the hearing, the story, or the community that needs them.",
    },
  ];

  return (
    <section className="py-10 sm:py-12">
      <div className="container">
        <Reveal className="mb-8 max-w-2xl">
          <h2
            className="text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            How giving works
          </h2>
          <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
            Three steps for donors. A gallon is a ${GALLON_PRICE.toFixed(2)}{" "}
            gift, not a measured tank of fuel.
          </p>
        </Reveal>
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((step, i) => (
            <Reveal key={step.title} delayMs={i * 80}>
              <div className="h-full rounded-2xl border border-border/60 bg-card p-6">
                <div className="mb-4 inline-flex rounded-xl bg-fuel/10 p-2.5">
                  <step.icon className="size-5 text-fuel" />
                </div>
                <h3 className="text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function TrustSection() {
  const tiers = [
    {
      key: "unverified",
      desc: "The default for a new campaign. Give-A-Gallon has not completed a review.",
    },
    {
      key: "community",
      desc: "A community badge granted after review. It is not automatic.",
    },
    {
      key: "journalist",
      desc: "Granted after a review of independent reporting or documentary work.",
    },
    {
      key: "organization",
      desc: "Granted after a review of an organization campaign.",
    },
    {
      key: "platform",
      desc: "The highest badge, granted after a manual review by the Give-A-Gallon team.",
    },
  ] as const;

  return (
    <section className="section-warm py-10 sm:py-12">
      <div className="container">
        <Reveal className="mb-8 max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-fuel">
            <Shield className="size-4" />
            Trust
          </div>
          <h2
            className="text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Know who you are fueling
          </h2>
          <p className="mt-3 text-lg leading-relaxed">
            Campaigns go live when the creator publishes them. Verification is
            optional, and payouts stay locked until a campaign has a verified
            badge. A badge is not a guarantee of how funds will be used.
          </p>
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tiers.map(item => {
            const tier = VERIFICATION_TIERS[item.key];
            return (
              <div
                key={item.key}
                className="rounded-2xl border border-black/10 bg-white/80 p-5"
              >
                <div className="mb-2 flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="size-4 text-fuel" />
                  {tier.label}
                </div>
                <p className="text-base leading-relaxed text-[color:var(--warm-muted)]">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
        <p className="mt-6 text-base">
          Questions about a gift? Read the{" "}
          <Link to="/refund" className="font-medium text-fuel underline">
            refund policy
          </Link>{" "}
          or visit{" "}
          <Link to="/support" className="font-medium text-fuel underline">
            support
          </Link>
          .
        </p>
      </div>
    </section>
  );
}

function CategoryBrowseSection() {
  return (
    <section className="py-10 sm:py-12">
      <div className="container">
        <Reveal className="mb-8 max-w-2xl">
          <h2
            className="text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Browse by cause
          </h2>
          <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
            Open a category to see only matching campaigns.
          </p>
        </Reveal>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map(cat => (
            <Link
              key={cat.id}
              to={`/explore?category=${cat.id}`}
              className="flex flex-col items-center gap-2 rounded-xl border border-border/60 bg-card p-4 text-center hover:border-fuel/40"
            >
              <CategoryIcon categoryId={cat.id} className="size-6 text-fuel" />
              <span className="text-sm font-semibold leading-tight">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function FounderStorySection() {
  return (
    <section className="section-warm py-10 sm:py-12">
      <div className="container max-w-3xl">
        <Reveal>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-fuel">
            Why we built this
          </p>
          <blockquote className="text-xl font-medium leading-relaxed sm:text-2xl">
            “I built Give-A-Gallon because I needed it. Being on the road
            constantly — covering stories, getting to hearings, showing up where
            it matters — costs money that most people don't have.”
          </blockquote>
          <p className="mt-5 text-base font-semibold">Matthew Reardon</p>
          <p className="text-sm text-[color:var(--warm-muted)]">
            Founder of We The People News
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export function LandingPage() {
  return (
    <div className="flex flex-col">
      <HeroSection />
      <FeaturedCampaignsSection />
      <HowItWorksSection />
      <TrustSection />
      <GoFundMeCallout />
      <CategoryBrowseSection />
      <FounderStorySection />
      <NetworkBanner />
    </div>
  );
}
