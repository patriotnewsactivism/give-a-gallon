import { HOMEPAGE_ACTIVITY } from "@/lib/constants";

export function shouldShowHomepageCounters(
  stats?: {
    totalGallons?: number;
    totalDonors?: number;
    totalDonations?: number;
  } | null,
) {
  if (!HOMEPAGE_ACTIVITY.showCounters || !stats) return false;
  const gallons = stats.totalGallons ?? 0;
  const supporters = stats.totalDonors ?? stats.totalDonations ?? 0;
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
