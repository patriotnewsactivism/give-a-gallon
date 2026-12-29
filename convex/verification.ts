import { verifiedEmail } from "./donorOwnership";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { mutation, query } from "./_generated/server";

type RequestedTier = "community" | "journalist" | "organization" | "platform";

const MAX_EVIDENCE_FILES = 3;
const MAX_DETAILS = 2000;

async function assertAdmin(ctx: any) {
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

async function creatorForUser(ctx: any, userId: string) {
  return await ctx.db
    .query("creators")
    .withIndex("by_userId", (q: any) => q.eq("userId", userId))
    .first();
}

async function evidenceUrls(ctx: any, ids: string[] | undefined) {
  if (!ids || ids.length === 0) return [];
  const urls = await Promise.all(
    ids.map(async id => ({
      storageId: id,
      url: await ctx.storage.getUrl(id),
    })),
  );
  return urls.filter(item => item.url);
}

// Creator: latest verification request and current tier.
export const getMine = query({
  args: {},
  handler: async ctx => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const creator = await creatorForUser(ctx, userId);
    if (!creator) return { creatorId: null, request: null };

    const request = await ctx.db
      .query("verificationRequests")
      .withIndex("by_creator", q => q.eq("creatorId", creator._id))
      .order("desc")
      .first();

    return {
      creatorId: creator._id,
      displayName: creator.displayName,
      verificationStatus: creator.verificationStatus ?? "unverified",
      request: request
        ? {
            _id: request._id,
            requestedTier: request.requestedTier,
            details: request.details,
            status: request.status,
            reviewNote: request.reviewNote,
            createdAt: request.createdAt,
            reviewedAt: request.reviewedAt,
            evidence: await evidenceUrls(ctx, request.evidenceStorageIds),
          }
        : null,
    };
  },
});

// Creator: submit a verification request with optional private evidence files.
export const submit = mutation({
  args: {
    requestedTier: v.union(
      v.literal("community"),
      v.literal("journalist"),
      v.literal("organization"),
      v.literal("platform"),
    ),
    details: v.string(),
    evidenceStorageIds: v.optional(v.array(v.id("_storage"))),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Sign in to request verification");

    const creator = await creatorForUser(ctx, userId);
    if (!creator) throw new Error("Create your campaign profile first");

    const details = args.details.trim();
    if (details.length < 20) {
      throw new Error(
        "Please describe your evidence in at least 20 characters",
      );
    }
    if (details.length > MAX_DETAILS) {
      throw new Error("Keep your description under 2000 characters");
    }

    const evidenceStorageIds = args.evidenceStorageIds ?? [];
    if (evidenceStorageIds.length > MAX_EVIDENCE_FILES) {
      throw new Error("You can attach up to 3 files");
    }

    const existing = await ctx.db
      .query("verificationRequests")
      .withIndex("by_creator", q => q.eq("creatorId", creator._id))
      .order("desc")
      .first();
    if (existing && existing.status === "pending") {
      throw new Error("You already have a verification request under review");
    }

    return await ctx.db.insert("verificationRequests", {
      creatorId: creator._id,
      userId,
      requestedTier: args.requestedTier,
      details,
      evidenceStorageIds,
      status: "pending",
      createdAt: Date.now(),
    });
  },
});

// Admin: list verification requests, newest first. Evidence URLs are admin-only.
export const listForAdmin = query({
  args: {},
  handler: async ctx => {
    await assertAdmin(ctx);
    const rows = await ctx.db
      .query("verificationRequests")
      .withIndex("by_createdAt")
      .order("desc")
      .take(200);

    return await Promise.all(
      rows.map(async row => {
        const creator = await ctx.db.get(row.creatorId);
        return {
          _id: row._id,
          creatorId: row.creatorId,
          requestedTier: row.requestedTier,
          details: row.details,
          status: row.status,
          reviewNote: row.reviewNote,
          createdAt: row.createdAt,
          reviewedAt: row.reviewedAt,
          creatorName: creator?.displayName ?? "Unknown campaign",
          creatorSlug: creator?.slug ?? "",
          currentTier: creator?.verificationStatus ?? "unverified",
          evidence: await evidenceUrls(ctx, row.evidenceStorageIds),
        };
      }),
    );
  },
});

// Admin: approve, reject, or revoke. The acting admin comes from the session.
export const review = mutation({
  args: {
    requestId: v.id("verificationRequests"),
    decision: v.union(
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("revoked"),
    ),
    reviewNote: v.optional(v.string()),
    tier: v.optional(
      v.union(
        v.literal("community"),
        v.literal("journalist"),
        v.literal("organization"),
        v.literal("platform"),
      ),
    ),
  },
  handler: async (ctx, args) => {
    const admin = await assertAdmin(ctx);
    const request = await ctx.db.get(args.requestId);
    if (!request) throw new Error("Verification request not found");

    if (args.decision === "approved" && request.status !== "pending") {
      throw new Error("Only pending requests can be approved");
    }
    if (args.decision === "rejected" && request.status !== "pending") {
      throw new Error("Only pending requests can be rejected");
    }
    if (args.decision === "revoked" && request.status !== "approved") {
      throw new Error("Only approved verification can be revoked");
    }

    const creator = await ctx.db.get(request.creatorId);
    if (!creator) throw new Error("Campaign not found");

    const previousTier = creator.verificationStatus ?? "unverified";
    const note = args.reviewNote?.trim().slice(0, 500) || undefined;
    const nextTier: string =
      args.decision === "approved"
        ? (args.tier ?? request.requestedTier)
        : args.decision === "revoked"
          ? "unverified"
          : previousTier;

    if (args.decision === "approved" || args.decision === "revoked") {
      await ctx.db.patch(creator._id, {
        verificationStatus: nextTier as RequestedTier | "unverified",
        verificationNote: note,
      });
      await ctx.db.insert("verificationAudits", {
        creatorId: creator._id,
        previousTier,
        newTier: nextTier,
        actorId: admin.userId,
        reason:
          note ??
          (args.decision === "approved"
            ? "Verification request approved"
            : "Verification revoked"),
        automated: false,
        timestamp: Date.now(),
      });
    }

    await ctx.db.patch(request._id, {
      status: args.decision,
      reviewNote: note,
      reviewedBy: admin.userId,
      reviewedAt: Date.now(),
    });

    const owner = await ctx.db.get(creator.userId);
    if (owner?.email) {
      await ctx.scheduler.runAfter(
        0,
        internal.emails.sendVerificationDecision,
        {
          to: owner.email,
          creatorName: creator.displayName,
          decision: args.decision,
          tier: nextTier,
          reason: note ?? "",
        },
      );
    }

    return { ok: true, status: args.decision };
  },
});
