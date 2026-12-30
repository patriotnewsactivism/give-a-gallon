import { Shield } from "lucide-react";
import { VERIFICATION_TIERS } from "@/lib/constants";

export function VerificationBadge({
  status,
  showUnverified = false,
}: {
  status?: string;
  showUnverified?: boolean;
}) {
  const key = (status ?? "unverified") as keyof typeof VERIFICATION_TIERS;
  const tier = VERIFICATION_TIERS[key] ?? VERIFICATION_TIERS.unverified;
  if (!showUnverified && (key === "unverified" || !status)) return null;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${tier.color} ${tier.bg}`}
    >
      <Shield className="size-3" aria-hidden="true" />
      {tier.label}
    </span>
  );
}
