import { useQuery } from "convex/react";
import { Fuel, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CampaignCard } from "@/components/CampaignCard";
import { NetworkBanner } from "@/components/NetworkBanner";
import { Input } from "@/components/ui/input";
import { CategoryIcon } from "@/lib/categoryIcons";
import { CATEGORIES, VERIFICATION_TIERS } from "@/lib/constants";
import { api } from "../../convex/_generated/api";

export function ExplorePage() {
  const creators = useQuery(api.creators.listActive, { limit: 100 });
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [activeVerification, setActiveVerification] = useState<string | null>(
    null,
  );
  const [showFilters, setShowFilters] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  const categoryParam = searchParams.get("category");
  const activeCategory = useMemo(() => {
    if (!categoryParam) return null;
    return CATEGORIES.some(c => c.id === categoryParam) ? categoryParam : null;
  }, [categoryParam]);

  useEffect(() => {
    if (activeCategory) setShowFilters(true);
  }, [activeCategory]);

  useEffect(() => {
    if (creators !== undefined) {
      setTimedOut(false);
      return;
    }
    const timer = window.setTimeout(() => setTimedOut(true), 8000);
    return () => window.clearTimeout(timer);
  }, [creators]);

  function setCategory(next: string | null) {
    const params = new URLSearchParams(searchParams);
    if (next) params.set("category", next);
    else params.delete("category");
    setSearchParams(params, { replace: true });
  }

  const filtered = (creators ?? []).filter(c => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      c.displayName.toLowerCase().includes(q) ||
      c.bio?.toLowerCase().includes(q) ||
      c.location?.toLowerCase().includes(q) ||
      c.category?.toLowerCase().includes(q);
    const matchesCategory = !activeCategory || c.category === activeCategory;
    const matchesVerification =
      !activeVerification ||
      (c.verificationStatus ?? "unverified") === activeVerification;
    return matchesSearch && matchesCategory && matchesVerification;
  });

  const categoryLabel = activeCategory
    ? CATEGORIES.find(c => c.id === activeCategory)?.label
    : null;

  return (
    <div className="min-h-screen">
      <div className="container py-8 sm:py-12">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <h1
            className="mb-2 text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            FIND A <span className="text-fuel">CAMPAIGN</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Activists, journalists, veterans, creators — real people, real
            causes. Fuel them.
          </p>
        </div>

        <div className="mx-auto mb-6 flex max-w-2xl gap-2">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name, cause, or location…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="border-border/50 bg-card pl-10"
              aria-label="Search campaigns"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowFilters(v => !v)}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm transition-colors ${showFilters ? "border-fuel/50 bg-fuel/10 text-fuel" : "border-border/50 text-muted-foreground hover:text-foreground"}`}
            aria-expanded={showFilters}
          >
            <SlidersHorizontal className="size-4" />
            <span className="hidden sm:inline">Filter</span>
          </button>
        </div>

        {showFilters && (
          <div className="mx-auto mb-8 max-w-4xl">
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setCategory(null)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${!activeCategory ? "bg-fuel text-fuel-foreground" : "border border-border/50 bg-card text-muted-foreground hover:text-foreground"}`}
              >
                All
              </button>
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setCategory(activeCategory === cat.id ? null : cat.id)
                  }
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${activeCategory === cat.id ? "bg-fuel text-fuel-foreground" : "border border-border/50 bg-card text-muted-foreground hover:text-foreground"}`}
                >
                  <CategoryIcon categoryId={cat.id} className="size-3.5" />
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setActiveVerification(null)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${!activeVerification ? "bg-foreground text-background" : "border border-border/50 bg-card text-muted-foreground hover:text-foreground"}`}
              >
                All Verification
              </button>
              {Object.entries(VERIFICATION_TIERS)
                .filter(([key]) => key !== "unverified")
                .map(([key, tier]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setActiveVerification(
                        activeVerification === key ? null : key,
                      )
                    }
                    className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors ${activeVerification === key ? `${tier.bg} ${tier.color} border border-current/40` : "border border-border/50 bg-card text-muted-foreground hover:text-foreground"}`}
                  >
                    {tier.label}
                  </button>
                ))}
            </div>
          </div>
        )}

        {creators && (
          <p className="mb-6 text-center text-sm text-muted-foreground">
            {filtered.length} campaign{filtered.length !== 1 ? "s" : ""}
            {categoryLabel ? ` in ${categoryLabel}` : ""}
          </p>
        )}

        {!creators && !timedOut ? (
          <div className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-xl border border-border/30 bg-card/30"
              />
            ))}
          </div>
        ) : !creators && timedOut ? (
          <div className="py-20 text-center">
            <Fuel className="mx-auto mb-4 size-12 text-muted-foreground/30" />
            <h3 className="mb-2 text-lg font-semibold">
              Campaigns are taking longer than expected
            </h3>
            <p className="mb-6 text-base text-muted-foreground">
              Please refresh the page or try again in a moment.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-lg bg-fuel px-4 py-2 text-sm font-medium text-fuel-foreground hover:bg-fuel/90"
            >
              Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <Fuel className="mx-auto mb-4 size-12 text-muted-foreground/30" />
            <h3 className="mb-2 text-lg font-semibold">
              {activeCategory
                ? `No ${categoryLabel ?? "matching"} campaigns yet`
                : search || activeVerification
                  ? "No campaigns found"
                  : "No campaigns yet"}
            </h3>
            <p className="mx-auto mb-6 max-w-md text-base text-muted-foreground">
              {activeCategory
                ? `There are no live campaigns in ${categoryLabel}. If this is your cause, start one and invite the first supporter.`
                : search || activeVerification
                  ? "Try adjusting your search or filter."
                  : "Be the first to create your page and start receiving gallons."}
            </p>
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-lg bg-fuel px-4 py-2 text-sm font-medium text-fuel-foreground hover:bg-fuel/90"
            >
              <Fuel className="size-4" />
              Start a Campaign
            </Link>
          </div>
        ) : (
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map(creator => (
              <CampaignCard key={creator._id} campaign={creator} />
            ))}
          </div>
        )}
      </div>
      <NetworkBanner />
    </div>
  );
}
