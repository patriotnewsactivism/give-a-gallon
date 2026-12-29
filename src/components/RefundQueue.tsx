import { useMutation, usePaginatedQuery } from "convex/react";
import { useState } from "react";
import type { Id } from "../../convex/_generated/dataModel";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "../../convex/_generated/api";

export function RefundQueue() {
  const [filter, setFilter] = useState<"open" | "approved" | "denied">("open");
  const { results: list, status, loadMore } = usePaginatedQuery(api.refunds.listForAdmin, { status: filter }, { initialNumItems: 25 });
  const review = useMutation(api.refunds.review);

  async function act(requestId: Id<"refundRequests">, decision: "approved" | "denied") {
    try {
      await review({ requestId, decision });
      toast.success(
        decision === "approved"
          ? "Request approved for manual follow-up"
          : "Request denied",
      );
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Could not update request",
      );
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">Refund requests</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Approving a request records the decision for a human follow-up. It
          does not issue a PayPal refund or change campaign totals.
        </p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter refund requests">
        {(["open", "approved", "denied"] as const).map(value => <Button key={value} size="sm" variant={filter === value ? "default" : "outline"} aria-pressed={filter === value} onClick={() => setFilter(value)} className="capitalize">{value}</Button>)}
      </div>
      {status === "LoadingFirstPage" ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : list.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/50 p-10 text-center text-sm text-muted-foreground">
          No refund requests.
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((r) => (
            <div
              key={r._id}
              className="rounded-xl border border-border/40 bg-card/40 p-4 space-y-2"
            >
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-sm">{r.creatorName}</span>
                {r.creatorSlug && (
                  <Link
                    to={"/" + r.creatorSlug}
                    className="text-xs text-fuel hover:underline"
                  >
                    /{r.creatorSlug}
                  </Link>
                )}
                <span className="text-xs capitalize text-muted-foreground">
                  {r.status}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Donation {r.donationId} · {r.gallons} gal · $
                {(r.amountCents / 100).toFixed(2)} · {r.donationStatus}
                {r.requesterEmail ? " · " + r.requesterEmail : ""}
              </p>
              <p className="text-sm whitespace-pre-wrap">{r.reason}</p>
              {r.status === "open" && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => act(r._id, "approved")}
                  >
                    Approve for follow-up
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() => act(r._id, "denied")}
                  >
                    Deny
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {(status === "CanLoadMore" || status === "LoadingMore") && <Button variant="outline" disabled={status === "LoadingMore"} onClick={() => loadMore(25)}>{status === "LoadingMore" ? "Loading…" : "Load more"}</Button>}
    </div>
  );
}
