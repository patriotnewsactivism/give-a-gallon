import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { verifiedEmail } from "./donorOwnership";

/**
 * Pilot analytics (Ticket 1 §4).
 *
 * Client events are written here by `recordAnalyticsEvent` (public mutation,
 * allowlisted event names, no email addresses or other direct identifiers).
 * The pilot summary is admin-only and aggregates donations + these events.
 *
 * No new third-party vendor is used: this is a table + query, exported as CSV
 * by `exportPilotSummaryCsv`.
 */

export const ANALYTICS_EVENTS = [
  "preset_selected",
  "custom_entered",
  "fee_cover_toggled",
  "checkout_started",
  "checkout_completed",
  "checkout_failed",
] as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[number];

const ALLOWED = new Set<string>(ANALYTICS_EVENTS);

const MAX_STR = 200;
const MAX_NUMBER = 100_000_000;

function cleanString(value: unknown, max = MAX_STR): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().slice(0, max);
  return trimmed.length > 0 ? trimmed : undefined;
}

function cleanAmount(value: unknown): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  if (Math.abs(value) > MAX_NUMBER) return undefined;
  return Math.round(value);
}

export interface AnalyticsEventInput {
  eventName: string;
  campaignSlug?: string;
  source?: string;
  device?: string;
  variant?: string;
  feeCoverMode?: string;
  gallons?: number;
  giftCents?: number;
  amountCents?: number;
  platformFeeCents?: number;
  processingFeeEstimateCents?: number;
  creatorCreditCents?: number;
  totalChargedCents?: number;
  metadata?: string;
}

export const recordAnalyticsEvent = mutation({
  args: {
    eventName: v.string(),
    campaignSlug: v.optional(v.string()),
    source: v.optional(v.string()),
    device: v.optional(v.string()),
    variant: v.optional(v.string()),
    feeCoverMode: v.optional(v.string()),
    gallons: v.optional(v.number()),
    giftCents: v.optional(v.number()),
    amountCents: v.optional(v.number()),
    platformFeeCents: v.optional(v.number()),
    processingFeeEstimateCents: v.optional(v.number()),
    creatorCreditCents: v.optional(v.number()),
    totalChargedCents: v.optional(v.number()),
    metadata: v.optional(v.string()),
  },
  handler: async (
    _ctx,
    args: {
      eventName: string;
      campaignSlug?: string;
      source?: string;
      device?: string;
      variant?: string;
      feeCoverMode?: string;
      gallons?: number;
      giftCents?: number;
      amountCents?: number;
      platformFeeCents?: number;
      processingFeeEstimateCents?: number;
      creatorCreditCents?: number;
      totalChargedCents?: number;
      metadata?: string;
    },
  ) => {
    if (!ALLOWED.has(args.eventName)) return { ok: false, reason: "event_not_allowed" };
    return {
      ok: true,
      id: await _ctx.db.insert("analyticsEvents", {
        eventName: args.eventName,
        campaignSlug: cleanString(args.campaignSlug),
        source: cleanString(args.source),
        device: cleanString(args.device),
        variant: cleanString(args.variant),
        feeCoverMode: cleanString(args.feeCoverMode),
        gallons: cleanAmount(args.gallons),
        giftCents: cleanAmount(args.giftCents),
        amountCents: cleanAmount(args.amountCents),
        platformFeeCents: cleanAmount(args.platformFeeCents),
        processingFeeEstimateCents: cleanAmount(args.processingFeeEstimateCents),
        creatorCreditCents: cleanAmount(args.creatorCreditCents),
        totalChargedCents: cleanAmount(args.totalChargedCents),
        metadata: cleanString(args.metadata, 2000),
        createdAt: Date.now(),
      }),
    };
  },
});

export interface PilotSummary {
  generatedAt: number;
  windowDays: number;
  donations: {
    count: number;
    gallons: number;
    grossCents: number;
    netCents: number;
    feeCoverCount: number;
    feeReviewCount: number;
    averageGiftCents: number;
    uniqueDonors: number;
    repeatDonors: number;
  };
  feeCover: { optedIn: number; optedOut: number; optInRate: number };
  events: Record<string, number>;
  eventsByDay: Array<{ day: string; count: number }>;
  payouts: { creatorsWithCredit: number; creatorsWithPayout: number; paidOutCents: number };
  views: { tracked: false; note: string };
  csv: string;
}

function dayKey(ts: number): string {
  return new Date(ts).toISOString().slice(0, 10);
}

function csvEscape(value: string | number): string {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

async function buildSummary(
  ctx: any,
  windowDays: number,
): Promise<PilotSummary> {
  const since = Date.now() - windowDays * 86_400_000;
  const [donations, creators, events] = await Promise.all([
    ctx.db.query("donations").collect(),
    ctx.db.query("creators").collect(),
    ctx.db
      .query("analyticsEvents")
      .withIndex("by_event", q => q.gte("createdAt", since))
      .collect(),
  ]);

  const included = donations.filter(
    d =>
      d.status === "completed" &&
      d.createdAt >= since &&
      !d.feeReviewRequired,
  );

  const emails = new Set(
    included
      .map(d => d.donorEmail?.trim().toLowerCase())
      .filter((e): e is string => Boolean(e)),
  );
  const emailCounts = new Map<string, number>();
  for (const d of included) {
    const e = d.donorEmail?.trim().toLowerCase();
    if (!e) continue;
    emailCounts.set(e, (emailCounts.get(e) ?? 0) + 1);
  }
  const repeatDonors = [...emailCounts.values()].filter(n => n > 1).length;

  const feeCoverCount = included.filter(d => d.feeCoverMode === "cover").length;
  const feeCoverOptedOut = included.filter(
    d => d.feeCoverMode === "standard",
  ).length;

  const eventCounts: Record<string, number> = {};
  const byDay = new Map<string, number>();
  for (const e of events) {
    if (e.createdAt < since) continue;
    eventCounts[e.eventName] = (eventCounts[e.eventName] ?? 0) + 1;
    const day = dayKey(e.createdAt);
    byDay.set(day, (byDay.get(day) ?? 0) + 1);
  }

  const creatorsWithCredit = creators.filter(
    c => (c.creatorCreditCents ?? 0) > 0,
  ).length;
  const creatorsWithPayout = creators.filter(
    c => (c.payoutsCents ?? 0) > 0,
  ).length;

  const rows: Array<[string, string | number]> = [
    ["metric", "value"],
    ["window_days", windowDays],
    ["completed_donations", included.length],
    ["gallons", included.reduce((s, d) => s + d.gallons, 0)],
    ["gross_cents", included.reduce((s, d) => s + d.amountCents, 0)],
    [
      "net_cents",
      included.reduce((s, d) => s + (d.creatorCreditCents ?? 0), 0),
    ],
    ["fee_cover_donations", feeCoverCount],
    [
      "fee_cover_opt_in_rate",
      included.length ? Number((feeCoverCount / included.length).toFixed(4)) : 0,
    ],
    ["unique_donors", emails.size],
    ["repeat_donors", repeatDonors],
    ["creators_with_credit", creatorsWithCredit],
    ["creators_with_payout", creatorsWithPayout],
    [
      "paid_out_cents",
      creators.reduce((s, c) => s + (c.payoutsCents ?? 0), 0),
    ],
    ["page_views_tracked", "false"],
    [
      "note",
      "Donations per 1,000 views needs a page-view event; not tracked yet.",
    ],
  ];
  for (const [name, count] of Object.entries(eventCounts).sort()) {
    rows.push([`event_${name}`, count]);
  }

  const csv = rows.map(r => r.map(csvEscape).join(",")).join("\n");

  return {
    generatedAt: Date.now(),
    windowDays,
    donations: {
      count: included.length,
      gallons: included.reduce((s, d) => s + d.gallons, 0),
      grossCents: included.reduce((s, d) => s + d.amountCents, 0),
      netCents: included.reduce(
        (s, d) => s + (d.creatorCreditCents ?? 0),
        0,
      ),
      feeCoverCount,
      feeReviewCount: donations.filter(d => d.feeReviewRequired).length,
      averageGiftCents: included.length
        ? Math.round(
            included.reduce((s, d) => s + d.amountCents, 0) / included.length,
          )
        : 0,
      uniqueDonors: emails.size,
      repeatDonors,
    },
    feeCover: {
      optedIn: feeCoverCount,
      optedOut: feeCoverOptedOut,
      optInRate: included.length > 0 ? feeCoverCount / included.length : 0,
    },
    events: eventCounts,
    eventsByDay: [...byDay.entries()]
      .map(([day, count]) => ({ day, count }))
      .sort((a, b) => a.day.localeCompare(b.day)),
    payouts: {
      creatorsWithCredit,
      creatorsWithPayout,
      paidOutCents: creators.reduce(
        (s, c) => s + (c.payoutsCents ?? 0),
        0,
      ),
    },
    views: {
      tracked: false,
      note: "Donations per 1,000 views needs a page-view event; not tracked yet.",
    },
    csv,
  };
}

async function assertPilotAdmin(ctx: any) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  const user = await ctx.db.get(userId);
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  if (!adminEmail || verifiedEmail(user) !== adminEmail.trim().toLowerCase()) {
    throw new Error("Not authorized");
  }
}

export const getPilotSummary = query({
  args: { windowDays: v.optional(v.number()) },
  handler: async (ctx, { windowDays = 30 }): Promise<PilotSummary> => {
    await assertPilotAdmin(ctx);
    if (!Number.isInteger(windowDays) || windowDays < 1 || windowDays > 365) {
      throw new Error("windowDays must be between 1 and 365");
    }
    return buildSummary(ctx, windowDays);
  },
});

export const exportPilotSummaryCsv = query({
  args: { windowDays: v.optional(v.number()) },
  handler: async (ctx, { windowDays = 30 }): Promise<{ csv: string }> => {
    await assertPilotAdmin(ctx);
    if (!Number.isInteger(windowDays) || windowDays < 1 || windowDays > 365) {
      throw new Error("windowDays must be between 1 and 365");
    }
    return { csv: (await buildSummary(ctx, windowDays)).csv };
  },
});