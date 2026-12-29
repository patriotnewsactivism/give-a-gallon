import { useAction, useQuery } from "convex/react";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  Heart,
  Loader2,
  Shield,
  Star,
  XCircle,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import { FEE_SPLIT_COPY, PAYOUT_COPY } from "@/lib/constants";
import { api } from "../../convex/_generated/api";

const TIERS = [
  {
    id: "fuel-supporter",
    name: "Fuel Supporter",
    icon: Flame,
    price: 5,
    gallons: 1,
    color: "text-muted-foreground",
    borderClass: "border-border/50",
    bgClass: "bg-card/40",
    buttonVariant: "outline" as const,
    buttonClass: "border-border/50 text-foreground hover:border-fuel/50",
    perks: ["Supporter badge on donor wall", "Monthly impact digest"],
  },
  {
    id: "community-builder",
    name: "Community Builder",
    icon: Heart,
    price: 15,
    gallons: 3,
    color: "text-blue-400",
    borderClass: "border-blue-500/30",
    bgClass: "bg-blue-500/[0.04]",
    buttonVariant: "outline" as const,
    buttonClass: "border-blue-500/40 text-blue-400 hover:bg-blue-500/10",
    perks: [
      "Community Builder badge",
      "Weekly impact updates",
      "Early access to new campaigns",
    ],
  },
  {
    id: "freedom-partner",
    name: "Freedom Partner",
    icon: Shield,
    price: 30,
    gallons: 7,
    color: "text-fuel",
    borderClass: "border-fuel/40",
    bgClass: "bg-fuel/[0.05]",
    buttonVariant: "default" as const,
    buttonClass: "bg-fuel text-fuel-foreground hover:bg-fuel/90",
    badge: "Most Popular",
    perks: [
      "Freedom Partner badge",
      "Payouts go to the creator's PayPal balance",
      "Direct creator updates in feed",
      "Vote on platform features",
      "Monthly transparency report",
    ],
  },
  {
    id: "impact-champion",
    name: "Impact Champion",
    icon: Crown,
    price: 75,
    gallons: 17,
    color: "text-amber-400",
    borderClass: "border-amber-500/30",
    bgClass: "bg-amber-500/[0.04]",
    buttonVariant: "outline" as const,
    buttonClass: "border-amber-500/40 text-amber-400 hover:bg-amber-500/10",
    badge: "Top Tier",
    perks: [
      "Impact Champion badge",
      "Payouts go to the creator's PayPal balance",
      "Named in campaign updates",
      "Direct line to platform team",
      "Annual impact report with your name",
      "Founding member recognition",
    ],
  },
] as const;

const PLANNED_PERKS: readonly string[] = [
  "Supporter badge on donor wall",
  "Monthly impact digest",
];

export function MembershipPage() {
  const [canceling, setCanceling] = useState(false);

  const mySubscription = useQuery(api.subscriptions.getMySubscription);
  const stats = useQuery(api.subscriptions.getSubscriptionStats);
  const cancelSub = useAction(api.subscriptions.cancelSubscription);

  const handleCancel = async () => {
    if (
      !confirm(
        "Cancel your membership? You'll keep access until the end of your billing period.",
      )
    )
      return;
    setCanceling(true);
    try {
      await cancelSub({});
      toast.success(
        "Membership canceled. You'll keep access until your billing period ends.",
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to cancel — contact support@giveagallon.org.";
      toast.error(message);
    } finally {
      setCanceling(false);
    }
  };

  const activeTierId = mySubscription?.tierId;

  return (
    <div className="min-h-screen">
      <div className="container py-12 sm:py-20 max-w-5xl">
        {/* Header */}
        <Reveal className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-fuel/10 text-fuel text-xs font-semibold mb-5">
            <Star className="size-3.5" /> RECURRING GIVING — COMING SOON
          </div>
          <h1
            className="text-4xl sm:text-5xl font-bold tracking-tight mb-4"
            style={{ fontFamily: "var(--font-display)" }}
          >
            FUEL THE <span className="text-fuel">MOVEMENT</span>
            <br />
            EVERY MONTH
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-lg">
            A one-time donation changes a day. A membership changes a life.
            Monthly memberships are launching soon — preview the upcoming tiers
            below.
          </p>

          {/* Live subscriber count */}
          {stats && stats.activeCount > 0 && (
            <div className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card/60 border border-border/40 text-sm">
              <div className="size-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-muted-foreground">
                <strong className="text-foreground">{stats.activeCount}</strong>{" "}
                active members ·{" "}
                <strong className="text-fuel">
                  {stats.totalGallonsPerMonth.toLocaleString()}
                </strong>{" "}
                gal/month in recorded memberships
              </span>
            </div>
          )}
        </Reveal>

        {/* Launch-readiness notice: checkout disabled until recurring webhooks & allocation are live */}
        <Reveal className="mb-10">
          <div
            role="status"
            className="rounded-2xl border border-amber-500/40 bg-amber-500/[0.07] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <Clock className="size-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-sm text-foreground mb-1">
                  Monthly membership checkout is temporarily unavailable
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We&apos;re finalizing automated recurring billing receipts and
                  creator allocation before opening paid memberships. In the
                  meantime, you can fuel any campaign directly with a one-time
                  donation. Questions? Email{" "}
                  <a
                    href="mailto:support@giveagallon.org"
                    className="text-fuel underline underline-offset-2"
                  >
                    support@giveagallon.org
                  </a>
                  .
                </p>
              </div>
            </div>
            <Link to="/explore" className="shrink-0">
              <Button className="bg-fuel text-fuel-foreground hover:bg-fuel/90 font-semibold whitespace-nowrap">
                Explore Campaigns <ArrowRight className="size-4 ml-1.5" />
              </Button>
            </Link>
          </div>
        </Reveal>

        {/* Active subscription banner (kept so existing subscribers can cancel) */}
        {mySubscription && mySubscription.status === "active" && (
          <Reveal>
            <div className="mb-8 rounded-2xl border border-fuel/30 bg-fuel/[0.06] p-5 flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <BadgeCheck className="size-6 text-fuel shrink-0" />
                <div>
                  <div className="font-bold text-sm">
                    You&apos;re a {mySubscription.tierName}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {mySubscription.gallonsPerMonth} gal/month ·{" "}
                    {mySubscription.currentPeriodEnd
                      ? `Renews ${new Date(mySubscription.currentPeriodEnd).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
                      : "Active"}
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="border-red-500/30 text-red-400 hover:bg-red-500/10 shrink-0"
                onClick={handleCancel}
                disabled={canceling}
              >
                {canceling ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <XCircle className="size-3.5" />
                )}
                {canceling ? "Canceling..." : "Cancel Membership"}
              </Button>
            </div>
          </Reveal>
        )}

        {/* Creator callout */}
        <Reveal className="mb-10">
          <div className="rounded-2xl border border-fuel/30 bg-gradient-to-r from-fuel/10 to-fuel/[0.03] p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="rounded-xl bg-fuel/15 p-3 shrink-0">
              <Zap className="size-6 text-fuel fill-fuel" />
            </div>
            <div className="flex-1">
              <div className="text-xs font-black tracking-widest text-fuel uppercase mb-1">
                For Creators &amp; Campaigners
              </div>
              <h3 className="font-bold text-lg leading-tight mb-1">
                Payouts go to your PayPal balance.
              </h3>
              <p className="text-sm text-muted-foreground">
                Give A Gallon sends payouts to your PayPal balance and does not
                charge an instant-transfer fee. If you later use PayPal Instant
                Transfer, PayPal charges 1.75% for personal accounts (minimum
                $0.25, maximum $25) or 1.50% for business accounts (minimum
                $0.50). Standard transfers are free.
              </p>
            </div>
            <Link to="/signup" className="shrink-0">
              <Button className="bg-fuel text-fuel-foreground hover:bg-fuel/90 font-bold whitespace-nowrap">
                <Zap className="size-4 mr-1.5 fill-current" />
                Start a Campaign
              </Button>
            </Link>
          </div>
        </Reveal>

        {/* Tiers (preview only — checkout disabled until recurring billing is complete) */}
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold">Membership preview</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            These tiers and perks are previews of upcoming memberships.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
          {TIERS.map((tier, i) => {
            const Icon = tier.icon;
            const isActive = activeTierId === tier.id;

            return (
              <Reveal key={tier.id} delayMs={i * 80}>
                <div
                  className={`relative flex flex-col rounded-2xl border p-5 h-full transition-all ${
                    isActive
                      ? "border-fuel/60 ring-1 ring-fuel/20"
                      : tier.borderClass
                  } ${tier.bgClass}`}
                >
                  {"badge" in tier && tier.badge && !isActive && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-fuel text-fuel-foreground text-xs font-bold whitespace-nowrap">
                      {tier.badge}
                    </div>
                  )}
                  {isActive && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-fuel text-fuel-foreground text-xs font-bold whitespace-nowrap flex items-center gap-1">
                      <BadgeCheck className="size-3" /> Current Plan
                    </div>
                  )}

                  <div
                    className={`rounded-xl p-2.5 inline-block mb-3 ${tier.bgClass} border ${tier.borderClass}`}
                  >
                    <Icon className={`size-5 ${tier.color}`} />
                  </div>

                  <h3
                    className={`font-bold text-base mb-1 ${tier.color}`}
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {tier.name.toUpperCase()}
                  </h3>

                  <div className="mb-4">
                    <span className="text-3xl font-bold">${tier.price}</span>
                    <span className="text-muted-foreground text-sm">/mo</span>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      ≈ {tier.gallons} gallon{tier.gallons !== 1 ? "s" : ""}
                      /month
                    </div>
                  </div>

                  <ul className="space-y-2 mb-5 flex-1">
                    {tier.perks.map(perk => (
                      <li key={perk} className="flex items-start gap-2 text-sm">
                        <CheckCircle2
                          className={`size-3.5 mt-0.5 shrink-0 ${tier.color}`}
                        />
                        <span className="text-muted-foreground">
                          {perk}
                          {PLANNED_PERKS.includes(perk) && (
                            <span className="ml-1.5 inline-flex rounded-full border border-border px-1.5 py-0.5 text-xs font-medium text-foreground">
                              Planned
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {isActive ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full font-semibold border-fuel/30 text-fuel cursor-default"
                      disabled
                    >
                      <BadgeCheck className="size-3.5 mr-1" /> Active
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full font-semibold border-border/50 text-muted-foreground cursor-not-allowed"
                      disabled
                      aria-disabled="true"
                    >
                      <Clock className="size-3.5 mr-1.5" /> Coming Soon
                    </Button>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Why monthly */}
        <Reveal>
          <div className="rounded-2xl border border-border/50 bg-card/40 p-6 sm:p-10">
            <h2
              className="text-2xl font-bold text-center mb-8"
              style={{ fontFamily: "var(--font-display)" }}
            >
              WHY <span className="text-fuel">MONTHLY?</span>
            </h2>
            <div className="grid sm:grid-cols-3 gap-6">
              {[
                {
                  icon: Zap,
                  title: "Predictable fuel",
                  desc: "Memberships are planned as monthly contributions. No automatic distribution to campaigns is available yet.",
                },
                {
                  icon: Shield,
                  title: "Builds trust",
                  desc: "Monthly supporters get priority updates and direct visibility into outcomes. You'll know exactly what your fuel made possible.",
                },
                {
                  icon: Heart,
                  title: "Compounds impact",
                  desc: "$15/month is $180/year — enough to fund a FOIA request, a week of travel, or dozens of miles for a family in crisis.",
                },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="text-center">
                    <div className="inline-flex items-center justify-center size-10 rounded-xl bg-fuel/10 mb-3">
                      <Icon className="size-5 text-fuel" />
                    </div>
                    <h3 className="font-semibold mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Membership fees */}
        <Reveal className="mt-10">
          <section
            aria-labelledby="fees-heading"
            className="rounded-2xl border border-border/50 bg-card/50 p-5 text-base leading-relaxed text-foreground sm:p-8"
          >
            <h2
              id="fees-heading"
              className="mb-4 text-2xl font-bold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Fees and payouts
            </h2>
            <p className="mb-4 font-semibold">{FEE_COPY.short}</p>
            <ul className="list-disc space-y-2 pl-5">
              {[...FEE_COPY.breakdown, ...FEE_COPY.examples].map(line => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        </Reveal>

        {/* FAQ */}
        <Reveal className="mt-10">
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-center mb-6">
              Common Questions
            </h2>
            {[
              {
                q: "When will monthly memberships open?",
                a: "We're finishing recurring PayPal webhook verification, receipts, and transparent creator allocation before accepting paid memberships. Until then, you can support any creator directly with a one-time donation on the Explore page.",
              },
              {
                q: "How do I cancel an existing membership?",
                a: "If your active membership appears on this page, use Cancel Membership here. Canceling stops the recurring PayPal subscription. There is no cancel option on the dashboard. If your membership does not appear here, contact support@giveagallon.org.",
              },
              {
                q: "Where do monthly membership payments go?",
                a: "Paid memberships are not currently available. There is no way to choose a campaign or split membership payments across campaigns, and membership payments are not automatically distributed to campaigns. To support a specific campaign, make a one-time contribution directly to that campaign.",
              },
              {
                q: "What's the 5% platform fee?",
                a: "The creator credit is the donation minus a 5% platform fee, rounded to the nearest cent, minus the actual PayPal checkout fee. A $0.25 PayPal Payouts fee is deducted once per payout.",
              },
              {
                q: "How do I get help with a donation or membership?",
                a: "Email support@giveagallon.org. Some messages get an automated first reply, and our team follows up on account-specific issues.",
              },
            ].map(item => (
              <div
                key={item.q}
                className="rounded-xl border border-border/40 bg-card/30 p-5"
              >
                <div className="font-semibold text-sm mb-1.5 flex items-start gap-2">
                  <AlertCircle className="size-4 text-fuel shrink-0 mt-0.5" />
                  {item.q}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed pl-6">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </div>
  );
}
