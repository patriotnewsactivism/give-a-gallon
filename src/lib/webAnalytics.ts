import type { BeforeSendEvent } from "@vercel/analytics/react";

const publicPages = new Set([
  "/",
  "/explore",
  "/impact",
  "/membership",
  "/leaderboard",
  "/privacy",
  "/privacy-policy",
  "/terms",
  "/tos",
  "/support",
  "/fees",
  "/refund",
  "/refund-policy",
  "/browse",
  "/campaigns",
]);

const privatePages = new Set([
  "/login",
  "/signup",
  "/start",
  "/donation-success",
  "/donation-cancel",
  "/dashboard",
  "/settings",
  "/my-impact",
  "/referrals",
  "/admin",
]);

// Count public traffic without sending checkout/auth URLs, referral parameters,
// or individual campaign identifiers to the analytics service.
export function filterWebAnalytics(
  event: BeforeSendEvent,
): BeforeSendEvent | null {
  if (event.type !== "pageview") return null;
  try {
    const url = new URL(event.url);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const path = url.pathname.toLowerCase().replace(/\/+$/, "") || "/";
    if (privatePages.has(path)) return null;
    let analyticsPath: string;
    if (publicPages.has(path)) {
      analyticsPath = path;
    } else if (/^\/embed\/[a-z0-9-]+$/.test(path)) {
      analyticsPath = "/embed/campaign";
    } else if (/^\/[a-z0-9-]+$/.test(path)) {
      analyticsPath = "/campaign";
    } else {
      return null;
    }
    return { type: "pageview", url: url.origin + analyticsPath };
  } catch {
    return null;
  }
}
