import { verifiedEmail } from "./donorOwnership";
import { getAuthUserId } from "@convex-dev/auth/server";
import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import {
  mutation,
  query,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";

const REASONS = new Set(["fraud", "impersonation", "abuse", "spam", "other"]);

async function assertAdmin(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  const user = await ctx.db.get(userId);
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  if (!adminEmail) throw new Error("ADMIN_EMAIL not configured");
  if (verifiedEmail(user) !== adminEmail.trim().toLowerCase()) {
    throw new Error("Not authorized");
  }
  return user!;
}

const REPORT_STATUS = v.union(
  v.literal("open"),
  v.literal("reviewing"),
  v.literal("resolved"),
  v.literal("dismissed"),
);

async function adjustOpenCount(ctx: MutationCtx, delta: number) {
  if (delta === 0) return;
  const count = await ctx.db
    .query("reportCounts")
    .withIndex("by_key", q => q.eq("key", "queue"))
    .unique();
  if (count) {
    await ctx.db.patch(count._id, { openCount: count.openCount + delta });
  } else {
    await ctx.db.insert("reportCounts", { key: "queue", openCount: delta });
  }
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

    // Only a real, same-campaign wall post can be reported by ID. Campaign
    // reports need no ID; do not store unbounded arbitrary client strings.
    let targetId: string | undefined;
    if (args.targetType === "wall_post") {
      if (!args.targetId || args.targetId.length > 128) {
        throw new Error("Invalid wall post");
      }
      const postId = ctx.db.normalizeId("wallPosts", args.targetId);
      const post = postId ? await ctx.db.get(postId) : null;
      if (!post || post.creatorId !== args.creatorId) {
        throw new Error("Wall post not found for this campaign");
      }
      targetId = post._id;
    } else if (args.targetId !== undefined) {
      throw new Error("Campaign reports do not accept a target ID");
    }

    const reason = REASONS.has(args.reason) ? args.reason : "other";
    const details = args.details?.trim().slice(0, 1000) || undefined;
    const reporterEmail = args.reporterEmail?.trim().slice(0, 200) || undefined;
    const reporterUserId = (await getAuthUserId(ctx)) ?? undefined;

    const id = await ctx.db.insert("reports", {
      creatorId: args.creatorId,
      targetType: args.targetType,
      targetId,
      reason,
      details,
      reporterEmail,
      reporterUserId,
      status: "open",
      createdAt: Date.now(),
    });
    await adjustOpenCount(ctx, 1);
    return id;
  },
});

// Admin-only: count open reports independently of the currently loaded pages.
export const openCount = query({
  args: {},
  handler: async ctx => {
    await assertAdmin(ctx);
    const count = await ctx.db
      .query("reportCounts")
      .withIndex("by_key", q => q.eq("key", "queue"))
      .unique();
    return count?.openCount ?? 0;
  },
});

// Admin-only: paginate reports, with optional status filtering.
export const listForAdmin = query({
  args: {
    status: v.optional(REPORT_STATUS),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, { status, paginationOpts }) => {
    await assertAdmin(ctx);
    const rows = await (status
      ? ctx.db
          .query("reports")
          .withIndex("by_status", q => q.eq("status", status))
      : ctx.db.query("reports").withIndex("by_createdAt")
    )
      .order("desc")
      .paginate(paginationOpts);

    return {
      ...rows,
      page: await Promise.all(
        rows.page.map(async r => {
          const creator = await ctx.db.get(r.creatorId);
          return {
            ...r,
            creatorName: creator?.displayName ?? "Unknown campaign",
            creatorSlug: creator?.slug ?? "",
            creatorIsActive: creator?.isActive === true,
          };
        }),
      ),
    };
  },
});

// Admin-only: update a report's status and optionally suspend the reported campaign.
export const updateStatus = mutation({
  args: {
    reportId: v.id("reports"),
    status: REPORT_STATUS,
    resolutionNote: v.optional(v.string()),
    deactivateCreator: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const admin = await assertAdmin(ctx);
    const report = await ctx.db.get(args.reportId);
    if (!report) throw new Error("Report not found");

    if (args.deactivateCreator && args.status !== "resolved") {
      throw new Error("Suspension requires resolving the report");
    }

    await ctx.db.patch(args.reportId, {
      status: args.status,
      resolutionNote: args.resolutionNote?.trim().slice(0, 500) || undefined,
      reviewedBy: admin.email ?? "admin",
      reviewedAt: Date.now(),
    });

    await adjustOpenCount(
      ctx,
      Number(args.status === "open") - Number(report.status === "open"),
    );

    if (args.deactivateCreator) {
      const creator = await ctx.db.get(report.creatorId);
      if (!creator) throw new Error("Campaign not found");
      await ctx.db.patch(report.creatorId, { isActive: false });
    }

    return { ok: true };
  },
});
