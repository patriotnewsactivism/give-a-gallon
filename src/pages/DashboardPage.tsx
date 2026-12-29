import { useAction, useMutation, useQuery } from "convex/react";
import {
  AlertCircle,
  ArrowDownToLine,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  Fuel,
  Heart,
  ImagePlus,
  Loader2,
  MessageSquare,
  Pencil,
  Plus,
  QrCode,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { CampaignQrCode } from "@/components/CampaignQrCode";
import { FuelGauge } from "@/components/FuelGauge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useUploadFile } from "@/hooks/useUploadFile";
import { GALLON_PRICE, PAYOUT_TIMING_COPY } from "@/lib/constants";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

export function DashboardPage() {
  const creator = useQuery(api.creators.getMine);
  const donations = useQuery(
    api.donations.listForCreator,
    creator ? { creatorId: creator._id, limit: 50 } : "skip",
  );

  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const connect = searchParams.get("connect");
    if (connect === "complete") {
      toast.success("PayPal account connected! You can now receive payouts.");
      setSearchParams({});
    } else if (connect === "refresh") {
      toast.info("Onboarding expired — click 'Connect PayPal' to restart.");
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  // If no creator profile yet, show setup prompt
  if (creator === null) {
    return <SetupPrompt />;
  }

  if (creator === undefined) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="grid sm:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-28 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const profileUrl = `${window.location.origin}/${creator.slug}`;

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1
            className="text-2xl font-bold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            YOUR TANK
          </h1>
          <p className="text-sm text-muted-foreground">
            Track your gallons and supporters
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              navigator.clipboard.writeText(profileUrl);
              toast.success("Profile link copied!");
            }}
          >
            <Copy className="size-3.5 mr-1" />
            Copy Link
          </Button>
          <Button
            size="sm"
            className="bg-fuel text-fuel-foreground hover:bg-fuel/90"
            asChild
          >
            <Link to={`/${creator.slug}`} target="_blank">
              <ExternalLink className="size-3.5 mr-1" />
              View Page
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard
          icon={<Fuel className="size-5" />}
          label="Total Gallons"
          value={creator.totalGallons.toString()}
          accent
        />
        <StatCard
          icon={<TrendingUp className="size-5" />}
          label="Total Raised"
          value={`$${(creator.totalAmountCents / 100).toFixed(2)}`}
        />
        <StatCard
          icon={<Users className="size-5" />}
          label="Supporters"
          value={creator.totalDonations.toString()}
        />
      </div>

      {/* Fuel gauge */}
      {creator.goal && creator.goal > 0 ? (
        <div className="p-6 rounded-xl border border-border/50 bg-card/50 flex flex-col sm:flex-row items-center sm:justify-center gap-6">
          <FuelGauge
            value={creator.totalGallons}
            goal={creator.goal}
            size={240}
          />
          <div className="text-center sm:text-left">
            <div className="text-sm font-medium">Goal progress</div>
            <div
              className="text-2xl font-bold text-fuel"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ${(creator.totalGallons * GALLON_PRICE).toFixed(2)}
            </div>
            <div className="text-xs text-muted-foreground">
              of ${(creator.goal * GALLON_PRICE).toFixed(2)} goal
            </div>
          </div>
        </div>
      ) : (
        <Link
          to="/settings"
          className="block p-4 rounded-xl border border-dashed border-fuel/30 bg-fuel/[0.02] text-center text-sm text-muted-foreground hover:bg-fuel/[0.04] transition-colors"
        >
          Set a gallon goal to light up your fuel gauge →
        </Link>
      )}

      {/* Post update */}
      <PostUpdatePanel creatorId={creator._id} />

      {/* Payout panel */}
      <PayoutPanel creator={creator} />

      {/* Share your link, embed widget, and QR code */}
      <DashboardSharePanel
        profileUrl={profileUrl}
        slug={creator.slug}
        displayName={creator.displayName}
      />

      {/* Recent donations */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Recent Supporters</h2>
        {!donations || donations.length === 0 ? (
          <div className="text-center py-10 rounded-xl border border-dashed border-border/50">
            <Fuel className="size-8 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              No donations yet. Share your link to start receiving gallons!
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {donations.map((d: any) => (
              <div
                key={d._id}
                className="flex items-start gap-3 p-3 rounded-lg border border-border/30 bg-card/30"
              >
                <div className="size-8 rounded-full bg-fuel/10 flex items-center justify-center shrink-0">
                  <Fuel className="size-3.5 text-fuel" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{d.donorName}</span>
                    <span className="text-sm text-fuel font-semibold">
                      +{d.gallons} gal
                    </span>
                  </div>
                  {d.message && (
                    <p className="text-xs text-muted-foreground mt-0.5 flex items-start gap-1">
                      <MessageSquare className="size-3 mt-0.5 shrink-0" />
                      {d.message}
                    </p>
                  )}
                  <div className="text-xs text-muted-foreground/60 mt-0.5">
                    ${(d.amountCents / 100).toFixed(2)} · {timeAgo(d.createdAt)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SetupPrompt() {
  return (
    <div className="p-6 flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md">
        <div className="size-16 rounded-full bg-fuel/10 mx-auto mb-6 flex items-center justify-center">
          <Fuel className="size-8 text-fuel" />
        </div>
        <h2
          className="text-2xl font-bold mb-3"
          style={{ fontFamily: "var(--font-display)" }}
        >
          SET UP YOUR PAGE
        </h2>
        <p className="text-muted-foreground mb-6">
          Create your activist profile to start receiving gallons from
          supporters.
        </p>
        <Button
          className="bg-fuel text-fuel-foreground hover:bg-fuel/90"
          asChild
        >
          <Link to="/settings">Create Your Profile</Link>
        </Button>
      </div>
    </div>
  );
}

function PostUpdatePanel({ creatorId }: { creatorId: Id<"creators"> }) {
  const postUpdate = useMutation(api.updates.create);
  const editUpdate = useMutation(api.updates.update);
  const removeUpdate = useMutation(api.updates.remove);
  const updates = useQuery(api.updates.listForCreator, { creatorId, limit: 10 });
  const uploadFile = useUploadFile();

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<Id<"updates"> | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [impactTag, setImpactTag] = useState("");
  const [imageStorageId, setImageStorageId] = useState<Id<"_storage"> | null>(
    null,
  );
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [clearImage, setClearImage] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<Id<"updates"> | null>(null);

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setBody("");
    setImpactTag("");
    setImageStorageId(null);
    setImagePreview(null);
    setClearImage(false);
    setOpen(false);
  }

  function startEdit(u: {
    _id: Id<"updates">;
    title: string;
    body: string;
    impactTag?: string;
    imageUrl?: string;
  }) {
    setEditingId(u._id);
    setTitle(u.title);
    setBody(u.body);
    setImpactTag(u.impactTag ?? "");
    setImageStorageId(null);
    setImagePreview(u.imageUrl ?? null);
    setClearImage(false);
    setOpen(true);
  }

  async function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller");
      return;
    }
    setUploading(true);
    try {
      const storageId = await uploadFile(file);
      setImageStorageId(storageId);
      setImagePreview(URL.createObjectURL(file));
      setClearImage(false);
      toast.success("Image attached");
    } catch {
      toast.error("Failed to upload image");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit() {
    if (saving || uploading || !title.trim() || !body.trim()) return;
    setSaving(true);
    try {
      if (editingId) {
        await editUpdate({
          id: editingId,
          title: title.trim(),
          body: body.trim(),
          impactTag: impactTag.trim() || undefined,
          imageStorageId: imageStorageId ?? undefined,
          clearImage: clearImage || undefined,
        });
        toast.success("Update saved!");
      } else {
        await postUpdate({
          title: title.trim(),
          body: body.trim(),
          impactTag: impactTag.trim() || undefined,
          imageStorageId: imageStorageId ?? undefined,
        });
        toast.success("Update posted!");
      }
      resetForm();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to save update";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: Id<"updates">) {
    if (!confirm("Delete this campaign update? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      await removeUpdate({ id });
      toast.success("Update deleted");
      if (editingId === id) resetForm();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to delete update";
      toast.error(msg);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-3">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full flex items-center gap-2 p-4 rounded-xl border border-dashed border-border/50 text-muted-foreground hover:border-fuel/40 hover:text-foreground hover:bg-fuel/[0.02] transition-all text-sm"
        >
          <Plus className="size-4 text-fuel" />
          Post a campaign update…
        </button>
      ) : (
        <div className="p-5 rounded-xl border border-fuel/20 bg-card/50 space-y-3">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            {editingId ? (
              <Pencil className="size-4 text-fuel" />
            ) : (
              <Plus className="size-4 text-fuel" />
            )}
            {editingId ? "Edit Update" : "New Update"}
          </h3>
          <Input
            placeholder="Update title (e.g. 'Records filed!')"
            value={title}
            maxLength={200}
            disabled={saving || uploading}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-background border-border/50 text-sm"
          />
          <Textarea
            placeholder="Tell supporters what happened. Be specific — what did the fuel make possible?"
            value={body}
            maxLength={5000}
            disabled={saving || uploading}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            className="bg-background border-border/50 text-sm resize-none"
          />
          <Input
            placeholder="Impact tag (optional — e.g. 'Records request filed', 'Case won')"
            value={impactTag}
            maxLength={100}
            disabled={saving || uploading}
            onChange={(e) => setImpactTag(e.target.value)}
            className="bg-background border-border/50 text-sm"
          />
          <div className="space-y-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border/50 bg-background px-3 py-1.5 text-xs text-muted-foreground hover:border-fuel/40 hover:text-foreground transition-colors">
              {uploading ? (
                <Loader2 className="size-3.5 animate-spin text-fuel" />
              ) : (
                <ImagePlus className="size-3.5 text-fuel" />
              )}
              {uploading
                ? "Uploading photo…"
                : imagePreview
                  ? "Replace photo"
                  : "Attach photo or receipt (optional)"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageSelect}
                disabled={uploading || saving}
              />
            </label>
            {imagePreview && (
              <div className="relative inline-block">
                <img
                  src={imagePreview}
                  alt="Update attachment preview"
                  className="max-h-36 rounded-lg border border-border/50 object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImageStorageId(null);
                    setImagePreview(null);
                    setClearImage(true);
                  }}
                  disabled={uploading || saving}
                  aria-label="Remove attached image"
                  className="absolute -top-2 -right-2 rounded-full bg-background border border-border p-1 text-muted-foreground hover:text-destructive"
                >
                  <X className="size-3" />
                </button>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              className="bg-fuel text-fuel-foreground hover:bg-fuel/90"
              onClick={handleSubmit}
              disabled={saving || uploading || !title.trim() || !body.trim()}
            >
              {saving ? (
                <Loader2 className="size-3.5 mr-1.5 animate-spin" />
              ) : (
                <Plus className="size-3.5 mr-1.5" />
              )}
              {editingId ? "Save Changes" : "Post Update"}
            </Button>
            <Button size="sm" variant="ghost" onClick={resetForm} disabled={saving || uploading}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {updates && updates.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Recent Updates ({updates.length})
          </div>
          {updates.map((u) => (
            <div
              key={u._id}
              className="rounded-xl border border-border/40 bg-card/30 p-3 flex items-start justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold truncate">
                    {u.title}
                  </span>
                  {u.impactTag && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-fuel/10 text-fuel">
                      {u.impactTag}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {u.body}
                </p>
                {u.imageUrl && (
                  <img
                    src={u.imageUrl}
                    alt={u.title}
                    className="mt-2 max-h-24 rounded-md border border-border/40 object-cover"
                  />
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(u)}
                  disabled={saving || uploading}
                  aria-label="Edit update"
                  className="rounded p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted/40"
                >
                  <Pencil className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(u._id)}
                  disabled={saving || uploading || deletingId !== null}
                  aria-label="Delete update"
                  className="rounded p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                >
                  {deletingId === u._id ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="size-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PayoutPanel({ creator }: { creator: any }) {
  const startOnboarding = useAction(api.paypalConnect.startOnboarding);
  const getBalance = useAction(api.paypalConnect.getBalance);
  const requestPayout = useAction(api.paypalConnect.requestPayout);
  const reconcilePayout = useAction(api.paypalConnect.reconcileMyPayout);

  const [loading, setLoading] = useState(false);
  const [paypalEmailInput, setPaypalEmailInput] = useState("");
  const [payoutResult, setPayoutResult] = useState<{
    payoutId: string;
    feeCents: number;
    netCents: number;
    method: string;
    pending?: boolean;
  } | null>(null);
  const [balance, setBalance] = useState<{
    creditCents?: number;
    availableCents: number;
    pendingCents: number;
    accountStatus: string;
  } | null>(null);

  const status = creator.stripeAccountStatus ?? "not_connected";

  useEffect(() => {
    if (status === "active") {
      getBalance()
        .then(async next => {
          setBalance(next);
          if ((next.pendingCents ?? 0) > 0) {
            await reconcilePayout();
            setBalance(await getBalance());
          }
        })
        .catch(console.error);
    }
  }, [status, getBalance, reconcilePayout]);

  async function handleConnect() {
    if (!paypalEmailInput.trim()) {
      toast.error("Please enter a valid PayPal email address");
      return;
    }
    setLoading(true);
    try {
      await startOnboarding({ paypalEmail: paypalEmailInput.trim() });
      toast.success("PayPal account connected successfully!");
    } catch (e: any) {
      toast.error(e.message ?? "Failed to start onboarding");
    } finally {
      setLoading(false);
    }
  }

  async function handlePayout(instant: boolean) {
    const creditCents = balance?.creditCents ?? balance?.availableCents ?? 0;
    if (!balance || creditCents < 100) {
      toast.error("No available balance to pay out");
      return;
    }
    setLoading(true);
    setPayoutResult(null);
    try {
      const result = await requestPayout({
        amountCents: creditCents,
        instant,
      });
      setPayoutResult(result);
      if (result.pending) {
        toast.message(
          `Payout of $${(result.netCents / 100).toFixed(2)} is pending at PayPal.`,
        );
      } else {
        toast.success(
          `Payout of $${(result.netCents / 100).toFixed(2)} sent to your PayPal balance.`,
        );
      }
      const updated = await getBalance();
      setBalance(updated);
    } catch (e: any) {
      toast.error(e.message ?? "Payout failed");
    } finally {
      setLoading(false);
    }
  }

  // ── Not connected yet ──
  if (status === "not_connected") {
    return (
      <div className="rounded-xl border border-fuel/30 bg-fuel/[0.04] overflow-hidden">
        {/* Instant payout hero banner */}
        <div className="bg-gradient-to-r from-fuel/20 to-fuel/5 px-5 py-4 border-b border-fuel/20">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="size-4 text-fuel fill-fuel" />
            <span className="text-xs font-black tracking-widest text-fuel uppercase">
              PayPal balance payouts
            </span>
          </div>
          <p className="text-sm font-semibold">
            Payouts unlock once you're verified.
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Payouts go to your PayPal balance after you are verified.
          </p>
        </div>
        <div className="p-5">
          <h3 className="font-semibold mb-3">Connect PayPal to Get Paid</h3>
          <ul className="space-y-1.5 mb-4">
            {[
              {
                icon: "⚡",
                text: "Payouts are sent to the PayPal email you save here",
              },
              {
                icon: "🏦",
                text: "If you later use PayPal Instant Transfer, PayPal charges 1.75% personal or 1.50% business. Standard transfers are free.",
              },
              {
                icon: "🔒",
                text: "Quick KYC — name, DOB, SSN last-4, debit card",
              },
              {
                icon: "💸",
                text: "Donations are captured to Give A Gallon's PayPal account, then paid out",
              },
            ].map(item => (
              <li
                key={item.text}
                className="flex items-start gap-2 text-xs text-muted-foreground"
              >
                <span className="shrink-0 mt-px">{item.icon}</span>
                {item.text}
              </li>
            ))}
          </ul>
          <div className="space-y-1.5 mb-4">
            <label
              htmlFor="paypal-email"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              PayPal Email Address
            </label>
            <Input
              id="paypal-email"
              type="email"
              placeholder="your-paypal-email@example.com"
              value={paypalEmailInput}
              onChange={e => setPaypalEmailInput(e.target.value)}
              className="bg-card text-sm"
              required
            />
          </div>
          <Button
            className="w-full bg-fuel text-fuel-foreground hover:bg-fuel/90 font-bold"
            onClick={handleConnect}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="size-4 mr-2 animate-spin" />
            ) : (
              <Zap className="size-4 mr-2" />
            )}
            Connect PayPal — Start Getting Paid
          </Button>
        </div>
      </div>
    );
  }

  // ── Pending KYC ──
  if (status === "pending") {
    return (
      <div className="p-5 rounded-xl border border-yellow-500/20 bg-yellow-500/[0.04]">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-yellow-500/10 p-2.5 shrink-0">
            <Clock className="size-5 text-yellow-500" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold mb-1">Almost There — Finish Setup</h3>
            <p className="text-sm text-muted-foreground mb-1">
              Save a PayPal email to receive payouts.
            </p>
            <p className="text-xs text-fuel font-medium mb-4">
              Payouts unlock once you're verified.
            </p>
            <Button
              variant="outline"
              className="border-yellow-500/30 text-yellow-600 hover:bg-yellow-500/10"
              onClick={handleConnect}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="size-4 mr-2 animate-spin" />
              ) : (
                <ArrowDownToLine className="size-4 mr-2" />
              )}
              Resume Onboarding
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Restricted ──
  if (status === "restricted") {
    return (
      <div className="p-5 rounded-xl border border-red-500/20 bg-red-500/[0.04]">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-red-500/10 p-2.5 shrink-0">
            <AlertCircle className="size-5 text-red-500" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold mb-1">Action Required</h3>
            <p className="text-sm text-muted-foreground mb-4">
              PayPal needs more information before enabling payouts on your
              account.
            </p>
            <Button
              variant="outline"
              className="border-red-500/30 text-red-600 hover:bg-red-500/10"
              onClick={handleConnect}
              disabled={loading}
            >
              {loading && <Loader2 className="size-4 mr-2 animate-spin" />}
              Resolve with PayPal
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Active — full payout UI ──
  const creditCents = balance?.creditCents ?? balance?.availableCents ?? 0;
  const netCents = balance?.creditCents
    ? (balance.availableCents ?? 0)
    : Math.max(0, creditCents - 25);
  const pending = balance?.pendingCents ?? 0;
  const verified =
    creator.verificationStatus === "community" ||
    creator.verificationStatus === "journalist" ||
    creator.verificationStatus === "organization" ||
    creator.verificationStatus === "platform";
  const canPayout = verified && creditCents >= 100 && pending === 0;

  return (
    <div className="rounded-xl border border-fuel/20 bg-fuel/[0.03] overflow-hidden">
      {/* Balance header */}
      <div className="px-5 pt-4 pb-3 border-b border-border/30">
        <div className="flex items-center gap-2 mb-3">
          <div className="rounded-xl bg-fuel/10 p-2 shrink-0">
            <Wallet className="size-4 text-fuel" />
          </div>
          <h3 className="font-semibold">Your Balance</h3>
          <span className="ml-auto flex items-center gap-1 text-xs text-fuel font-medium">
            <CheckCircle2 className="size-3.5" /> Connected
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-fuel/20 bg-fuel/[0.08] p-3 text-center">
            <div
              className="text-2xl font-bold text-fuel"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ${(creditCents / 100).toFixed(2)}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">
              Credit available
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              ${(netCents / 100).toFixed(2)} after the $0.25 payout fee
            </div>
          </div>
          <div className="rounded-lg border border-border/50 bg-card/50 p-3 text-center">
            <div
              className="text-2xl font-bold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ${(pending / 100).toFixed(2)}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">Pending</div>
          </div>
        </div>
      </div>

      <div className="p-4">
        <p className="text-xs text-muted-foreground mb-3">
          {PAYOUT_TIMING_COPY} Payouts go to your PayPal balance after a $0.25
          PayPal Payouts fee for that payout. If you later use PayPal Instant
          Transfer, PayPal charges 1.75% for personal accounts (minimum $0.25,
          maximum $25) or 1.50% for business accounts (minimum $0.50). Standard
          transfers are free.
        </p>
        <Button
          className="w-full bg-fuel text-fuel-foreground hover:bg-fuel/90 font-bold"
          onClick={() => handlePayout(false)}
          disabled={!canPayout || loading}
        >
          {loading ? (
            <Loader2 className="size-4 mr-1.5 animate-spin" />
          ) : (
            <ArrowDownToLine className="size-4 mr-1.5" />
          )}
          {canPayout
            ? `Send $${(netCents / 100).toFixed(2)} to PayPal`
            : "Send payout to PayPal"}
        </Button>

        {!canPayout && creditCents === 0 && pending === 0 && (
          <p className="text-xs text-muted-foreground text-center mt-2">
            No available balance. A completed donation is available as soon as
            PayPal capture completes.
          </p>
        )}
        {!verified && (
          <p className="text-xs text-yellow-500 text-center mt-2">
            Payouts unlock once you're verified.
          </p>
        )}
        {verified && pending === 0 && !canPayout && creditCents > 0 && (
          <p className="text-xs text-yellow-500 text-center mt-2">
            Minimum payout is $1.00 — you're almost there.
          </p>
        )}
      </div>

      {/* Post-payout confirmation */}
      {payoutResult && (
        <div className="mx-4 mb-4 rounded-lg border border-border/50 bg-card/50 p-3 text-xs text-muted-foreground">
          {payoutResult.pending ? (
            <>
              <strong>${(payoutResult.netCents / 100).toFixed(2)}</strong> is
              pending at PayPal. This stays pending until PayPal reports
              success.
            </>
          ) : (
            <>
              <strong>${(payoutResult.netCents / 100).toFixed(2)}</strong> was
              sent to your PayPal balance after the $0.25 PayPal Payouts fee.
            </>
          )}
          <div className="text-muted-foreground/60 mt-0.5">
            Payout ID: {payoutResult.payoutId}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`p-4 rounded-xl border ${accent ? "border-fuel/20 bg-fuel/[0.03]" : "border-border/50 bg-card/50"}`}
    >
      <div className={`mb-2 ${accent ? "text-fuel" : "text-muted-foreground"}`}>
        {icon}
      </div>
      <div
        className={`text-2xl font-bold ${accent ? "text-fuel" : ""}`}
        style={{ fontFamily: "var(--font-display)" }}
      >
        {value}
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function timeAgo(ts: number) {
  const seconds = Math.floor((Date.now() - ts) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

function DashboardSharePanel({
  profileUrl,
  slug,
  displayName,
}: {
  profileUrl: string;
  slug: string;
  displayName: string;
}) {
  const [tab, setTab] = useState<"link" | "embed" | "qr">("link");
  const embedUrl = `${window.location.origin}/embed/${slug}`;
  const embedCode = `<iframe src="${embedUrl}" title="${displayName.replace(/"/g, "&quot;")} — Give-A-Gallon" width="100%" height="360" style="max-width:420px;border:0;border-radius:16px;overflow:hidden;" loading="lazy"></iframe>`;

  return (
    <div className="p-4 rounded-xl border border-fuel/20 bg-fuel/[0.03] space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Heart className="size-4 text-fuel" />
          Share, embed &amp; QR code
        </h3>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant={tab === "link" ? "default" : "outline"}
            size="sm"
            className="h-7 text-xs"
            onClick={() => setTab("link")}
          >
            Link
          </Button>
          <Button
            type="button"
            variant={tab === "embed" ? "default" : "outline"}
            size="sm"
            className="h-7 text-xs gap-1"
            onClick={() => setTab("embed")}
          >
            <Code2 className="size-3" /> Embed
          </Button>
          <Button
            type="button"
            variant={tab === "qr" ? "default" : "outline"}
            size="sm"
            className="h-7 text-xs gap-1"
            onClick={() => setTab("qr")}
          >
            <QrCode className="size-3" /> QR
          </Button>
        </div>
      </div>

      {tab === "link" && (
        <div className="flex items-center gap-2">
          <code className="flex-1 text-sm bg-background px-3 py-2 rounded-lg border border-border/50 text-fuel truncate">
            {profileUrl}
          </code>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              navigator.clipboard.writeText(profileUrl);
              toast.success("Copied!");
            }}
          >
            <Copy className="size-3.5" />
          </Button>
        </div>
      )}

      {tab === "embed" && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            Paste this HTML into any article or website to embed your live
            Give-A-Gallon fuel gauge.
          </p>
          <code className="block text-xs bg-background px-3 py-2 rounded-lg border border-border/50 text-muted-foreground break-all">
            {embedCode}
          </code>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 text-xs"
            onClick={() => {
              navigator.clipboard.writeText(embedCode);
              toast.success("Embed code copied!");
            }}
          >
            <Copy className="size-3.5" /> Copy embed code
          </Button>
        </div>
      )}

      {tab === "qr" && (
        <div className="flex flex-col items-center py-2">
          <CampaignQrCode url={profileUrl} filename={`${slug}-qr`} />
        </div>
      )}
    </div>
  );
}
