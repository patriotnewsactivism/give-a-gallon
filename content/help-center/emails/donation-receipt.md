# Donation receipt email

> Draft for Matthew's review. Do not publish until the [CONFIRM] items are resolved.

**Implementation note:** Replaces the copy in `donationConfirmationHtml` / `sendDonationConfirmation` in `convex/emails.ts`. Existing fields: `donorEmail`, `donorName`, `gallons`, `amountDollars` (formatted from `amountCents`), `creatorName`, `creatorSlug`, and `estimatedMiles`. A link to the campaign is `https://www.giveagallon.org/{{creatorSlug}}`.

The current donation form doesn't collect a donor email or attach the signed-in donor. Nothing in the current code calls `sendDonationConfirmation`. [CONFIRM: How will donors' email addresses be collected so we can send receipts, and are any receipt emails currently being sent?]

Use a fallback greeting if the donor is anonymous and `donorName` is empty. Also adjust singular/plural wording for one gallon.

**To:** {{donorEmail}}

**Subject:** Your receipt: {{gallons}} gallons for {{creatorName}}

**Preview text:** Thanks for helping {{creatorName}} get where the work is.

---

Thank you, {{donorName}}!

Your donation to **{{creatorName}}** went through. Here's your receipt.

| | |
| --- | --- |
| Campaign | {{creatorName}} |
| Gallons given | {{gallons}} |
| Amount paid | {{amountDollars}} |
| Estimated miles | ~{{estimatedMiles}} miles |

Platform fee: [CONFIRM: fee per Payments & Security Bot]. PayPal processing fee: [CONFIRM: fee per Payments & Security Bot]. Creator receives: [CONFIRM: fee per Payments & Security Bot].

[See {{creatorName}}'s campaign](https://www.giveagallon.org/{{creatorSlug}}) to read the creator's updates.

This donation is a voluntary gift. Donations aren't tax-deductible unless the campaign creator is a registered 501(c)(3) organization. Donations are generally non-refundable under our [Terms of Service](https://www.giveagallon.org/terms).

Questions? Visit [Support](https://www.giveagallon.org/support) or email support@giveagallon.org.

— The Give-A-Gallon Team
