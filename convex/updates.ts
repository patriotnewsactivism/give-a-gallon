import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query, type MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

function validateText(title: string, body: string, impactTag?: string) {
  const cleanTitle = title.trim();
  const cleanBody = body.trim();
  const cleanTag = impactTag?.trim() || undefined;
  if (!cleanTitle || !cleanBody) throw new Error("Title and update details are required");
  if (cleanTitle.length > 200 || cleanBody.length > 5000 || (cleanTag?.length ?? 0) > 100) {
    throw new Error("Update title, details or impact tag is too long");
  }
  return { title: cleanTitle, body: cleanBody, impactTag: cleanTag };
}

async function uploadedImageUrl(ctx: MutationCtx, id: Id<"_storage">) {
  const metadata = await ctx.db.system.get("_storage", id);
  if (!metadata || !metadata.contentType?.startsWith("image/") || metadata.size > 5 * 1024 * 1024) {
    throw new Error("Please attach an image of 5 MB or smaller");
  }
  const url = await ctx.storage.getUrl(id);
  if (!url) throw new Error("Image not found");
  return url;
}

function externalImageUrl(value?: string) {
  const url = value?.trim();
  if (!url) return undefined;
  if (url.length > 2048 || !/^https:\/\//i.test(url)) throw new Error("Image URL must be HTTPS");
  return url;
}


export const listForCreator = query({
  args: { creatorId: v.id("creators"), limit: v.optional(v.number()) },
  handler: async (ctx, { creatorId, limit }) => {
    return ctx.db
      .query("updates")
      .withIndex("by_creator", (q) => q.eq("creatorId", creatorId))
      .order("desc")
      .take(limit === undefined || !Number.isFinite(limit)
        ? 20 : Math.min(100, Math.max(1, Math.floor(limit))));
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

    const text = validateText(args.title, args.body, args.impactTag);

    const resolvedImageUrl = args.imageStorageId
      ? await uploadedImageUrl(ctx, args.imageStorageId)
      : externalImageUrl(args.imageUrl);

    return ctx.db.insert("updates", {
      creatorId: creator._id,
      ...text,
      gallonsUsed: args.gallonsUsed,
      imageUrl: resolvedImageUrl,
      imageId: args.imageStorageId,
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

    const text = validateText(args.title, args.body, args.impactTag);

    let nextImageUrl = existing.imageUrl;
    let nextImageId = existing.imageId;
    if (args.clearImage) {
      nextImageUrl = undefined;
      nextImageId = undefined;
    } else if (args.imageStorageId) {
      nextImageUrl = await uploadedImageUrl(ctx, args.imageStorageId);
      nextImageId = args.imageStorageId;
    } else if (args.imageUrl !== undefined) {
      nextImageUrl = externalImageUrl(args.imageUrl);
      nextImageId = undefined;
    }

    await ctx.db.patch(args.id, {
      ...text,
      imageUrl: nextImageUrl,
      imageId: nextImageId,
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
