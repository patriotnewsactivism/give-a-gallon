export const APP_NAME = "Give a Gallon";
export const GALLON_PRICE = 4.25; // USD per gallon
export const PLATFORM_FEE_PCT = 0.05; // 5% platform fee

/** Matches convex/payoutMath.ts: creator credit is the donation minus the 5% fee. */
export const CREATOR_SHARE_LABEL = "95%";

export const FEE_SPLIT_COPY =
  "Donors pay $4.25 per gallon. Give A Gallon keeps a 5% platform fee, rounded to the nearest cent, and credits the creator the remaining 95%. PayPal's checkout fee is charged to the Give A Gallon PayPal account when the payment is captured. That checkout fee is not deducted from the creator credit.";

export const PAYOUT_COPY =
  "Payouts go to your PayPal balance. Give A Gallon does not charge a fee to send that payout. If you later move the balance to a bank or card with PayPal Instant Transfer, PayPal charges 1.75% for personal accounts (minimum $0.25, maximum $25) or 1.50% for business accounts (minimum $0.50). Standard transfers are free. Give A Gallon does not promise a 30-minute debit-card deposit.";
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
