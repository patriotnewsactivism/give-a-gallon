import { useQuery } from "convex/react";
import { ExternalLink, Fuel, Loader2 } from "lucide-react";
import { useParams } from "react-router-dom";
import { FuelGauge } from "@/components/FuelGauge";
import { Button } from "@/components/ui/button";
import { GALLON_PRICE } from "@/lib/constants";
import { api } from "../../convex/_generated/api";

/**
 * EmbedCampaignPage — lightweight, iframe-safe campaign widget rendered at
 * `/embed/:slug`. Exposes only public campaign details and opens the full
 * Give-A-Gallon donation flow in a new tab.
 */
export function EmbedCampaignPage() {
  const { slug } = useParams<{ slug: string }>();
  const creator = useQuery(
    api.creators.getBySlug,
    slug ? { slug: slug.toLowerCase() } : "skip",
  );

  if (creator === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Loader2 className="size-6 animate-spin text-fuel" />
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4 text-center">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">
            Campaign not found
          </p>
          <p className="text-xs text-muted-foreground">
            This Give-A-Gallon campaign link is unavailable.
          </p>
        </div>
      </div>
    );
  }

  const campaignUrl = `https://www.giveagallon.org/${creator.slug}`;
  const isSuspended =
    "isActive" in creator && (creator as { isActive?: boolean }).isActive === false;
  const totalGallons = creator.totalGallons ?? 0;
  const goal = "goal" in creator ? (creator as { goal?: number }).goal : undefined;
  const avatarUrl =
    "avatarUrl" in creator
      ? (creator as { avatarUrl?: string }).avatarUrl
      : undefined;
  const displayName =
    ("displayName" in creator
      ? (creator as { displayName?: string }).displayName
      : undefined) || creator.slug;
  const headline =
    "headline" in creator
      ? (creator as { headline?: string }).headline
      : undefined;

  return (
    <div className="min-h-screen bg-background text-foreground p-3 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-border/60 bg-card/90 p-4 shadow-sm space-y-3">
        <div className="flex items-center gap-3">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayName}
              className="size-12 rounded-full object-cover border border-border/50 shrink-0"
            />
          ) : (
            <div className="size-12 rounded-full bg-fuel/15 flex items-center justify-center shrink-0">
              <Fuel className="size-5 text-fuel" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-fuel">
              Give-A-Gallon
            </div>
            <h1 className="text-base font-bold truncate">{displayName}</h1>
            {headline && (
              <p className="text-xs text-muted-foreground line-clamp-1">
                {headline}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-center py-1">
          <FuelGauge value={totalGallons} goal={goal} size={180} />
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
          <span>
            <strong className="text-foreground">
              {totalGallons.toLocaleString()}
            </strong>{" "}
            gal raised
            {goal ? ` of ${goal.toLocaleString()} gal goal` : ""}
          </span>
          <span>${GALLON_PRICE.toFixed(2)}/gal</span>
        </div>

        {isSuspended ? (
          <div className="rounded-lg border border-border/50 bg-muted/30 px-3 py-2 text-center text-xs text-muted-foreground">
            This campaign is not currently accepting donations.
          </div>
        ) : (
          <a
            href={campaignUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <Button className="w-full bg-fuel text-fuel-foreground hover:bg-fuel/90 font-semibold gap-1.5">
              <Fuel className="size-4" />
              Give a Gallon
              <ExternalLink className="size-3.5 ml-0.5" />
            </Button>
          </a>
        )}
      </div>
    </div>
  );
}
