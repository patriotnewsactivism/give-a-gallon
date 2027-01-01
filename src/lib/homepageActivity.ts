import { HOMEPAGE_ACTIVITY } from "@/lib/constants";

/** Canonical stats payload (convex/stats.ts) minus the non-serialized bits. */
export interface HomepageStatsData {
  totals: { gallons: number; donorCount: number };
  campaigns: { active: number };
}

export function shouldShowHomepageCounters(
  stats?: HomepageStatsData | null,
) {
  if (!HOMEPAGE_ACTIVITY.showCounters || !stats) return false;
  const gallons = stats.totals.gallons;
  const supporters = stats.totals.donorCount;
  return (
    gallons >= HOMEPAGE_ACTIVITY.minGallons &&
    supporters >= HOMEPAGE_ACTIVITY.minSupporters
  );
}

export function shouldShowHomepageLiveFeed(
  donations?: Array<{ createdAt?: number }> | null,
) {
  if (!HOMEPAGE_ACTIVITY.showLiveFeed || !donations?.length) return false;
  const newest = donations[0]?.createdAt ?? 0;
  return Date.now() - newest <= HOMEPAGE_ACTIVITY.maxFeedAgeMs;
}
