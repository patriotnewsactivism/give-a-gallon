# Donation receipt email

> Draft for Matthew's review. Do not publish until the [CONFIRM] items are resolved.

**Implementation note:** Replaces the copy in `donationConfirmationHtml` / `sendDonationConfirmation` in `convex/emails.ts`. Existing fields: `donorEmail`, `donorName`, `gallons`, `amountDollars` (formatted from `amountCents`), `creatorName`, `creatorSlug`, and `estimatedMiles`. A link to the campaign is `https://www.giveagallon.org/{{creatorSlug}}`.

Send this receipt to the email address the donor enters at checkout. Payments & Security is building this checkout change. Connect completed donations to sendDonationConfirmation before using this email.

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

Give-A-Gallon keeps a 5% platform fee. The creator's share also pays PayPal's checkout fee (published by PayPal as 3.49% + $0.49; the actual amount may vary) and a $0.25 payout fee.

[See {{creatorName}}'s campaign](https://www.giveagallon.org/{{creatorSlug}}) to read the creator's updates.

This donation is a voluntary gift. Donations aren't tax-deductible unless the campaign creator is a registered 501(c)(3) organization. Donations aren't refunded, except in cases of fraud, duplicate charges, or a campaign removed before payout. [PENDING MATTHEW'S REVIEW]

Questions? Visit [Support](https://www.giveagallon.org/support) or email support@giveagallon.org.

— The Give-A-Gallon Team
