import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const schema = defineSchema({
  ...authTables,

  creators: defineTable({
    userId: v.id("users"),
    slug: v.string(),
    displayName: v.string(),
    bio: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    coverImageUrl: v.optional(v.string()),
    avatarId: v.optional(v.id("_storage")),
    coverImageId: v.optional(v.id("_storage")),
    goal: v.optional(v.number()),
    totalGallons: v.number(),
    totalDonations: v.number(),
    totalAmountCents: v.number(),
    isActive: v.boolean(),
    category: v.optional(v.string()),
    location: v.optional(v.string()),
    socialLinks: v.optional(
      v.object({
        youtube: v.optional(v.string()),
        twitter: v.optional(v.string()),
        website: v.optional(v.string()),
        instagram: v.optional(v.string()),
      }),
    ),
    stripeSessionId: v.optional(v.string()),
    paypalEmail: v.optional(v.string()),
    payoutsCents: v.optional(v.number()),
    // Stripe Connect
    stripeAccountId: v.optional(v.string()),
    stripeAccountStatus: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("active"),
        v.literal("restricted"),
      ),
    ),
    // Verification system
    verificationStatus: v.optional(
      v.union(
        v.literal("unverified"),
        v.literal("community"),
        v.literal("journalist"),
        v.literal("organization"),
        v.literal("platform"),
      ),
    ),
    verificationNote: v.optional(v.string()),
    // Campaign details
    campaignType: v.optional(v.string()),
    urgency: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    // Phase 5 — editorial / network
    isFeatured: v.optional(v.boolean()),
    featuredNote: v.optional(v.string()),
    networkSource: v.optional(v.string()),
    creatorCreditCents: v.optional(v.number()),
    // Referral
    referralCode: v.optional(v.string()),
    referralCount: v.optional(v.number()),
    referralGallons: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_stripeSession", ["stripeSessionId"])
    .index("by_slug", ["slug"])
    .index("by_userId", ["userId"])
    .index("by_active", ["isActive", "totalGallons"])
    .index("by_category", ["category", "isActive"])
    .index("by_stripeAccount", ["stripeAccountId"])
    .index("by_referralCode", ["referralCode"]),

  // Campaign updates posted by creators
  updates: defineTable({
    creatorId: v.id("creators"),
    title: v.string(),
    body: v.string(),
    imageId: v.optional(v.id("_storage")),
    imageUrl: v.optional(v.string()),
    impactTag: v.optional(v.string()),
    gallonsUsed: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_creator", ["creatorId", "createdAt"]),

  // Milestones on a campaign
  milestones: defineTable({
    creatorId: v.id("creators"),
    title: v.string(),
    description: v.optional(v.string()),
    targetCents: v.number(),
    completedAt: v.optional(v.number()),
    isCompleted: v.boolean(),
    order: v.number(),
  }).index("by_creator", ["creatorId", "order"]),

  donations: defineTable({
    creatorId: v.id("creators"),
    donorName: v.optional(v.string()),
    donorEmail: v.optional(v.string()),
    donorUserId: v.optional(v.id("users")),
    receiptLastRequestedAt: v.optional(v.number()),
    gallons: v.number(),
    amountCents: v.number(),
    platformFeeCents: v.number(),
    // Fee ledger (Ticket 1 §3). Additive and optional so pre-existing rows
    // keep working; computeStats/completeDonation fall back to amountCents.
    giftCents: v.optional(v.number()),
    processingFeeEstimateCents: v.optional(v.number()),
    processingFeeActualCents: v.optional(v.number()),
    feeCoverCents: v.optional(v.number()),
    totalChargedCents: v.optional(v.number()),
    feeCoverMode: v.optional(v.union(v.literal("standard"), v.literal("cover"))),
    feeCoverVersion: v.optional(v.string()),
    feeQuoteVersion: v.optional(v.string()),
    platformFeeBps: v.optional(v.number()),
    feeMode: v.optional(v.union(v.literal("platform5"), v.literal("platform3"))),
    donorOverageRefundCents: v.optional(v.number()),
    platformAbsorbedCents: v.optional(v.number()),
    trueUpCents: v.optional(v.number()),
    trueUpReason: v.optional(v.string()),
    reconciledAt: v.optional(v.number()),
    paypalFeeCents: v.optional(v.number()),
    creatorCreditCents: v.optional(v.number()),
    feeReviewRequired: v.optional(v.boolean()),
    message: v.optional(v.string()),
    isAnonymous: v.boolean(),
    status: v.union(
      v.literal("pending"),
      v.literal("completed"),
      v.literal("failed"),
    ),
    stripeSessionId: v.optional(v.string()),
    stripePaymentIntentId: v.optional(v.string()),
    stripeTransferId: v.optional(v.string()),
    // Referral tracking
    referralCode: v.optional(v.string()),
    referredByCreatorId: v.optional(v.id("creators")),
    isMatchedDonation: v.optional(v.boolean()),
    matchedFromDonationId: v.optional(v.id("donations")),
    createdAt: v.number(),
  })
    .index("by_stripeSession", ["stripeSessionId"])
    .index("by_creator", ["creatorId", "createdAt"])
    .index("by_status", ["status", "createdAt"])
    .index("by_donorUser", ["donorUserId", "createdAt"])
    .index("by_donorEmail", ["donorEmail", "createdAt"]),

  // ── Subscriptions (recurring memberships) ──────────────────────────────────
  subscriptions: defineTable({
    userId: v.id("users"),
    donorEmail: v.string(),
    donorName: v.optional(v.string()),
    tierId: v.string(),
    tierName: v.string(),
    amountCents: v.number(),
    gallonsPerMonth: v.number(),
    status: v.union(
      v.literal("active"),
      v.literal("canceled"),
      v.literal("past_due"),
      v.literal("paused"),
    ),
    stripeSubscriptionId: v.optional(v.string()),
    stripeCustomerId: v.optional(v.string()),
    stripePriceId: v.optional(v.string()),
    currentPeriodEnd: v.optional(v.number()),
    canceledAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_stripeSubscription", ["stripeSubscriptionId"])
    .index("by_stripeCustomer", ["stripeCustomerId"])
    .index("by_status", ["status", "createdAt"]),

  // ── Platform-wide stats (materialized) ─────────────────────────────────────
  platformStats: defineTable({
    key: v.string(),
    totalDonationsCents: v.number(),
    totalGallons: v.number(),
    totalDonors: v.number(),
    totalCreators: v.number(),
    totalCampaigns: v.number(),
    successfulCampaigns: v.number(),
    activeSubscriptions: v.optional(v.number()),
    monthlyRecurringCents: v.optional(v.number()),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  // ── Pilot analytics (Ticket 1 §4) ─────────────────────────────────────────
  analyticsEvents: defineTable({
    eventName: v.string(),
    campaignId: v.optional(v.string()),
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
    createdAt: v.number(),
  })
    .index("by_event", ["eventName", "createdAt"])
    .index("by_campaign", ["campaignSlug", "createdAt"]),

  // ── Email notification log ─────────────────────────────────────────────────
  emailLog: defineTable({
    to: v.string(),
    subject: v.string(),
    type: v.string(),
    relatedId: v.optional(v.string()),
    status: v.union(v.literal("sent"), v.literal("failed")),
    error: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_type", ["type", "createdAt"])
    .index("by_to", ["to", "createdAt"]),

  // ── Supporter wall ──────────────────────────────────────────────────────────
  wallPosts: defineTable({
    creatorId: v.id("creators"),
    userId: v.id("users"),
    authorName: v.string(),
    body: v.string(),
    createdAt: v.number(),
  }).index("by_creator", ["creatorId", "createdAt"]),

  // ── Push notifications ──────────────────────────────────────────────────────
  notifications: defineTable({
    title: v.string(),
    body: v.string(),
    type: v.union(
      v.literal("announcement"),
      v.literal("milestone"),
      v.literal("alert"),
    ),
    targetAudience: v.union(
      v.literal("all"),
      v.literal("creators"),
      v.literal("donors"),
    ),
    link: v.optional(v.string()),
    sentBy: v.string(),
    createdAt: v.number(),
  }).index("by_created", ["createdAt"]),

  // ── Per-user read receipts for notifications ────────────────────────────────
  notificationReads: defineTable({
    userId: v.id("users"),
    notificationId: v.id("notifications"),
    readAt: v.number(),
  })
    .index("by_user", ["userId", "notificationId"])
    .index("by_notification", ["notificationId"]),

  // ── Support tickets ─────────────────────────────────────────────────────────
  supportTickets: defineTable({
    name: v.string(),
    email: v.string(),
    category: v.string(),
    subject: v.string(),
    message: v.string(),
    status: v.union(
      v.literal("open"),
      v.literal("ai_replied"),
      v.literal("needs_human"),
      v.literal("closed"),
    ),
    aiReply: v.optional(v.string()),
    source: v.optional(v.string()),
    repliedAt: v.optional(v.number()),
    lastMessageAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_status", ["status", "createdAt"])
    .index("by_email", ["email", "createdAt"]),

  // ── Support conversation log ─────────────────────────────────────────────────
  supportMessages: defineTable({
    ticketId: v.id("supportTickets"),
    role: v.union(v.literal("user"), v.literal("assistant")),
    body: v.string(),
    createdAt: v.number(),
  }).index("by_ticket", ["ticketId", "createdAt"]),

  // ── Stripe Connect V2 account mappings ──────────────────────────────────────
  stripeV2Accounts: defineTable({
    userId: v.id("users"),
    stripeAccountId: v.string(),
    stripeAccountStatus: v.union(
      v.literal("pending"),
      v.literal("active"),
      v.literal("restricted"),
    ),
    displayName: v.string(),
    contactEmail: v.string(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_stripeAccount", ["stripeAccountId"]),
  // ── Donation Matching Campaigns ─────────────────────────────────────────────
  matchCampaigns: defineTable({
    creatorId: v.id("creators"),
    sponsorName: v.string(),
    sponsorMessage: v.optional(v.string()),
    matchRatio: v.number(), // 2.0 = double, 3.0 = triple
    maxMatchGallons: v.number(), // cap
    matchedGallons: v.number(), // running total
    startsAt: v.number(),
    endsAt: v.number(),
    isActive: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_creator", ["creatorId"])
    .index("by_active", ["isActive"]),

  // PayPal webhook event ids already applied. Prevents replay from crediting twice
  // if a donation row were ever reopened; completion itself is also idempotent.
  webhookDeduplications: defineTable({
    eventKey: v.string(),
    provider: v.string(),
    processedAt: v.number(),
  }).index("by_eventKey", ["eventKey"]),
  refundRequests: defineTable({
    donationId: v.id("donations"),
    creatorId: v.id("creators"),
    requesterUserId: v.id("users"),
    requesterEmail: v.optional(v.string()),
    reason: v.string(),
    status: v.union(
      v.literal("open"),
      v.literal("approved"),
      v.literal("denied"),
    ),
    reviewNote: v.optional(v.string()),
    reviewedBy: v.optional(v.id("users")),
    reviewedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_donation", ["donationId"])
    .index("by_donation_status", ["donationId", "status"])
    .index("by_requester", ["requesterUserId"])
    .index("by_status", ["status"])
    .index("by_createdAt", ["createdAt"]),

  verificationRequests: defineTable({
    creatorId: v.id("creators"),
    userId: v.id("users"),
    requestedTier: v.union(
      v.literal("community"),
      v.literal("journalist"),
      v.literal("organization"),
      v.literal("platform"),
    ),
    details: v.string(),
    evidenceStorageIds: v.optional(v.array(v.id("_storage"))),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("revoked"),
    ),
    reviewNote: v.optional(v.string()),
    reviewedBy: v.optional(v.id("users")),
    reviewedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_creator", ["creatorId"])
    .index("by_status", ["status"])
    .index("by_createdAt", ["createdAt"]),

  verificationAudits: defineTable({
    creatorId: v.id("creators"),
    previousTier: v.string(),
    newTier: v.string(),
    actorId: v.id("users"),
    reason: v.string(),
    automated: v.boolean(),
    timestamp: v.number(),
  })
    .index("by_creator", ["creatorId"])
    .index("by_timestamp", ["timestamp"]),

  // One reserved payout. Stays pending until PayPal reports a final status.
  payoutAttempts: defineTable({
    creatorId: v.id("creators"),
    senderBatchId: v.string(),
    paypalBatchId: v.optional(v.string()),
    reservedCents: v.number(),
    sendCents: v.number(),
    status: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("failed"),
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_creator_status", ["creatorId", "status"])
    .index("by_sender", ["senderBatchId"]),
  reports: defineTable({
    creatorId: v.id("creators"),
    targetType: v.union(v.literal("campaign"), v.literal("wall_post")),
    targetId: v.optional(v.string()),
    reason: v.string(),
    details: v.optional(v.string()),
    reporterEmail: v.optional(v.string()),
    reporterUserId: v.optional(v.id("users")),
    status: v.union(
      v.literal("open"),
      v.literal("reviewing"),
      v.literal("resolved"),
      v.literal("dismissed"),
    ),
    resolutionNote: v.optional(v.string()),
    reviewedBy: v.optional(v.string()),
    reviewedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_creator", ["creatorId"])
    .index("by_createdAt", ["createdAt"]),

  reportCounts: defineTable({
    key: v.literal("queue"),
    openCount: v.number(),
  }).index("by_key", ["key"]),
});

export default schema;
