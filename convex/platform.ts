import { query } from "./_generated/server";
import { getStatsFromCtx } from "./stats";

/**
 * Canonical platform statistics for /impact.
 *
 * Delegates to convex/stats.ts so /impact, the homepage counters, /leaderboard
 * and campaign totals all use the same aggregation and definitions.
 *
 * The old implementation read a materialized `platformStats` document that was
 * stale (zeros) and counted creators as campaigns. A failed query now returns
 * { ok: false } instead of zeros so the page can show a retry/error state.
 */
export const getStats = query({
  args: {},
  handler: async (ctx) => getStatsFromCtx(ctx),
});