import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { encodeQrMatrix } from "../src/components/CampaignQrCode";

// Reference matrices generated using qrcode 1.5.4, byte mode, EC-L, mask 0.
describe("campaign QR code", () => {
  it.each([
    ["https://a.test/x", 21, "42a1b0330c4db2b1b2a7d3636a81902c4029cec1871fa43ee1e79e0ec8218453"],
    ["https://example.com/abc", 25, "b0a32158456408b3820b0a5fcfd2ec80ca0e5f222e9030998906b5f0f818c1cd"],
    ["https://www.giveagallon.org/heath", 29, "7cf04981ae1589b06d33304528c4aa8b09977d5e794c2d88c93b93e2e030c654"],
    ["https://www.giveagallon.org/independent-journalism-campaign", 33, "2f894e807e7e3096270d1b66310308be8d41b32f63b2684474416d852f02fc32"],
    ["https://www.giveagallon.org/" + "b".repeat(75), 37, "3db9c0740bb7c2564c54f4757bf5c5f6fe80001a5fa2837f61215ed8a80922b2"],
  ] as const)("generates the standard matrix for %s", (url, size, hash) => {
    const matrix = encodeQrMatrix(url);
    expect(matrix?.length).toBe(size);
    expect(createHash("sha256").update(matrix!.flat().map(Number).join("")).digest("hex")).toBe(hash);
  });

  it("returns null rather than generating an invalid over-capacity QR", () => {
    expect(encodeQrMatrix("x".repeat(107))).toBeNull();
  });
});
