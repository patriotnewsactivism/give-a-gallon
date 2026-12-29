import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const MAX_LEN = 500;

// Public: list supporter-wall messages for a campaign (newest first).
// Computes `canDelete` server-side so author `userId` is never exposed publicly.
export const listForCreator = query({
  args: { creatorId: v.id("creators"), limit: v.optional(v.number()) },
  handler: async (ctx, { creatorId, limit }) => {
    const viewerId = await getAuthUserId(ctx);
    const creator = await ctx.db.get(creatorId);
    const isOwner = !!viewerId && !!creator && creator.userId === viewerId;

    const pageSize =
      limit === undefined || !Number.isFinite(limit)
        ? 100
        : Math.min(100, Math.max(1, Math.floor(limit)));
    const posts = await ctx.db
      .query("wallPosts")
      .withIndex("by_creator", (q) => q.eq("creatorId", creatorId))
      .order("desc")
      .take(pageSize);

    return posts.map((p) => ({
      _id: p._id,
      _creationTime: p._creationTime,
      creatorId: p.creatorId,
      authorName: p.authorName,
      body: p.body,
      createdAt: p.createdAt,
      canDelete: !!viewerId && (p.userId === viewerId || isOwner),
    }));
  },
});

// Post a message of support. Requires a signed-in account (anti-spam).
// Never exposes the user's email address or email local-part as a public name.
export const post = mutation({
  args: {
    creatorId: v.id("creators"),
    body: v.string(),
    isAnonymous: v.optional(v.boolean()),
  },
  handler: async (ctx, { creatorId, body, isAnonymous }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Sign in to leave a message");

    const text = body.trim();
    if (!text) throw new Error("Write a message first");
    if (text.length > MAX_LEN) {
      throw new Error(`Keep it under ${MAX_LEN} characters`);
    }

    const creator = await ctx.db.get(creatorId);
    if (!creator) throw new Error("Campaign not found");

    const user = await ctx.db.get(userId);
    const displayName = (user as { name?: string } | null)?.name?.trim();
    const authorName = isAnonymous
      ? "Anonymous Supporter"
      : displayName || "Supporter";

    return await ctx.db.insert("wallPosts", {
      creatorId,
      userId,
      authorName,
      body: text,
      createdAt: Date.now(),
    });
  },
});

// Remove a wall post — allowed for the author or the campaign owner.
export const remove = mutation({
  args: { id: v.id("wallPosts") },
  handler: async (ctx, { id }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const post = await ctx.db.get(id);
    if (!post) return;

    const creator = await ctx.db.get(post.creatorId);
    const isAuthor = post.userId === userId;
    const isOwner = !!creator && creator.userId === userId;
    if (!isAuthor && !isOwner) throw new Error("Not allowed");

    await ctx.db.delete(id);
  },
});
