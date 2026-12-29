import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const REASONS = new Set([
  "fraud",
  "impersonation",
  "abuse",
  "spam",
  "other",
]);

async function assertAdmin(ctx: any) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  const user = await ctx.db.get(userId);
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) throw new Error("ADMIN_EMAIL not configured");
  if (user?.email?.toLowerCase() !== adminEmail.toLowerCase()) {
    throw new Error("Not authorized");
  }
  return user;
}

// Public: submit a campaign or comment report. Reporter identity is kept private to admins.
export const submit = mutation({
  args: {
    creatorId: v.id("creators"),
    targetType: v.union(v.literal("campaign"), v.literal("wall_post")),
    targetId: v.optional(v.string()),
    reason: v.string(),
    details: v.optional(v.string()),
    reporterEmail: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const creator = await ctx.db.get(args.creatorId);
    if (!creator) throw new Error("Campaign not found");

    const reason = REASONS.has(args.reason) ? args.reason : "other";
    const details = args.details?.trim().slice(0, 1000) || undefined;
    const reporterEmail = args.reporterEmail?.trim().slice(0, 200) || undefined;
    const reporterUserId = (await getAuthUserId(ctx)) ?? undefined;

    return await ctx.db.insert("reports", {
      creatorId: args.creatorId,
      targetType: args.targetType,
      targetId: args.targetId,
      reason,
      details,
      reporterEmail,
      reporterUserId,
      status: "open",
      createdAt: Date.now(),
    });
  },
});

// Admin-only: list all submitted reports newest-first with campaign context.
export const listForAdmin = query({
  args: {},
  handler: async (ctx) => {
    await assertAdmin(ctx);

    const rows = await ctx.db
      .query("reports")
      .withIndex("by_createdAt")
      .order("desc")
      .take(200);

    return await Promise.all(
      rows.map(async (r) => {
        const creator = await ctx.db.get(r.creatorId);
        return {
          ...r,
          creatorName:
            (creator as { displayName?: string } | null)?.displayName ??
            "Unknown campaign",
          creatorSlug: (creator as { slug?: string } | null)?.slug ?? "",
          creatorIsActive:
            (creator as { isActive?: boolean } | null)?.isActive !== false,
        };
      }),
    );
  },
});

// Admin-only: update a report's status and optionally suspend the reported campaign.
export const updateStatus = mutation({
  args: {
    reportId: v.id("reports"),
    status: v.union(
      v.literal("open"),
      v.literal("reviewing"),
      v.literal("resolved"),
      v.literal("dismissed"),
    ),
    resolutionNote: v.optional(v.string()),
    deactivateCreator: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const admin = await assertAdmin(ctx);
    const report = await ctx.db.get(args.reportId);
    if (!report) throw new Error("Report not found");

    await ctx.db.patch(args.reportId, {
      status: args.status,
      resolutionNote: args.resolutionNote?.trim().slice(0, 500) || undefined,
      reviewedBy: admin?.email ?? "admin",
      reviewedAt: Date.now(),
    });

    if (args.deactivateCreator) {
      const creator = await ctx.db.get(report.creatorId);
      if (creator) {
        await ctx.db.patch(report.creatorId, { isActive: false } as any);
      }
    }

    return { ok: true };
  },
});
