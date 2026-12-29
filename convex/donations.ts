import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";

const GALLON_PRICE_CENTS = 425; // $4.25
const PLATFORM_FEE_PCT = 0.05; // 5%

// Get recent donations for a creator (public)
export const listForCreator = query({
  args: { creatorId: v.id("creators"), limit: v.optional(v.number()) },
  handler: async (ctx, { creatorId, limit }) => {
    const donations = await ctx.db
      .query("donations")
      .withIndex("by_creator", q => q.eq("creatorId", creatorId))
      .order("desc")
      .take(Math.min((limit ?? 50) * 3, 150));

    // Public campaign pages only show completed gifts. Pending checkout ids
    // must not be listed, and donor emails are never returned.
    return donations
      .filter(d => d.status === "completed")
      .slice(0, limit ?? 50)
      .map(d => ({
        _id: d._id,
        gallons: d.gallons,
        amountCents: d.amountCents,
        donorName: d.isAnonymous ? "Anonymous" : d.donorName || "Someone",
        message: d.message,
        isAnonymous: d.isAnonymous,
        createdAt: d.createdAt,
        status: d.status,
      }));
  },
});

// Pending donations are created only by the PayPal checkout action.
export const create = internalMutation({
  args: {
    creatorId: v.id("creators"),
    gallons: v.number(),
    donorName: v.optional(v.string()),
    donorEmail: v.optional(v.string()),
    message: v.optional(v.string()),
    isAnonymous: v.boolean(),
  },
  handler: async (ctx, args) => {
    if (!Number.isInteger(args.gallons) || args.gallons < 1 || args.gallons > 1000) {
      throw new Error("Gallons must be a whole number between 1 and 1000");
    }

    const creator = await ctx.db.get(args.creatorId);
    if (!creator?.isActive) {
      throw new Error("Creator not found or inactive");
    }

    const amountCents = Math.round(args.gallons * GALLON_PRICE_CENTS);
    const platformFeeCents = Math.round(amountCents * PLATFORM_FEE_PCT);

    const donationId = await ctx.db.insert("donations", {
      creatorId: args.creatorId,
      gallons: args.gallons,
      amountCents,
      platformFeeCents,
      donorName: args.donorName,
      donorEmail: args.donorEmail,
      message: args.message,
      isAnonymous: args.isAnonymous,
      status: "pending",
      createdAt: Date.now(),
    });

    return donationId;
  },
});

// Get the most recent completed donations across all creators (public live feed)
export const getRecent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    const donations = await ctx.db
      .query("donations")
      .withIndex("by_status", q => q.eq("status", "completed"))
      .order("desc")
      .take(limit ?? 8);

    const withCreators = await Promise.all(
      donations.map(async d => {
        const creator = await ctx.db.get(d.creatorId);
        return {
          _id: d._id,
          gallons: d.gallons,
          donorName: d.isAnonymous ? "Anonymous" : d.donorName || "Someone",
          message: d.message,
          createdAt: d.createdAt,
          creatorSlug: creator?.slug ?? "",
          creatorName: creator?.displayName ?? "",
        };
      }),
    );

    return withCreators;
  },
});

// Get platform stats (public) — reads from materialized platformStats table
export const platformStats = query({
  args: {},
  handler: async ctx => {
    // Try the fast materialized record first
    const stats = await ctx.db
      .query("platformStats")
      .withIndex("by_key", q => q.eq("key", "global"))
      .first();

    if (stats) {
      return {
        totalCreators: stats.totalCreators,
        totalGallons: stats.totalGallons,
        totalDonations: stats.totalCampaigns,
        totalDonors: stats.totalDonors,
        totalAmountCents: stats.totalDonationsCents,
      };
    }

    // Fallback: compute from creators (no stats record yet)
    const creators = await ctx.db.query("creators").collect();
    const activeCreators = creators.filter(c => c.isActive);
    const totalGallons = creators.reduce((sum, c) => sum + c.totalGallons, 0);
    const totalDonations = creators.reduce(
      (sum, c) => sum + c.totalDonations,
      0,
    );

    return {
      totalCreators: activeCreators.length,
      totalGallons,
      totalDonations,
      totalDonors: totalDonations, // best guess without stats table
      totalAmountCents: 0,
    };
  },
});

// Get a single donation by its Stripe session ID (for success page)
export const getByStripeSession = query({
  args: { sessionId: v.string() },
  handler: async (ctx, { sessionId }) => {
    return ctx.db
      .query("donations")
      .withIndex("by_stripeSession", q => q.eq("stripeSessionId", sessionId))
      .first();
  },
});

// Get all donations by a logged-in donor (by email)

export const getByPayPalOrder = query({
  args: { sessionId: v.string() },
  handler: async (ctx, { sessionId }) => {
    // sessionId is the donation record ID for PayPal flows.
    // Return only the fields the success page needs — never the full document.
    let donation = null;
    try {
      donation = await ctx.db.get(sessionId as any);
    } catch {
      donation = null;
    }
    if (!donation) {
      donation = await ctx.db
        .query("donations")
        .withIndex("by_stripeSession", q => q.eq("stripeSessionId", sessionId))
        .first();
    }
    if (!donation || !("creatorId" in donation)) return null;
    return {
      _id: donation._id,
      creatorId: donation.creatorId,
      gallons: donation.gallons,
      amountCents: donation.amountCents,
      status: donation.status,
    };
  },
});

export const getMyDonations = query({
  args: {},
  handler: async ctx => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .filter(q => q.eq(q.field("email"), identity.email))
      .first();
    if (!user) return [];

    // Match donations by email
    const donations = await ctx.db
      .query("donations")
      .withIndex("by_status", q => q.eq("status", "completed"))
      .order("desc")
      .collect();

    const myDonations = donations.filter(
      d =>
        d.donorEmail &&
        d.donorEmail.toLowerCase() === (identity.email ?? "").toLowerCase(),
    );

    const withCreators = await Promise.all(
      myDonations.map(async d => {
        const creator = await ctx.db.get(d.creatorId);
        // Get updates posted after this donation
        const updates = creator
          ? await ctx.db
              .query("updates")
              .withIndex("by_creator", q =>
                q.eq("creatorId", d.creatorId).gt("createdAt", d.createdAt),
              )
              .take(3)
          : [];

        return {
          _id: d._id,
          gallons: d.gallons,
          amountCents: d.amountCents,
          message: d.message,
          createdAt: d.createdAt,
          creatorId: d.creatorId,
          creatorSlug: creator?.slug ?? "",
          creatorName: creator?.displayName ?? "",
          creatorCategory: creator?.category ?? "",
          creatorVerification: creator?.verificationStatus ?? "unverified",
          recentUpdates: updates.map(u => ({
            _id: u._id,
            title: u.title,
            impactTag: u.impactTag,
            createdAt: u.createdAt,
          })),
        };
      }),
    );

    return withCreators;
  },
});

// Donor impact summary
export const getMyImpactSummary = query({
  args: {},
  handler: async ctx => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const donations = await ctx.db
      .query("donations")
      .withIndex("by_status", q => q.eq("status", "completed"))
      .collect();

    const myDonations = donations.filter(
      d =>
        d.donorEmail &&
        d.donorEmail.toLowerCase() === (identity.email ?? "").toLowerCase(),
    );

    const totalGallons = myDonations.reduce((sum, d) => sum + d.gallons, 0);
    const totalAmountCents = myDonations.reduce(
      (sum, d) => sum + d.amountCents,
      0,
    );
    const uniqueCreators = new Set(myDonations.map(d => d.creatorId.toString()))
      .size;
    const estimatedMiles = Math.round(totalGallons * 30); // ~30 miles per gallon

    return {
      totalGallons,
      totalAmountCents,
      totalDonations: myDonations.length,
      uniqueCreators,
      estimatedMiles,
    };
  },
});
