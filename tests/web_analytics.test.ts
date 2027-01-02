import { describe, expect, it } from "vitest";
import { filterWebAnalytics } from "../src/lib/webAnalytics";

const origin = "https://example.test";

describe("Vercel web analytics privacy filter", () => {
  it.each([
    ["/", "/"],
    ["/explore?ref=private-code#section", "/explore"],
    ["/impact/?email=test%40example.test", "/impact"],
    ["/sample-person-campaign?ref=private-code", "/campaign"],
    ["/embed/sample-person-campaign", "/embed/campaign"],
  ])("counts %s as %s", (input, expected) => {
    expect(
      filterWebAnalytics({ type: "pageview", url: origin + input }),
    ).toEqual({
      type: "pageview",
      url: origin + expected,
    });
  });

  it.each([
    "/login?token=secret",
    "/SIGNUP/",
    "/start",
    "/donation-success?token=secret&PayerID=private",
    "/donation-cancel",
    "/dashboard",
    "/settings",
    "/my-impact",
    "/referrals",
    "/admin",
    "/sample-person-campaign/join",
    "/api/auth",
  ])("does not count %s", path => {
    expect(
      filterWebAnalytics({ type: "pageview", url: origin + path }),
    ).toBeNull();
  });

  it("drops malformed URLs and custom events", () => {
    expect(
      filterWebAnalytics({ type: "pageview", url: "not a URL" }),
    ).toBeNull();
    expect(filterWebAnalytics({ type: "event", url: origin })).toBeNull();
  });
});
