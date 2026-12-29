import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api } from "../../convex/_generated/api";

export function RefundRequestButton({ donationId }: { donationId: string }) {
  const request = useMutation((api as any).refunds.request);
  const mine = useQuery((api as any).refunds.listMine);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  const existing = Array.isArray(mine)
    ? mine.find((row: any) => row.donationId === donationId)
    : undefined;

  if (existing) {
    return (
      <span className="text-xs text-muted-foreground capitalize">
        Refund review: {existing.status}
      </span>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs text-muted-foreground hover:text-fuel"
      >
        Request refund review
      </button>
    );
  }

  return (
    <div className="w-full basis-full space-y-2 pt-2">
      <p className="text-xs text-muted-foreground leading-relaxed">
        Donations are generally non-refundable. A request is reviewed by a
        person and does not guarantee a refund. Contact{" "}
        <a
          href="mailto:support@giveagallon.org"
          className="text-fuel underline underline-offset-2"
        >
          support@giveagallon.org
        </a>{" "}
        for unauthorized charges.
      </p>
      <Textarea
        value={reason}
        onChange={e => setReason(e.target.value)}
        placeholder="Why are you requesting a review?"
        rows={3}
        maxLength={1000}
        className="resize-none bg-background border-border/50 text-sm"
      />
      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          disabled={saving || reason.trim().length < 10}
          onClick={async () => {
            setSaving(true);
            try {
              await request({ donationId, reason });
              toast.success("Refund review request submitted");
              setOpen(false);
              setReason("");
            } catch (err: unknown) {
              toast.error(
                err instanceof Error ? err.message : "Could not submit request",
              );
            } finally {
              setSaving(false);
            }
          }}
        >
          Submit request
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setOpen(false)}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
