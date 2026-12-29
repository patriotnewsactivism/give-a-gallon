import type { Doc, Id } from "./_generated/dataModel";
import type { QueryCtx } from "./_generated/server";

export function verifiedEmail(user: Pick<Doc<"users">, "email" | "emailVerificationTime"> | null) {
  return user?.emailVerificationTime !== undefined ? user?.email?.trim().toLowerCase() : undefined;
}

// An authenticated user ID always takes precedence over a receipt address.
// Only older/guest donations without an owner can be matched by verified email.
export function canAccessDonation(
  donation: Pick<Doc<"donations">, "donorUserId" | "donorEmail">,
  userId: Id<"users">,
  user: Pick<Doc<"users">, "email" | "emailVerificationTime"> | null,
) {
  if (donation.donorUserId !== undefined) return donation.donorUserId === userId;
  const email = verifiedEmail(user);
  return !!email && donation.donorEmail?.trim().toLowerCase() === email;
}

export async function ownedCompletedDonations(ctx: QueryCtx, userId: Id<"users">) {
  const user = await ctx.db.get(userId);
  if (!user) return [];
  const email = verifiedEmail(user);
  const owned = await ctx.db.query("donations")
    .withIndex("by_donorUser", (q) => q.eq("donorUserId", userId))
    .filter((q) => q.eq(q.field("status"), "completed")).collect();
  const legacy = email ? await ctx.db.query("donations")
    .withIndex("by_donorEmail", (q) => q.eq("donorEmail", email))
    .filter((q) => q.eq(q.field("status"), "completed")).collect() : [];
  const rows = new Map<Id<"donations">, Doc<"donations">>();
  for (const row of [...owned, ...legacy]) {
    if (canAccessDonation(row, userId, user)) rows.set(row._id, row);
  }
  return [...rows.values()].sort((a, b) => b.createdAt - a.createdAt);
}
