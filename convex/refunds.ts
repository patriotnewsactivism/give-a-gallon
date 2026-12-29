import { getAuthUserId } from "@convex-dev/auth/server";
import { paginationOptsValidator } from "convex/server";
import { canAccessDonation, verifiedEmail } from "./donorOwnership";
import { v } from "convex/values";
import { mutation, query, type QueryCtx, type MutationCtx } from "./_generated/server";

async function assertAdmin(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  const user = await ctx.db.get(userId);
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  if (!adminEmail) throw new Error("ADMIN_EMAIL not configured");
  if (verifiedEmail(user) !== adminEmail.trim().toLowerCase()) {
    throw new Error("Not authorized");
  }
  return { userId, user };
}

// Signed-in donor: request a refund review for one of their completed donations.
export const request = mutation({
  args: {
    donationId: v.id("donations"),
    reason: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Sign in to request a refund review");
    const user = await ctx.db.get(userId);

    const donation = await ctx.db.get(args.donationId);
    if (!donation || donation.status !== "completed") {
      throw new Error("Completed donation not found");
    }
    if (!canAccessDonation(donation, userId, user)) {
      throw new Error("You can only request a review for your own donation");
    }

    const reason = args.reason.trim();
    if (reason.length < 10) {
      throw new Error("Please describe the reason in at least 10 characters");
    }
    if (reason.length > 1000) {
      throw new Error("Keep the reason under 1000 characters");
    }

    const existing = await ctx.db
      .query("refundRequests")
      .withIndex("by_donation_status", q => q.eq("donationId", args.donationId).eq("status", "open"))
      .first();
    if (existing) {
      throw new Error("A refund request for this donation is already open");
    }

    return await ctx.db.insert("refundRequests", {
      donationId: args.donationId,
      creatorId: donation.creatorId,
      requesterUserId: userId,
      requesterEmail: user?.email,
      reason,
      status: "open",
      createdAt: Date.now(),
    });
  },
});

export const listMine = query({
  args: {},
  handler: async ctx => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const rows = await ctx.db
      .query("refundRequests")
      .withIndex("by_requester", q => q.eq("requesterUserId", userId))
      .order("desc")
      .take(100);
    return rows.map(row => ({
      _id: row._id,
      donationId: row.donationId,
      status: row.status,
      reviewNote: row.reviewNote,
      createdAt: row.createdAt,
    }));
  },
});

export const listForAdmin = query({
  args: { status: v.union(v.literal("open"), v.literal("approved"), v.literal("denied")), paginationOpts: paginationOptsValidator },
  handler: async (ctx, { status, paginationOpts }) => {
    await assertAdmin(ctx);
    const result = await ctx.db
      .query("refundRequests")
      .withIndex("by_status", q => q.eq("status", status))
      .order("desc")
      .paginate(paginationOpts);
    return { ...result, page: await Promise.all(
      result.page.map(async row => {
        const donation = await ctx.db.get(row.donationId);
        const creator = donation ? await ctx.db.get(donation.creatorId) : null;
        return {
          _id: row._id,
          donationId: row.donationId,
          reason: row.reason,
          status: row.status,
          reviewNote: row.reviewNote,
          requesterEmail: row.requesterEmail,
          createdAt: row.createdAt,
          gallons: donation?.gallons ?? 0,
          amountCents: donation?.amountCents ?? 0,
          donationStatus: donation?.status ?? "unknown",
          creatorName: creator?.displayName ?? "Unknown campaign",
          creatorSlug: creator?.slug ?? "",
        };
      }),
    ) };
  },
});

// Admin decision only. This does not issue a PayPal refund or change donation totals.
export const review = mutation({
  args: {
    requestId: v.id("refundRequests"),
    decision: v.union(v.literal("approved"), v.literal("denied")),
    reviewNote: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const admin = await assertAdmin(ctx);
    const row = await ctx.db.get(args.requestId);
    if (!row) throw new Error("Refund request not found");
    if (row.status !== "open") {
      throw new Error("This request has already been reviewed");
    }
    await ctx.db.patch(args.requestId, {
      status: args.decision,
      reviewNote: args.reviewNote?.trim().slice(0, 500) || undefined,
      reviewedBy: admin.userId,
      reviewedAt: Date.now(),
    });
    return { ok: true };
  },
});
