import { useAction, useMutation, useQuery } from "convex/react";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Fuel,
  Heart,
  MapPin,
  MessageSquare,
  Shield,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { FuelGauge } from "@/components/FuelGauge";
import { ReportCampaignButton } from "@/components/ReportCampaignButton";
import { Reveal } from "@/components/Reveal";
import { ShareSheet } from "@/components/ShareSheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { WallSection } from "@/components/WallSection";
import { clearReferral, useReferral } from "@/hooks/useReferral";
import {
  CATEGORIES,
  GALLON_PRICE,
  URGENCY_LEVELS,
  VERIFICATION_TIERS,
} from "@/lib/constants";
import { api } from "../../convex/_generated/api";
import { quoteFee } from "../../convex/feeMath";

// ── LiveFuelFlash ─────────────────────────────────────────────────────────
// Watches this campaign's donations live and flashes a banner whenever a
// new donation arrives — separate from the global bottom toast.
interface LiveFuelFlashProps {
  donations: any[];
}
function LiveFuelFlash({ donations }: LiveFuelFlashProps) {
  const seenId = useRef<string | null>(null);
  const [flash, setFlash] = useState<{ name: string; gallons: number } | null>(
    null,
  );
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const completed = donations.filter((d: any) => d.status === "completed");
    if (completed.length === 0) return;
    const latest = completed[0];
    if (seenId.current === null) {
      seenId.current = latest._id;
      return;
    }
    if (latest._id === seenId.current) return;
    seenId.current = latest._id;
    if (timer.current) clearTimeout(timer.current);
    setFlash({ name: latest.donorName ?? "Someone", gallons: latest.gallons });
    requestAnimationFrame(() => setVisible(true));
    timer.current = setTimeout(() => {
      setVisible(false);
      setTimeout(() => setFlash(null), 350);
    }, 5000);
  }, [donations]);

  if (!flash) return null;

  return (
    <div
      className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none transition-all duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
      }`}
    >
      <div className="pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-full border border-fuel/40 bg-card/95 backdrop-blur-md shadow-xl shadow-black/30 text-sm whitespace-nowrap">
        <span className="relative flex size-2 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-fuel opacity-60" />
          <span className="relative inline-flex rounded-full size-2 bg-fuel" />
        </span>
        <span className="text-muted-foreground">
          <span className="font-semibold text-foreground">{flash.name}</span>
          {" just fueled "}
          <span className="font-bold text-fuel">
            {flash.gallons} {flash.gallons === 1 ? "gallon" : "gallons"}!
          </span>
          {" 🔥"}
        </span>
      </div>
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────

function timeAgo(ts: number) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "Just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(ts).toLocaleDateString();
}

function VerificationBadge({
  status,
  note,
}: {
  status?: string;
  note?: string;
}) {
  const tier =
    VERIFICATION_TIERS[
      (status ?? "unverified") as keyof typeof VERIFICATION_TIERS
    ];
  if (!tier || status === "unverified" || !status) return null;
  return (
    <span
      title={note ?? tier.label}
      className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold border ${tier.color} ${tier.bg} border-current/20`}
    >
      <Shield className="size-3" />
      {tier.label}
    </span>
  );
}

function UrgencyBadge({ urgency }: { urgency?: string }) {
  if (!urgency || urgency === "low") return null;
  const u = URGENCY_LEVELS[urgency as keyof typeof URGENCY_LEVELS];
  if (!u) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-bold ${u.color}`}
    >
      <Zap className="size-3" /> {u.label}
    </span>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────

export function CreatorProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const creator = useQuery(api.creators.getBySlug, { slug: slug ?? "" });
  // Canonical campaign totals (see convex/stats.ts): excludes pending and
  // refunded contributions, so the page can't overstate after a refund.
  const campaignStats = useQuery(api.stats.getCampaignStats, {
    slug: slug ?? "",
  });
  const campaign = campaignStats ?? null;
  const donations = useQuery(
    api.donations.listForCreator,
    creator ? { creatorId: creator._id, limit: 20 } : "skip",
  );
  const updates = useQuery(
    api.updates.listForCreator,
    creator ? { creatorId: creator._id, limit: 10 } : "skip",
  );
  const milestones = useQuery(
    api.milestones.listForCreator,
    creator ? { creatorId: creator._id } : "skip",
  );

  useEffect(() => {
    if (creator && window.location.hash === "#give") {
      document.getElementById("give")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [creator]);

  // Update meta tags for shareability
  useEffect(() => {
    if (creator) {
      document.title = `${creator.displayName} needs fuel on Give-A-Gallon`;
      const description =
        creator.bio ||
        `Support ${creator.displayName} by giving a gallon of fuel. Every gallon fuels the fight.`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute("content", description);
      }
      const pageUrl = `https://www.giveagallon.org/${creator.slug}`;
      const image =
        creator.coverUrl ||
        creator.avatarUrl ||
        "https://www.giveagallon.org/og-image.png";
      const tags: Array<[string, string, string]> = [
        ["property", "og:title", document.title],
        ["property", "og:description", description],
        ["property", "og:url", pageUrl],
        ["property", "og:image", image],
        ["name", "twitter:title", document.title],
        ["name", "twitter:description", description],
        ["name", "twitter:image", image],
      ];
      for (const [attr, key, content] of tags) {
        let el = document.querySelector(`meta[${attr}="${key}"]`);
        if (!el) {
          el = document.createElement("meta");
          el.setAttribute(attr, key);
          document.head.appendChild(el);
        }
        el.setAttribute("content", content);
      }
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.setAttribute("rel", "canonical");
        document.head.appendChild(canonical);
      }
      canonical.setAttribute("href", pageUrl);
    }
  }, [creator]);

  if (creator === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="size-8 rounded-full border-2 border-fuel border-t-transparent animate-spin" />
      </div>
    );
  }

  if (creator === null) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <Fuel className="size-12 text-muted-foreground/30" />
        <h1 className="text-xl font-semibold">Campaign not found</h1>
        <p className="text-sm text-muted-foreground">
          This page doesn't exist yet.
        </p>
        <Button variant="outline" asChild>
          <Link to="/explore">
            <ArrowLeft className="size-4 mr-1" /> Browse Campaigns
          </Link>
        </Button>
      </div>
    );
  }

  const catInfo = CATEGORIES.find(c => c.id === creator.category);
  const completedDonations = (donations ?? []).filter(
    (d: any) => d.status === "completed",
  );

  return (
    <div className="min-h-screen">
      <LiveFuelFlash donations={completedDonations} />
      {/* Cover image */}
      {creator.coverUrl && (
        <div className="relative h-44 sm:h-64 overflow-hidden">
          <img
            src={creator.coverUrl}
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
        </div>
      )}

      <div className="container py-6 max-w-4xl">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="size-3.5" /> Browse Campaigns
        </Link>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* ── Left column ── */}
          <div className="lg:col-span-3 space-y-6">
            {/* Profile header */}
            <Reveal>
              <div className="flex items-start gap-4">
                <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-fuel/20 bg-fuel/10">
                  {creator.avatarUrl ? (
                    <img
                      src={creator.avatarUrl}
                      alt={creator.displayName}
                      className="size-full object-cover"
                    />
                  ) : (
                    <span
                      className="text-xl font-bold text-fuel"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {creator.displayName.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h1
                    className="text-2xl font-bold leading-tight"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {creator.displayName}
                  </h1>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                    {creator.location && (
                      <span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="size-3.5" />
                        {creator.location}
                      </span>
                    )}
                    {catInfo && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-muted/40 text-muted-foreground border border-border/40">
                        {catInfo.icon} {catInfo.label}
                      </span>
                    )}
                    <VerificationBadge
                      status={creator.verificationStatus}
                      note={creator.verificationNote}
                    />
                    <span className="text-xs text-muted-foreground">
                      Organized by {creator.displayName}. Funds go to the
                      campaign organizer.
                    </span>
                    <UrgencyBadge urgency={creator.urgency} />
                    {creator.verificationStatus === "organization" && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-[10px] font-bold uppercase tracking-tight gap-1 border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
                        asChild
                      >
                        <Link to={`/${creator.slug}/join`}>
                          <Users className="size-3" /> Invite Creators
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Bio */}
            {creator.bio && (
              <Reveal>
                <p className="text-muted-foreground leading-relaxed">
                  {creator.bio}
                </p>
              </Reveal>
            )}

            {/* Fuel gauge + mini stats */}
            <Reveal>
              <div className="p-5 rounded-xl border border-border/50 bg-card/50">
                <div className="flex flex-col items-center mb-4">
                  <FuelGauge
                    value={campaign?.gallons ?? creator.totalGallons}
                    goal={creator.goal}
                    size={240}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    {
                      label: "Raised (gross incl. fees)",
                      value: `$${(
                        (campaign?.raisedGrossCents ?? creator.totalAmountCents) /
                        100
                      ).toFixed(0)}`,
                    },
                    {
                      label: "Supporters",
                      value: (campaign?.donationCount ?? creator.totalDonations).toString(),
                    },
                    {
                      label: "Gallons",
                      value: (campaign?.gallons ?? creator.totalGallons).toString(),
                    },
                  ].map(stat => (
                    <div
                      key={stat.label}
                      className="rounded-lg border border-border/30 bg-background/40 p-2.5 text-center"
                    >
                      <div
                        className="text-base font-bold text-fuel"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {stat.value}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground mt-2">
                  Includes all completed, non-refunded contributions; pending
                  and refunded donations are excluded. Unverified campaigns
                  count as funded — verified-funded is reported separately on
                  /impact and /leaderboard.
                </p>
              </div>
            </Reveal>

            {/* Milestones */}
            {milestones && milestones.length > 0 && (
              <Reveal>
                <h2
                  className="font-bold text-base mb-3 flex items-center gap-2"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  <TrendingUp className="size-4 text-fuel" /> MILESTONES
                </h2>
                <div className="space-y-2">
                  {(milestones as any[]).map((m, _i) => {
                    const raisedForMilestones = campaign?.raisedGrossCents ?? creator.totalAmountCents;
                    const done = raisedForMilestones >= m.targetCents;
                    const mpct = Math.min(
                      100,
                      Math.round((raisedForMilestones / m.targetCents) * 100),
                    );
                    return (
                      <div
                        key={m._id}
                        className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${done ? "border-fuel/30 bg-fuel/[0.04]" : "border-border/30 bg-card/30"}`}
                      >
                        <div
                          className={`mt-0.5 size-5 rounded-full flex items-center justify-center shrink-0 ${done ? "bg-fuel text-fuel-foreground" : "border-2 border-border/50"}`}
                        >
                          {done && <CheckCircle2 className="size-3" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-sm font-semibold ${done ? "text-fuel" : ""}`}
                            >
                              {m.title}
                            </span>
                            <span className="text-xs text-muted-foreground ml-2 shrink-0">
                              ${(m.targetCents / 100).toFixed(0)}
                            </span>
                          </div>
                          {m.description && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {m.description}
                            </p>
                          )}
                          {!done && (
                            <div className="mt-1.5 h-1 rounded-full bg-muted/40 overflow-hidden">
                              <div
                                className="h-full bg-fuel/60 rounded-full transition-all"
                                style={{ width: `${mpct}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Reveal>
            )}

            {/* Campaign Updates timeline */}
            {updates && updates.length > 0 && (
              <Reveal>
                <h2
                  className="font-bold text-base mb-3 flex items-center gap-2"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  <Fuel className="size-4 text-fuel" /> UPDATES
                </h2>
                <div className="relative pl-4 border-l-2 border-border/30 space-y-4">
                  {(updates as any[]).map((u, _i) => (
                    <div key={u._id} className="relative">
                      <div className="absolute -left-[1.35rem] top-1 size-3 rounded-full bg-fuel/80 border-2 border-background" />
                      <div className="p-3 rounded-lg border border-border/30 bg-card/40">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className="font-semibold text-sm">
                            {u.title}
                          </span>
                          <span className="text-xs text-muted-foreground shrink-0">
                            {timeAgo(u.createdAt)}
                          </span>
                        </div>
                        {u.imageUrl && (
                          <img
                            src={u.imageUrl}
                            alt={u.title}
                            className="w-full rounded-md object-cover max-h-48 mb-2 mt-1"
                          />
                        )}
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {u.body}
                        </p>
                        {u.impactTag && (
                          <span className="mt-2 inline-flex items-center gap-1 text-xs bg-fuel/10 text-fuel px-2 py-0.5 rounded-full font-medium">
                            ✦ {u.impactTag}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Reveal>
            )}

            {/* Social links */}
            {creator.socialLinks &&
              Object.values(creator.socialLinks).some(Boolean) && (
                <Reveal>
                  <div className="flex flex-wrap items-center gap-2">
                    {creator.socialLinks.youtube && (
                      <SocialLink
                        url={creator.socialLinks.youtube}
                        label="YouTube"
                      />
                    )}
                    {creator.socialLinks.twitter && (
                      <SocialLink
                        url={creator.socialLinks.twitter}
                        label="Twitter / X"
                      />
                    )}
                    {creator.socialLinks.instagram && (
                      <SocialLink
                        url={creator.socialLinks.instagram}
                        label="Instagram"
                      />
                    )}
                    {creator.socialLinks.website && (
                      <SocialLink
                        url={creator.socialLinks.website}
                        label="Website"
                      />
                    )}
                  </div>
                </Reveal>
              )}

            {/* Share */}
            <Reveal>
              <ShareSheet
                url={window.location.href}
                title={`Fuel ${creator.displayName} on Give-A-Gallon`}
                description={`${creator.displayName} needs your support. Give a gallon and fuel the fight. ${window.location.href}`}
              />
            </Reveal>

            {/* Report campaign */}
            <Reveal>
              <ReportCampaignButton
                creatorId={creator._id}
                creatorName={creator.displayName}
              />
            </Reveal>

            {/* Donor wall */}
            <Reveal>
              <h2
                className="text-base font-bold mb-3 flex items-center gap-2"
                style={{ fontFamily: "var(--font-display)" }}
              >
                <Heart className="size-4 text-fuel" /> SUPPORTERS
              </h2>
              {completedDonations.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Be the first to give a gallon!
                </p>
              ) : (
                <div className="space-y-2">
                  {completedDonations.map((d: any) => (
                    <div
                      key={d._id}
                      className="flex items-start gap-3 p-3 rounded-lg border border-border/30 bg-card/30"
                    >
                      <div className="size-8 rounded-full bg-fuel/10 flex items-center justify-center shrink-0 text-xs font-bold text-fuel">
                        {d.donorName?.charAt(0)?.toUpperCase() ?? "?"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">
                            {d.donorName}
                          </span>
                          <span className="text-xs text-fuel font-semibold">
                            +{d.gallons} gal
                          </span>
                        </div>
                        {d.message && (
                          <p className="text-xs text-muted-foreground mt-0.5 flex items-start gap-1">
                            <MessageSquare className="size-3 mt-0.5 shrink-0" />
                            {d.message}
                          </p>
                        )}
                        <div className="text-xs text-muted-foreground/60 mt-0.5">
                          {timeAgo(d.createdAt)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Reveal>

            {/* Wall of support — signed-in supporters leave messages */}
            <Reveal>
              <WallSection
                creatorId={creator._id}
                creatorOwnerId={creator.userId}
              />
            </Reveal>
          </div>

          {/* ── Right column: Donation form ── */}
          <div className="lg:col-span-2" id="give">
            <div className="sticky top-20">
              <DonationForm
                creatorId={creator._id}
                creatorName={creator.displayName}
                slug={slug ?? ""}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Donation form ──────────────────────────────────────────────────────────

const DEFAULT_GALLONS = 5; // recommended default for new donors
const CUSTOM_MAX_GALLONS = 235; // $1,000 at $4.25/gallon (Matthew to confirm cap)
const CUSTOM_MAX_LABEL = "$1,000";

interface Preset {
  gallons: number;
  title: string;
  detail: string;
}

const PRESETS: Preset[] = [
  {
    gallons: 1,
    title: "Just one",
    detail: `1 gallon · $${(1 * GALLON_PRICE).toFixed(2)}`,
  },
  { gallons: 3, title: "3 gallons", detail: `$${(3 * GALLON_PRICE).toFixed(2)}` },
  {
    gallons: 5,
    title: "5 gallons · recommended",
    detail: `$${(5 * GALLON_PRICE).toFixed(2)}`,
  },
  { gallons: 10, title: "10 gallons", detail: `$${(10 * GALLON_PRICE).toFixed(2)}` },
  { gallons: 20, title: "20 gallons", detail: `$${(20 * GALLON_PRICE).toFixed(2)}` },
];

function DonationForm({
  creatorId,
  creatorName,
  slug,
}: {
  creatorId: string;
  creatorName: string;
  slug: string;
}) {
  const { referralCode } = useReferral();
  const createCheckout = useAction(api.paypal.createCheckoutSession);
  const recordEvent = useMutation(api.analytics.recordAnalyticsEvent);
  const [gallons, setGallons] = useState(DEFAULT_GALLONS);
  const [customGallons, setCustomGallons] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [feeCover, setFeeCover] = useState(false);
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const effectiveGallons = isCustom ? Math.floor(Number(customGallons)) : gallons;
  const hasCustomInput = isCustom && customGallons.trim() !== "";
  const quote = quoteFee({ gallons: effectiveGallons, feeCover });
  const q = quote.ok ? quote.quote : null;
  const customValid =
    !hasCustomInput ||
    (Number.isInteger(effectiveGallons) &&
      effectiveGallons >= 1 &&
      effectiveGallons <= CUSTOM_MAX_GALLONS);

  const device =
    typeof navigator === "undefined"
      ? "unknown"
      : /Mobi|Android|iPhone/i.test(navigator.userAgent)
        ? "mobile"
        : /iPad|Tablet/i.test(navigator.userAgent)
          ? "tablet"
          : "desktop";
  const source =
    typeof window === "undefined"
      ? "direct"
      : (new URLSearchParams(window.location.search).get("utm_source") ??
        (document.referrer ? "referral" : "direct"));
  // No A/B framework exists yet: every donor sees the 5-gallon default. The
  // variant is recorded so a later 1-vs-5 test can be bucketed server-side.
  const variant = "default5";

  const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

  function track(
    eventName:
      | "preset_selected"
      | "custom_entered"
      | "fee_cover_toggled"
      | "checkout_started"
      | "checkout_failed",
    extra: Record<string, number | string> = {},
  ) {
    void recordEvent({
      eventName,
      campaignSlug: slug,
      source,
      device,
      variant,
      feeCoverMode: feeCover ? "cover" : "standard",
      gallons: effectiveGallons > 0 ? effectiveGallons : undefined,
      giftCents: q?.giftCents,
      amountCents: q?.totalChargedCents,
      platformFeeCents: q?.platformFeeCents,
      processingFeeEstimateCents: q?.processingFeeEstimateCents,
      creatorCreditCents: q?.creatorCreditCents,
      totalChargedCents: q?.totalChargedCents,
      ...extra,
    });
  }

  function selectPreset(next: Preset) {
    setGallons(next.gallons);
    setIsCustom(false);
    setError("");
    track("preset_selected", {
      gallons: next.gallons,
      giftCents: next.gallons * 425,
      amountCents: next.gallons * 425,
    });
  }

  function onCustomChange(value: string) {
    setCustomGallons(value);
    if (value.trim() === "") return;
    const parsed = Math.floor(Number(value));
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= CUSTOM_MAX_GALLONS) {
      track("custom_entered", {
        gallons: parsed,
        giftCents: parsed * 425,
        amountCents: parsed * 425,
      });
    }
  }

  function toggleFeeCover(next: boolean) {
    setFeeCover(next);
    track("fee_cover_toggled", {
      feeCoverMode: next ? "cover" : "standard",
      gallons: effectiveGallons,
    });
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return; // no accidental double submits
    setError("");
    if (!customValid || effectiveGallons < 1 || effectiveGallons > CUSTOM_MAX_GALLONS) {
      setError(
        `Enter a whole number of gallons from 1 to ${CUSTOM_MAX_GALLONS} (${CUSTOM_MAX_LABEL} max).`,
      );
      return;
    }
    if (!isAnonymous && !donorName.trim()) {
      setError("Please enter your name or donate anonymously");
      return;
    }
    if (
      donorEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail.trim())
    ) {
      setError("Enter a valid receipt email or leave it blank");
      return;
    }
    if (!q) {
      setError("That amount is not available. Please choose another gift.");
      return;
    }

    setSubmitting(true);
    track("checkout_started", { gallons: effectiveGallons });
    try {
      const { url } = await createCheckout({
        creatorId: creatorId as any,
        gallons: effectiveGallons,
        feeCover,
        donorName: isAnonymous ? undefined : donorName.trim(),
        donorEmail: donorEmail.trim() || undefined,
        message: message.trim() || undefined,
        isAnonymous,
        referralCode,
      });
      clearReferral();
      window.location.href = url;
    } catch (e: any) {
      setSubmitting(false);
      track("checkout_failed", { gallons: effectiveGallons });
      toast.error(e.message ?? "Something went wrong");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-xl border border-border/50 bg-card/50 p-5 space-y-4"
      aria-label={`Fuel ${creatorName}`}
    >
      <h2
        className="font-bold text-base"
        style={{ fontFamily: "var(--font-display)" }}
      >
        FUEL {creatorName.toUpperCase()}
      </h2>

      {/* Presets */}
      <div>
        <div className="text-xs text-muted-foreground mb-2" id="preset-label">
          Choose gallons — $4.25 per gallon
        </div>
        <div
          role="group"
          aria-labelledby="preset-label"
          className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-2"
        >
          {PRESETS.map(p => {
            const selected = !isCustom && gallons === p.gallons;
            return (
              <button
                key={p.gallons}
                type="button"
                aria-pressed={selected}
                onClick={() => selectPreset(p)}
                className={`min-h-[44px] rounded-lg px-2 py-2 text-left text-sm font-semibold border transition-colors ${selected ? "bg-fuel text-fuel-foreground border-fuel" : "border-border/50 hover:border-fuel/40 text-muted-foreground hover:text-foreground"}`}
              >
                <div>{p.title}</div>
                <div className={`text-xs font-normal ${selected ? "text-fuel-foreground/80" : "text-muted-foreground"}`}>
                  {p.detail}
                </div>
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={isCustom}
            onClick={() => {
              setIsCustom(true);
              setError("");
            }}
            className={`min-h-[44px] rounded-lg px-2 py-2 text-left text-sm font-semibold border transition-colors col-span-2 sm:col-span-3 ${isCustom ? "bg-fuel text-fuel-foreground border-fuel" : "border-border/50 hover:border-fuel/40 text-muted-foreground hover:text-foreground"}`}
          >
            Custom
            <span className={`block text-xs font-normal ${isCustom ? "text-fuel-foreground/80" : "text-muted-foreground"}`}>
              Any whole amount up to {CUSTOM_MAX_LABEL}
            </span>
          </button>
        </div>
        {isCustom && (
          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="number"
              inputMode="numeric"
              min={1}
              max={CUSTOM_MAX_GALLONS}
              step={1}
              placeholder={`Gallons (1–${CUSTOM_MAX_GALLONS})`}
              aria-label="Custom gallons"
              value={customGallons}
              onChange={e => onCustomChange(e.target.value)}
              className="bg-background border-border/50 max-w-[12rem]"
            />
            <span className="text-xs text-muted-foreground">
              = {money((Math.floor(Number(customGallons) || 0) * 425))} ·{" "}
              {Math.floor(Number(customGallons) || 0)} gallon
              {(Math.floor(Number(customGallons) || 0) === 1 ? "" : "s")}
            </span>
          </div>
        )}
        {isCustom && !customValid && (
          <p className="text-xs text-amber-400 mt-1">
            Enter a whole number of gallons from 1 to {CUSTOM_MAX_GALLONS} ({CUSTOM_MAX_LABEL} max).
          </p>
        )}
      </div>

      {/* Fee cover */}
      <label className="flex items-start gap-3 rounded-lg border border-border/40 bg-muted/20 p-3 cursor-pointer">
        <input
          type="checkbox"
          checked={feeCover}
          onChange={e => toggleFeeCover(e.target.checked)}
          className="mt-1 size-4 shrink-0 rounded accent-fuel"
          aria-describedby="fee-cover-copy"
        />
        <span>
          <span className="block text-sm font-semibold">
            Cover all fees — make the full gallon reach the creator
          </span>
          <span id="fee-cover-copy" className="block text-xs text-muted-foreground mt-0.5">
            You pay the gift + platform fee + processing fee estimate. The creator
            gets the full gift; PayPal receives the actual processing fee. If the
            actual fee differs, the platform absorbs up to $0.50 and any excess is
            a true-up deducted from the next payout with notice.
          </span>
        </span>
      </label>

      {/* Name */}
      {!isAnonymous && (
        <Input
          placeholder="Your name"
          value={donorName}
          onChange={e => setDonorName(e.target.value)}
          className="bg-background border-border/50"
        />
      )}
      <div>
        <label
          htmlFor="donor-receipt-email"
          className="text-xs text-muted-foreground mb-1.5 block font-medium"
        >
          Email for your receipt (optional)
        </label>
        <input
          id="donor-receipt-email"
          type="email"
          maxLength={254}
          disabled={submitting}
          value={donorEmail}
          onChange={e => setDonorEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm"
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
        <input
          type="checkbox"
          checked={isAnonymous}
          onChange={e => setIsAnonymous(e.target.checked)}
          className="rounded"
        />
        Donate anonymously
      </label>

      {/* Message */}
      <Textarea
        placeholder="Leave a message (optional)"
        value={message}
        onChange={e => setMessage(e.target.value)}
        rows={2}
        className="bg-background border-border/50 resize-none text-sm"
      />

      {/* Amount + fee */}
      {q && (
        <div
          className="rounded-lg bg-muted/30 border border-border/30 p-3 space-y-1 text-xs"
          aria-live="polite"
        >
          <div className="flex justify-between">
            <span className="text-muted-foreground">
              Gift ({effectiveGallons} × $4.25)
            </span>
            <span className="font-semibold">{money(q.giftCents)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground/70">
            <span>Platform fee (5%)</span>
            <span>{money(q.platformFeeCents)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground/70">
            <span>PayPal processing estimate</span>
            <span>{money(q.processingFeeEstimateCents)}</span>
          </div>
          {feeCover ? (
            <>
              <div className="flex justify-between text-fuel">
                <span>Fees covered by donor</span>
                <span>{money(q.feeCoverCents)}</span>
              </div>
              <div className="flex justify-between font-semibold border-t border-border/30 pt-1 mt-1">
                <span>Total charged</span>
                <span>{money(q.totalChargedCents)}</span>
              </div>
              <div className="flex justify-between font-semibold text-green-400">
                <span>Creator receives (full gift)</span>
                <span>{money(q.creatorCreditCents)}</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between font-semibold border-t border-border/30 pt-1 mt-1">
                <span>You pay</span>
                <span>{money(q.totalChargedCents)}</span>
              </div>
              <div className="flex justify-between font-semibold text-green-400">
                <span>Estimated creator credit</span>
                <span>{money(q.creatorCreditCents)}</span>
              </div>
            </>
          )}
          <p className="text-muted-foreground pt-1">
            The actual PayPal processing fee is applied at capture and may vary
            from the estimate. With fee cover, the platform absorbs up to $0.50
            of any overage and the excess is a true-up from the next payout.
            A $0.25 payout fee is deducted once when the creator is paid.
            Donations are not tax-deductible unless the creator is a registered
            501(c)(3).{" "}
            <a href="/fees" className="underline underline-offset-2">
              Fee details
            </a>
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs text-amber-400">
          {error}
        </p>
      )}

      <Button
        type="submit"
        className="w-full min-h-[48px] bg-fuel text-fuel-foreground hover:bg-fuel/90 font-bold"
        disabled={submitting || !q || !customValid}
      >
        {submitting ? (
          <span className="flex items-center gap-2">
            <span className="size-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
            Redirecting…
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Fuel className="size-4" />
            Give{" "}
            {effectiveGallons > 0
              ? `${effectiveGallons} Gallon${effectiveGallons !== 1 ? "s" : ""}`
              : "Gallons"}
            {q ? ` · ${money(q.totalChargedCents)}` : ""}
          </span>
        )}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        Powered by PayPal · Secure checkout
      </p>
    </form>
  );
}

function SocialLink({ url, label }: { url: string; label: string }) {
  const href = url.startsWith("http") ? url : `https://${url}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-border/50 text-muted-foreground hover:text-foreground hover:border-border transition-colors"
    >
      <ExternalLink className="size-3" />
      {label}
    </a>
  );
}
