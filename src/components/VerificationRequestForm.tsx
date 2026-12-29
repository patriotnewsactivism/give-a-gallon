import { useMutation, useQuery } from "convex/react";
import { BadgeCheck, Loader2, Shield } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useUploadFile } from "@/hooks/useUploadFile";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

const TIERS = [
  { id: "community", label: "Community Verified" },
  { id: "journalist", label: "Journalist Verified" },
  { id: "organization", label: "Organization Verified" },
  { id: "platform", label: "Platform Verified" },
] as const;

type TierId = (typeof TIERS)[number]["id"];

export function VerificationRequestForm() {
  const mine = useQuery((api as any).verification.getMine);
  const submit = useMutation((api as any).verification.submit);
  const uploadFile = useUploadFile();

  const [tier, setTier] = useState<TierId>("community");
  const [details, setDetails] = useState("");
  const [files, setFiles] = useState<Id<"_storage">[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  if (mine === undefined) {
    return (
      <div className="rounded-xl border border-border/50 bg-card/40 p-4 text-sm text-muted-foreground">
        Loading verification status…
      </div>
    );
  }

  if (!mine || !mine.creatorId) {
    return null;
  }

  const request = mine.request;
  const pending = request?.status === "pending";

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;
    if (files.length + selected.length > 3) {
      toast.error("You can attach up to 3 files");
      return;
    }
    setUploading(true);
    try {
      const uploaded: Id<"_storage">[] = [];
      for (const file of selected) {
        if (file.size > 5 * 1024 * 1024) {
          throw new Error("Each file must be 5 MB or smaller");
        }
        uploaded.push(await uploadFile(file));
      }
      setFiles(prev => [...prev, ...uploaded]);
      toast.success("Evidence attached");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function onSubmit() {
    setSaving(true);
    try {
      await submit({
        requestedTier: tier,
        details,
        evidenceStorageIds: files.length > 0 ? files : undefined,
      });
      setDetails("");
      setFiles([]);
      toast.success("Verification request submitted");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit request",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-border/50 bg-card/40 p-5 space-y-3">
      <h2 className="text-sm font-semibold flex items-center gap-2">
        <Shield className="size-4 text-fuel" />
        Request verification
      </h2>
      <p className="text-xs text-muted-foreground leading-relaxed">
        Tell us who you are and attach credentials or organization details.
        Evidence stays private to you and Give-A-Gallon admins. Questions?{" "}
        <a
          href="mailto:support@giveagallon.org"
          className="text-fuel underline underline-offset-2"
        >
          support@giveagallon.org
        </a>
        .
      </p>
      <p className="text-xs text-muted-foreground">
        Current badge:{" "}
        <span className="text-foreground font-medium">
          {mine.verificationStatus ?? "unverified"}
        </span>
      </p>

      {request && (
        <div className="rounded-lg border border-border/40 bg-background/60 p-3 text-sm space-y-1">
          <div className="flex items-center gap-2 font-medium">
            <BadgeCheck className="size-4 text-fuel" />
            Request {request.status}
          </div>
          <p className="text-xs text-muted-foreground">
            Requested tier: {request.requestedTier}
          </p>
          {request.reviewNote && (
            <p className="text-xs text-muted-foreground">
              Review note: {request.reviewNote}
            </p>
          )}
        </div>
      )}

      {!pending && (
        <div className="space-y-3">
          <label className="block text-xs font-medium text-muted-foreground">
            Requested badge
            <select
              value={tier}
              onChange={e => setTier(e.target.value as TierId)}
              className="mt-1 w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm text-foreground"
            >
              {TIERS.map(item => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <Textarea
            value={details}
            onChange={e => setDetails(e.target.value)}
            placeholder="Describe your journalist credentials, organization, or other evidence…"
            rows={4}
            maxLength={2000}
            className="resize-none bg-background border-border/50 text-sm"
          />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border/50 bg-background px-3 py-1.5 text-xs text-muted-foreground">
            {uploading ? <Loader2 className="size-3.5 animate-spin" /> : null}
            {uploading
              ? "Uploading…"
              : `Attach evidence (optional, ${files.length}/3)`}
            <input
              type="file"
              accept="image/*,application/pdf"
              multiple
              className="hidden"
              onChange={onFiles}
              disabled={uploading}
            />
          </label>
          <Button
            type="button"
            size="sm"
            className="bg-fuel text-fuel-foreground hover:bg-fuel/90"
            disabled={saving || uploading || details.trim().length < 20}
            onClick={onSubmit}
          >
            {saving ? (
              <Loader2 className="size-3.5 mr-1.5 animate-spin" />
            ) : null}
            Submit verification request
          </Button>
        </div>
      )}
    </section>
  );
}
