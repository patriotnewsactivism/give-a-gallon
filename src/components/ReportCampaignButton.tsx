import { useMutation } from "convex/react";
import { Flag, Loader2, X } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";

const REPORT_REASONS = [
  { id: "fraud", label: "Suspected fraud or scam" },
  { id: "impersonation", label: "Impersonation" },
  { id: "abuse", label: "Harassment or abusive content" },
  { id: "spam", label: "Spam or misleading links" },
  { id: "other", label: "Other policy violation" },
] as const;

export function ReportCampaignButton({
  creatorId,
  creatorName,
}: {
  creatorId: Id<"creators">;
  creatorName: string;
}) {
  const submitReport = useMutation(api.reports.submit);
  const fieldId = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>("fraud");
  const [details, setDetails] = useState("");
  const [reporterEmail, setReporterEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await submitReport({
        creatorId,
        targetType: "campaign",
        reason,
        details: details.trim() || undefined,
        reporterEmail: reporterEmail.trim() || undefined,
      });
      toast.success(
        "Report submitted. Our moderation team will review this campaign.",
      );
      setDetails("");
      setReporterEmail("");
      setOpen(false);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not submit report — please email support@giveagallon.org.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition-colors"
      >
        <Flag className="size-3.5" />
        Report this campaign
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-destructive/30 bg-card/60 p-4 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold flex items-center gap-1.5">
          <Flag className="size-4 text-destructive" />
          Report {creatorName}
        </span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          disabled={submitting}
          aria-label="Close report form"
          className="rounded p-1 text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={`${fieldId}-reason`}
          className="text-xs font-medium text-muted-foreground"
        >
          Reason
        </label>
        <select
          id={`${fieldId}-reason`}
          disabled={submitting}
          value={reason}
          onChange={e => setReason(e.target.value)}
          className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm text-foreground"
        >
          {REPORT_REASONS.map(r => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={`${fieldId}-details`}
          className="text-xs font-medium text-muted-foreground"
        >
          Details (optional)
        </label>
        <Textarea
          id={`${fieldId}-details`}
          disabled={submitting}
          value={details}
          onChange={e => setDetails(e.target.value)}
          placeholder="Describe what looks fraudulent, impersonated, or abusive…"
          rows={3}
          maxLength={1000}
          className="resize-none bg-background border-border/50 text-sm"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={`${fieldId}-email`}
          className="text-xs font-medium text-muted-foreground"
        >
          Your email (optional, kept private)
        </label>
        <Input
          id={`${fieldId}-email`}
          disabled={submitting}
          type="email"
          value={reporterEmail}
          onChange={e => setReporterEmail(e.target.value)}
          placeholder="you@example.com"
          className="bg-background border-border/50 text-sm"
        />
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          Your email is only visible to Give-A-Gallon moderators and is never
          shared with the campaign organizer. You can also reach{" "}
          <a
            href="mailto:support@giveagallon.org"
            className="text-fuel underline underline-offset-2"
          >
            support@giveagallon.org
          </a>
          .
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="submit"
          size="sm"
          variant="destructive"
          disabled={submitting}
          className="gap-1.5"
        >
          {submitting ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Flag className="size-3.5" />
          )}
          Submit Report
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setOpen(false)}
          disabled={submitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
