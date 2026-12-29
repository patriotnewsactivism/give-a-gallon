import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

function src(path: string) {
  return readFileSync(path, "utf8");
}

describe("authorization guards", () => {
  it("registers the test auth provider only when ALLOW_TEST_AUTH is true", () => {
    const auth = src("convex/auth.ts");
    expect(auth).toContain('process.env.ALLOW_TEST_AUTH === "true"');
    expect(auth).toContain("testAuthEnabled");
  });

  it("checks milestone and match-campaign ownership", () => {
    expect(src("convex/milestones.ts")).toContain(
      "existing.creatorId !== creator._id",
    );
    expect(src("convex/matching.ts")).toContain(
      "Only the campaign owner can create a match",
    );
    expect(src("convex/matching.ts")).toContain(
      "Only the campaign owner can deactivate a match",
    );
  });

  it("derives verification-tier admin identity from the session", () => {
    const creators = src("convex/creators.ts");
    expect(creators).toContain("getAuthUserId");
    expect(creators).not.toContain("adminUserId: v.id");
  });
});
