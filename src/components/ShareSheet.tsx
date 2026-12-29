import {
  Code2,
  Copy,
  Facebook,
  Link2,
  MessageCircle,
  QrCode,
  Share2,
  Twitter,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CampaignQrCode } from "./CampaignQrCode";
import { Button } from "./ui/button";

interface ShareSheetProps {
  url: string;
  title: string;
  description?: string;
  compact?: boolean;
}

function deriveEmbedUrl(fullUrl: string): string {
  try {
    const parsed = new URL(fullUrl);
    const cleanPath = parsed.pathname.replace(/^\/+/, "");
    return `${parsed.origin}/embed/${cleanPath}`;
  } catch {
    return fullUrl;
  }
}

export function ShareSheet({
  url,
  title,
  description,
  compact = false,
}: ShareSheetProps) {
  const [copied, setCopied] = useState(false);
  const [embedCopied, setEmbedCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"none" | "embed" | "qr">("none");

  const fullUrl = url.startsWith("http")
    ? url
    : `${window.location.origin}${url}`;
  const text = description ?? title;
  const embedUrl = deriveEmbedUrl(fullUrl);
  const embedCode = `<iframe src="${embedUrl}" title="${title.replace(/"/g, "&quot;")}" width="100%" height="360" style="max-width:420px;border:0;border-radius:16px;overflow:hidden;" loading="lazy"></iframe>`;
  const qrFilename =
    fullUrl
      .replace(/^https?:\/\/[^/]+\/?/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "-") || "give-a-gallon-campaign";

  function copy() {
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    toast.success("Link copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  }

  function copyEmbed() {
    navigator.clipboard.writeText(embedCode);
    setEmbedCopied(true);
    toast.success("Embed code copied!");
    setTimeout(() => setEmbedCopied(false), 2000);
  }

  function share(platform: "twitter" | "facebook" | "sms" | "native") {
    if (platform === "native" && navigator.share) {
      navigator.share({ title, text, url: fullUrl }).catch(() => {});
      return;
    }
    const urls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${text} ${fullUrl}`)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullUrl)}`,
      sms: `sms:?body=${encodeURIComponent(`${text} ${fullUrl}`)}`,
    };
    window.open(urls[platform], "_blank");
  }

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => share("twitter")}
          title="Share on X"
          className="p-2 rounded-lg border border-border/40 text-muted-foreground hover:text-foreground hover:border-border transition-colors"
        >
          <Twitter className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => share("facebook")}
          title="Share on Facebook"
          className="p-2 rounded-lg border border-border/40 text-muted-foreground hover:text-foreground hover:border-border transition-colors"
        >
          <Facebook className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={copy}
          title="Copy link"
          className="p-2 rounded-lg border border-border/40 text-muted-foreground hover:text-foreground hover:border-border transition-colors"
        >
          {copied ? (
            <Link2 className="size-3.5 text-fuel" />
          ) : (
            <Copy className="size-3.5" />
          )}
        </button>
        {typeof navigator !== "undefined" && "share" in navigator && (
          <button
            type="button"
            onClick={() => share("native")}
            title="More share options"
            className="p-2 rounded-lg border border-border/40 text-muted-foreground hover:text-foreground hover:border-border transition-colors"
          >
            <Share2 className="size-3.5" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border/50 bg-card/40 p-4 space-y-3">
      <p className="text-sm font-semibold flex items-center gap-2">
        <Share2 className="size-4 text-fuel" /> Share this campaign
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => share("twitter")}
        >
          <Twitter className="size-3.5" /> Tweet
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => share("facebook")}
        >
          <Facebook className="size-3.5" /> Facebook
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => share("sms")}
        >
          <MessageCircle className="size-3.5" /> Text
        </Button>
        <Button
          variant="outline"
          size="sm"
          className={`gap-1.5 ${copied ? "border-fuel/50 text-fuel" : ""}`}
          onClick={copy}
        >
          {copied ? (
            <Link2 className="size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
          {copied ? "Copied!" : "Copy"}
        </Button>
        <Button
          variant="outline"
          size="sm"
          className={`gap-1.5 ${activeTab === "embed" ? "border-fuel/50 text-fuel" : ""}`}
          onClick={() =>
            setActiveTab(activeTab === "embed" ? "none" : "embed")
          }
        >
          <Code2 className="size-3.5" /> Embed
        </Button>
        <Button
          variant="outline"
          size="sm"
          className={`gap-1.5 ${activeTab === "qr" ? "border-fuel/50 text-fuel" : ""}`}
          onClick={() => setActiveTab(activeTab === "qr" ? "none" : "qr")}
        >
          <QrCode className="size-3.5" /> QR Code
        </Button>
      </div>

      {activeTab === "embed" && (
        <div className="space-y-2 rounded-lg border border-border/40 bg-background/60 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-foreground">
              Embeddable widget code
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 gap-1 text-xs"
              onClick={copyEmbed}
            >
              <Copy className="size-3" />
              {embedCopied ? "Copied!" : "Copy HTML"}
            </Button>
          </div>
          <code className="block text-[11px] text-muted-foreground break-all bg-background p-2 rounded border border-border/30">
            {embedCode}
          </code>
        </div>
      )}

      {activeTab === "qr" && (
        <div className="rounded-lg border border-border/40 bg-background/60 p-3 flex flex-col items-center">
          <CampaignQrCode url={fullUrl} filename={`${qrFilename}-qr`} />
        </div>
      )}

      <div className="flex items-center gap-2 bg-background/50 rounded-lg border border-border/30 px-3 py-1.5">
        <span className="text-xs text-muted-foreground truncate flex-1">
          {fullUrl}
        </span>
      </div>
    </div>
  );
}
