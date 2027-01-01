import { useQuery } from "convex/react";
import { useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  DollarSign,
  Droplets,
  Fuel,
  Globe,
  Heart,
  Shield,
  TrendingUp,
} from "lucide-react";
import { CountUp } from "@/components/CountUp";
import { Reveal } from "@/components/Reveal";
import { api } from "../../convex/_generated/api";
import { CATEGORIES } from "../../convex/constants";
import type { CanonicalStats } from "../../convex/stats";

function StatTile({
  icon: Icon,
  value,
  label,
  sub,
  accent,
}: {
  icon: React.ElementType;
  value: string | number;
  label: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <Reveal>
      <div
        className={`p-5 rounded-2xl border flex flex-col gap-3 ${accent ? "border-fuel/30 bg-fuel/[0.06]" : "border-border/50 bg-card/50"}`}
      >
        <div
          className={`rounded-xl p-2.5 inline-block ${accent ? "bg-fuel/15" : "bg-muted/40"}`}
        >
          <Icon
            className={`size-5 ${accent ? "text-fuel" : "text-muted-foreground"}`}
          />
        </div>
        <div>
          <div
            className={`text-3xl font-bold tracking-tight ${accent ? "text-fuel" : ""}`}
            style={{ fontFamily: "var(--font-display)" }}
          >
            {typeof value === "number" ? <CountUp value={value} /> : value}
          </div>
          <div className="text-sm font-medium mt-0.5">{label}</div>
          {sub && (
            <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>
          )}
        </div>
      </div>
    </Reveal>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <h2 className="text-xl font-bold mb-2">
          Platform stats are temporarily unavailable
        </h2>
        <p className="text-sm text-muted-foreground mb-5">
          We could not load live stats. This is not a zero — nothing has been
          reported as raised. Please retry in a moment.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-fuel text-fuel-foreground text-sm font-medium hover:bg-fuel/90 transition-colors"
        >
          Retry
        </button>
      </div>
    </div>
  );
}

export function ImpactPage() {
  const [nonce, setNonce] = useState(0);
  const result = useQuery(api.stats.getStats, { nonce });
  const creators = useQuery(api.stats.getCreatorStats, {});

  // No fixed timeout that turns a slow query into zeros: while loading we show
  // a skeleton, and a failed query shows an error with a retry button.
  const isLoading = result === undefined;
  const error = result !== undefined && !result.ok ? result.error : null;
  const stats: CanonicalStats | null = result?.ok ? result.data : null;

  const currency = (cents: number) => `$${(cents / 100).toFixed(2)}`;
  const gallons = stats?.totals.gallons ?? 0;
  const activeCampaigns = stats?.campaigns.active ?? 0;
  const fundedCampaigns = stats?.campaigns.funded ?? 0;
  const verifiedFunded = stats?.campaigns.verifiedFunded ?? 0;

  // Category breakdown from canonical per-campaign totals, not denormalized counters.
  const byCategory = CATEGORIES.map(cat => {
    const rows = (creators?.ok ? creators.creators : []).filter(
      c => c.category === cat.id,
    );
    return {
      ...cat,
      count: rows.length,
      gallons: rows.reduce((s, c) => s + c.gallons, 0),
    };
  })
    .filter(c => c.count > 0)
    .sort((a, b) => b.gallons - a.gallons);

  const excluded = stats
    ? stats.excluded.pendingRefundDonations +
      stats.excluded.approvedRefundDonations +
      stats.excluded.pendingDonations +
      stats.excluded.failedDonations
    : 0;

  return (
    <div className="min-h-screen">
      <div className="container py-10 sm:py-16 max-w-5xl">
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div
                key={i}
                className="h-40 rounded-2xl bg-card/30 animate-pulse border border-border/30"
              />
            ))}
          </div>
        ) : error ? (
          <ErrorState onRetry={() => setNonce(n => n + 1)} />
        ) : (
          stats && (
            <>
              {/* Header */}
              <Reveal className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fuel/10 text-fuel text-xs font-semibold mb-4">
                  <Globe className="size-3.5" />
                  LIVE PLATFORM STATS
                </div>
                <h1
                  className="text-4xl sm:text-5xl font-bold tracking-tight mb-3"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  THE <span className="text-fuel">IMPACT</span> DASHBOARD
                </h1>
                <p className="text-muted-foreground max-w-lg mx-auto">
                  These figures are platform totals. Miles are estimates.
                  Outcomes are not independently verified.
                </p>
              </Reveal>

              {/* Primary stats grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                <StatTile
                  icon={Droplets}
                  value={gallons}
                  label="Gallons Funded"
                  sub={`Estimated ${Math.round(
                    gallons * 30,
                  ).toLocaleString("en-US")} miles (assumes 30 miles per gallon funded)`}
                  accent
                />
                <StatTile
                  icon={DollarSign}
                  value={currency(stats.totals.raisedGrossCents)}
                  label="Gross raised (incl. fees)"
                  sub="What donors were charged, including any fee-cover amounts; excludes pending and refunded donations"
                />
                <StatTile
                  icon={Heart}
                  value={currency(stats.totals.raisedNetCents)}
                  label="To creators (net)"
                  sub="Creator credits after the 5% platform fee and actual PayPal processing (or the full gift when fees are covered)"
                />
                <StatTile
                  icon={Fuel}
                  value={activeCampaigns}
                  label="Active Campaigns"
                  sub={`of ${stats.campaigns.total} campaigns`}
                />
                <StatTile
                  icon={CheckCircle2}
                  value={fundedCampaigns}
                  label="Funded Campaigns"
                  sub={`${verifiedFunded} verified-funded; funded = at least one completed, non-refunded contribution`}
                  accent
                />
                <StatTile
                  icon={TrendingUp}
                  value={currency(stats.totals.platformFeesCents)}
                  label="Platform Fees"
                  sub="5% recorded on completed gifts (not a 5% estimate)"
                />
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground mb-12">
                <span>
                  Last 24h: {stats.last24h.donationCount} donations ·{" "}
                  {stats.last24h.gallons} gallons ·{" "}
                  {currency(stats.last24h.raisedGrossCents)}
                </span>
                <span>
                  Excluded from totals: {excluded} pending/failed/refunded
                  donation(s)
                </span>
                <span>
                  {stats.totals.donationCount} completed donations ·{" "}
                  {stats.totals.donorCount} donors
                </span>
              </div>

              {/* Transparency section */}
              <Reveal className="mb-12">
                <div className="rounded-2xl border border-border/50 bg-card/40 p-6 sm:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="rounded-xl bg-fuel/10 p-2.5">
                      <Shield className="size-5 text-fuel" />
                    </div>
                    <div>
                      <h2
                        className="font-bold text-lg"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        FULL TRANSPARENCY
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        How every dollar flows
                      </p>
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-4">
                    {[
                      {
                        pct: "Gift − fees",
                        label: "Credited to creators",
                        desc: "Donation minus the 5% platform fee and the actual PayPal checkout fee (or the full gift when fees are covered)",
                        color: "text-fuel",
                      },
                      {
                        pct: "5%",
                        label: "Platform fee",
                        desc: "Covers operations & development; recorded per completed gift",
                        color: "text-muted-foreground",
                      },
                      {
                        pct: "$0.25",
                        label: "Payout fee",
                        desc: "Deducted once per payout, not per donation",
                        color: "text-muted-foreground",
                      },
                    ].map(item => (
                      <div
                        key={item.label}
                        className="text-center p-4 rounded-xl bg-muted/20 border border-border/30"
                      >
                        <div
                          className={`text-2xl font-bold mb-1 ${item.color}`}
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {item.pct}
                        </div>
                        <div className="font-semibold text-sm">{item.label}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {item.desc}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-5">
                    {stats.definitions.inclusion} {stats.definitions.exclusion}{" "}
                    Platform fees are recorded 5% platform fees on completed
                    gifts, not a percentage of total raised. Raised gross and
                    net are both shown so the fee split is auditable.
                  </p>
                </div>
              </Reveal>

              {/* Category breakdown */}
              {byCategory.length > 0 && (
                <Reveal className="mb-12">
                  <h2
                    className="font-bold text-xl mb-5 flex items-center gap-2"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    <BarChart3 className="size-5 text-fuel" />
                    GALLONS BY CAUSE
                  </h2>
                  <div className="space-y-3">
                    {byCategory.map(cat => {
                      const maxGallons = byCategory[0]?.gallons ?? 1;
                      const pct =
                        maxGallons > 0
                          ? Math.round((cat.gallons / maxGallons) * 100)
                          : 0;
                      return (
                        <div key={cat.id} className="flex items-center gap-3">
                          <span className="text-lg shrink-0 w-7 text-center">
                            {cat.icon}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between text-sm mb-1">
                              <span className="font-medium truncate">
                                {cat.label}
                              </span>
                              <span className="text-muted-foreground shrink-0 ml-2">
                                {cat.gallons} gal · {cat.count} campaign
                                {cat.count !== 1 ? "s" : ""}
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-muted/40 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-fuel transition-all duration-700"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Reveal>
              )}

              {/* Mission statement */}
              <Reveal>
                <div className="rounded-2xl border border-fuel/20 bg-fuel/[0.04] p-6 sm:p-8 text-center">
                  <Heart className="size-8 text-fuel mx-auto mb-4" />
                  <blockquote
                    className="text-2xl sm:text-3xl font-bold tracking-tight mb-3"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    "ONE GALLON CAN CHANGE SOMEONE&apos;S DAY.{" "}
                    <span className="text-fuel">
                      MANY GALLONS CAN CHANGE A LIFE."
                    </span>
                  </blockquote>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    We don&apos;t stop at the donation. We track what happened
                    because someone gave. That&apos;s the Give-A-Gallon promise.
                  </p>
                </div>
              </Reveal>
            </>
          )
        )}
      </div>
    </div>
  );
}