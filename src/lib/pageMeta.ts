import { SITE_URL } from "@/lib/constants";

export type PageMeta = {
  title: string;
  description: string;
  path: string;
};

export const PAGE_META: Record<string, PageMeta> = {
  "/": {
    title: "Give-A-Gallon — Fuel the people who show up",
    description:
      "Give $4.25, one gallon, to activists, journalists, and veterans who need to get somewhere important. Browse campaigns or start your own.",
    path: "/",
  },
  "/explore": {
    title: "Browse campaigns — Give-A-Gallon",
    description:
      "Find activist, journalist, veteran, and creator campaigns. Give gallons of gas money at $4.25 each.",
    path: "/explore",
  },
  "/impact": {
    title: "Impact — Give-A-Gallon",
    description:
      "See how gallons given on Give-A-Gallon support people who have to travel for the work.",
    path: "/impact",
  },
  "/membership": {
    title: "Membership — Give-A-Gallon",
    description:
      "Support Give-A-Gallon with a monthly membership and keep fuel going to people on the road.",
    path: "/membership",
  },
  "/leaderboard": {
    title: "Leaderboard — Give-A-Gallon",
    description:
      "See campaigns and supporters ranked by gallons given on Give-A-Gallon.",
    path: "/leaderboard",
  },
  "/login": {
    title: "Sign in — Give-A-Gallon",
    description: "Sign in to manage your Give-A-Gallon campaign or account.",
    path: "/login",
  },
  "/signup": {
    title: "Start a campaign — Give-A-Gallon",
    description:
      "Create a Give-A-Gallon campaign and receive gallons of gas money from supporters.",
    path: "/signup",
  },
  "/support": {
    title: "Contact and support — Give-A-Gallon",
    description:
      "Contact Give-A-Gallon for donation, campaign, payout, or account help.",
    path: "/support",
  },
  "/fees": {
    title: "Fees and payouts — Give-A-Gallon",
    description:
      "Give-A-Gallon keeps 5%. See how payment processing fees and payout fees affect the creator share.",
    path: "/fees",
  },
  "/refund": {
    title: "Refund policy — Give-A-Gallon",
    description:
      "Read the Give-A-Gallon refund policy and how to ask for a review of a donation.",
    path: "/refund",
  },
  "/privacy": {
    title: "Privacy policy — Give-A-Gallon",
    description:
      "How Give-A-Gallon collects, uses, and protects personal information.",
    path: "/privacy-policy",
  },
  "/privacy-policy": {
    title: "Privacy policy — Give-A-Gallon",
    description:
      "How Give-A-Gallon collects, uses, and protects personal information.",
    path: "/privacy-policy",
  },
  "/terms": {
    title: "Terms of service — Give-A-Gallon",
    description:
      "Terms of service for donors and campaign creators on Give-A-Gallon.",
    path: "/tos",
  },
  "/tos": {
    title: "Terms of service — Give-A-Gallon",
    description:
      "Terms of service for donors and campaign creators on Give-A-Gallon.",
    path: "/tos",
  },
  "/donation-success": {
    title: "Donation received — Give-A-Gallon",
    description: "Your Give-A-Gallon donation was received.",
    path: "/donation-success",
  },
  "/donation-cancel": {
    title: "Donation canceled — Give-A-Gallon",
    description:
      "Your Give-A-Gallon checkout was canceled. No payment was taken.",
    path: "/donation-cancel",
  },
};

export function canonicalUrl(path: string) {
  if (path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path}`;
}

export function metaForPath(pathname: string): PageMeta | null {
  if (PAGE_META[pathname]) return PAGE_META[pathname];
  return null;
}
