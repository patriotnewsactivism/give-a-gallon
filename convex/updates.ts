import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const listForCreator = query({
  args: { creatorId: v.id("creators"), limit: v.optional(v.number()) },
  handler: async (ctx, { creatorId, limit }) => {
    return ctx.db
      .query("updates")
      .withIndex("by_creator", (q) => q.eq("creatorId", creatorId))
      .order("desc")
      .take(limit ?? 20);
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    body: v.string(),
    impactTag: v.optional(v.string()),
    gallonsUsed: v.optional(v.number()),
    imageUrl: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const creator = await ctx.db
      .query("creators")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!creator) throw new Error("Creator profile not found");

    const title = args.title.trim();
    const body = args.body.trim();
    if (!title || !body) {
      throw new Error("Title and update details are required");
    }

    const resolvedImageUrl = args.imageStorageId
      ? ((await ctx.storage.getUrl(args.imageStorageId)) ?? undefined)
      : args.imageUrl?.trim() || undefined;

    return ctx.db.insert("updates", {
      creatorId: creator._id,
      title,
      body,
      impactTag: args.impactTag?.trim() || undefined,
      gallonsUsed: args.gallonsUsed,
      imageUrl: resolvedImageUrl,
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("updates"),
    title: v.string(),
    body: v.string(),
    impactTag: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
    clearImage: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Update not found");

    const creator = await ctx.db.get(existing.creatorId);
    if (!creator || creator.userId !== userId) {
      throw new Error("Not authorized to edit this update");
    }

    const title = args.title.trim();
    const body = args.body.trim();
    if (!title || !body) {
      throw new Error("Title and update details are required");
    }

    let nextImageUrl = existing.imageUrl;
    if (args.clearImage) {
      nextImageUrl = undefined;
    } else if (args.imageStorageId) {
      nextImageUrl =
        (await ctx.storage.getUrl(args.imageStorageId)) ?? existing.imageUrl;
    } else if (args.imageUrl !== undefined) {
      nextImageUrl = args.imageUrl.trim() || undefined;
    }

    await ctx.db.patch(args.id, {
      title,
      body,
      impactTag: args.impactTag?.trim() || undefined,
      imageUrl: nextImageUrl,
    });
    return args.id;
  },
});

export const remove = mutation({
  args: { id: v.id("updates") },
  handler: async (ctx, { id }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existing = await ctx.db.get(id);
    if (!existing) return;

    const creator = await ctx.db.get(existing.creatorId);
    if (!creator || creator.userId !== userId) {
      throw new Error("Not authorized to delete this update");
    }

    await ctx.db.delete(id);
  },
});
