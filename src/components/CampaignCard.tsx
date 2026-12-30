import { MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { VerificationBadge } from "@/components/VerificationBadge";
import { CategoryIcon } from "@/lib/categoryIcons";
import { CATEGORIES } from "@/lib/constants";

export type CampaignCardData = {
  slug: string;
  displayName: string;
  bio?: string;
  category?: string;
  location?: string;
  totalGallons: number;
  goal?: number;
  verificationStatus?: string;
  avatarUrl?: string | null;
  coverUrl?: string | null;
};

export function CampaignCard({ campaign }: { campaign: CampaignCardData }) {
  const catInfo = CATEGORIES.find(c => c.id === campaign.category);
  const goal = campaign.goal && campaign.goal > 0 ? campaign.goal : null;
  const pct = goal
    ? Math.min(100, Math.round((campaign.totalGallons / goal) * 100))
    : null;
  const photo = campaign.coverUrl || campaign.avatarUrl;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
      <Link to={`/${campaign.slug}`} className="block">
        {photo ? (
          <div className="h-40 overflow-hidden bg-muted">
            <img src={photo} alt="" className="h-full w-full object-cover" />
          </div>
        ) : (
          <div className="flex h-40 items-center justify-center bg-gradient-to-br from-fuel/20 via-fuel/5 to-transparent">
            <span
              className="flex size-16 items-center justify-center rounded-full border border-fuel/30 bg-fuel/10 text-2xl font-bold text-fuel"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {campaign.displayName.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {catInfo && (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
              <CategoryIcon categoryId={catInfo.id} className="size-3.5" />
              {catInfo.label}
            </span>
          )}
          <VerificationBadge
            status={campaign.verificationStatus}
            showUnverified
          />
        </div>

        <Link to={`/${campaign.slug}`}>
          <h3 className="text-lg font-semibold leading-snug text-card-foreground hover:text-fuel">
            {campaign.displayName}
          </h3>
        </Link>

        {campaign.location && (
          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-3.5" aria-hidden="true" />
            {campaign.location}
          </p>
        )}

        {campaign.bio && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {campaign.bio}
          </p>
        )}

        <div className="mt-4">
          {goal ? (
            <>
              <div className="mb-1 flex justify-between text-sm">
                <span>
                  <span className="font-semibold text-fuel">
                    {campaign.totalGallons}
                  </span>{" "}
                  of {goal} gallons
                </span>
                <span className="font-semibold text-fuel">{pct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-fuel"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-fuel">
                {campaign.totalGallons}
              </span>{" "}
              gallons received
            </p>
          )}
        </div>

        <Button
          className="mt-4 w-full bg-fuel font-semibold text-fuel-foreground hover:bg-fuel/90"
          asChild
        >
          <Link to={`/${campaign.slug}#give`}>Give</Link>
        </Button>
      </div>
    </article>
  );
}
