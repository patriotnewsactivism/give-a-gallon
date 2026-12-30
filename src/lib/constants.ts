export const APP_NAME = "Give a Gallon";
export const SITE_URL = "https://www.giveagallon.org";
export const GALLON_PRICE = 4.25; // USD per gallon
export const PLATFORM_FEE_PCT = 0.05; // 5% platform fee

/** Plain homepage fee sentence. Full math lives on /fees. */
export const FEE_SUMMARY =
  "Give-A-Gallon keeps 5%; payment processing fees are deducted separately.";

/**
 * Homepage social proof. Counters and the live feed stay hidden until the
 * owner turns them back on and the totals clear the thresholds below.
 * Flip a flag to true to restore that block without rewriting the homepage.
 */
export const HOMEPAGE_ACTIVITY = {
  showCounters: false,
  showLiveFeed: false,
  minGallons: 25,
  minSupporters: 10,
  maxFeedAgeMs: 14 * 24 * 60 * 60 * 1000,
} as const;

export const FEE_SPLIT_COPY =
  "Creator credit = donation - 5% platform fee (rounded to the nearest cent) - the actual PayPal checkout fee for that payment. The $0.25 PayPal Payouts fee is deducted once per payout, not once per donation. Example using PayPal's published PayPal Checkout rate of 3.49% + $0.49 (actual fees vary): a $4.25 gallon has a $0.21 platform fee and about a $0.64 checkout fee, so the creator is credited about $3.40. If that single gallon is paid out alone, the $0.25 payout fee leaves about $3.15. Larger gifts and batched payouts keep a larger share, because the $0.49 checkout fee and the $0.25 payout fee are fixed.";

export const PAYOUT_COPY =
  "Payouts go to your PayPal balance after the $0.25 PayPal Payouts fee for that payout. If you later move the balance to a bank or card with PayPal Instant Transfer, PayPal charges 1.75% for personal accounts (minimum $0.25, maximum $25) or 1.50% for business accounts (minimum $0.50). Give A Gallon does not charge Instant Transfer fees. Standard transfers are free.";

export const PAYOUT_TIMING_COPY =
  "A completed donation is available for payout as soon as PayPal capture completes. There is no multi-day clearing hold. Payouts unlock once you're verified. After that, you can request a payout, and the daily payout job also sends eligible balances at 6:00 PM US Central during standard time, or 7:00 PM US Central during daylight saving time (00:00 UTC). PayPal normally credits the recipient's PayPal balance within minutes. If the payout email has no PayPal account, the payout stays pending until it is claimed.";
export const GALLON_PRESETS = [1, 3, 5, 10, 20];

export const CATEGORIES = [
  {
    id: "fuel-assistance",
    label: "Fuel Assistance",
    icon: "⛽",
    description: "Basic transportation needs",
  },
  {
    id: "veterans",
    label: "Veterans",
    icon: "🎖️",
    description: "Serving those who served",
  },
  {
    id: "emergency-transport",
    label: "Emergency Transportation",
    icon: "🚨",
    description: "Urgent travel needs",
  },
  {
    id: "investigative-journalism",
    label: "Investigative Journalism",
    icon: "📰",
    description: "Independent reporting",
  },
  {
    id: "constitutional-rights",
    label: "Constitutional Rights",
    icon: "⚖️",
    description: "Legal battles worth fighting",
  },
  {
    id: "activism",
    label: "Activism",
    icon: "✊",
    description: "On-the-ground organizing",
  },
  {
    id: "public-records",
    label: "Public Records",
    icon: "📋",
    description: "Government accountability",
  },
  {
    id: "content-creators",
    label: "Content Creators",
    icon: "🎥",
    description: "Independent voices",
  },
  {
    id: "disaster-relief",
    label: "Disaster Relief",
    icon: "🏚️",
    description: "When disaster strikes",
  },
  {
    id: "family-emergency",
    label: "Family Emergency",
    icon: "❤️",
    description: "Families in crisis",
  },
] as const;

export const VERIFICATION_TIERS = {
  unverified: {
    label: "Unverified",
    color: "text-muted-foreground",
    bg: "bg-muted/40",
    badge: "●",
  },
  community: {
    label: "Community Verified",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    badge: "✓",
  },
  journalist: {
    label: "Journalist Verified",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    badge: "✓✓",
  },
  organization: {
    label: "Organization Verified",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    badge: "⬡",
  },
  platform: {
    label: "Platform Verified",
    color: "text-fuel",
    bg: "bg-fuel/10",
    badge: "✦",
  },
} as const;

export const URGENCY_LEVELS = {
  low: { label: "Ongoing", color: "text-muted-foreground" },
  medium: { label: "Active", color: "text-blue-400" },
  high: { label: "Urgent", color: "text-amber-400" },
  emergency: { label: "Emergency", color: "text-red-400" },
} as const;
