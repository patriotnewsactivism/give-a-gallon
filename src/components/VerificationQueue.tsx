import { useMutation, useQuery } from "convex/react";
import { Shield } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "../../convex/_generated/api";

export function VerificationQueue() {
  const rows = useQuery((api as any).verification.listForAdmin);
  const review = useMutation((api as any).verification.review);
  const [notes, setNotes] = useState<Record<string, string>>({});

  async function act(
    requestId: string,
    decision: "approved" | "rejected" | "revoked",
  ) {
    try {
      await review({
        requestId,
        decision,
        reviewNote: notes[requestId]?.trim() || undefined,
      });
      toast.success(`Request ${decision}`);
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Could not update request",
      );
    }
  }

  const list = Array.isArray(rows) ? rows : [];
  const pending = list.filter((r: any) => r.status === "pending").length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Shield className="size-4 text-fuel" />
          Verification requests
        </h2>
        <span className="text-xs text-muted-foreground">
          {pending} pending · {list.length} total
        </span>
      </div>
      {rows === undefined ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : list.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/50 p-10 text-center text-sm text-muted-foreground">
          No verification requests yet.
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((r: any) => (
            <div
              key={r._id}
              className="rounded-xl border border-border/40 bg-card/40 p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm">
                      {r.creatorName}
                    </span>
                    {r.creatorSlug && (
                      <Link
                        to={`/${r.creatorSlug}`}
                        className="text-xs text-fuel hover:underline"
                      >
                        /{r.creatorSlug}
                      </Link>
                    )}
                    <span className="text-xs px-2 py-0.5 rounded-full bg-fuel/10 text-fuel">
                      {r.requestedTier}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full border border-border/40 capitalize text-muted-foreground">
                      {r.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Current badge: {r.currentTier}
                  </p>
                </div>
              </div>
              <p className="text-sm whitespace-pre-wrap">{r.details}</p>
              {Array.isArray(r.evidence) && r.evidence.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {r.evidence.map((item: any) => (
                    <a
                      key={item.storageId}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-fuel underline"
                    >
                      View evidence
                    </a>
                  ))}
                </div>
              )}
              {r.reviewNote && (
                <p className="text-xs text-muted-foreground">
                  Note: {r.reviewNote}
                </p>
              )}
              <input
                value={notes[r._id] ?? ""}
                onChange={e =>
                  setNotes(prev => ({ ...prev, [r._id]: e.target.value }))
                }
                placeholder="Reason shown to the creator (optional)"
                className="w-full rounded-lg border border-border/50 bg-background px-3 py-1.5 text-xs"
              />
              <div className="flex flex-wrap gap-2">
                {r.status === "pending" && (
                  <>
                    <Button
                      size="sm"
                      className="h-7 text-xs bg-fuel text-fuel-foreground"
                      onClick={() => act(r._id, "approved")}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={() => act(r._id, "rejected")}
                    >
                      Reject
                    </Button>
                  </>
                )}
                {r.status === "approved" && (
                  <Button
                    size="sm"
                    variant="destructive"
                    className="h-7 text-xs"
                    onClick={() => act(r._id, "revoked")}
                  >
                    Revoke
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
