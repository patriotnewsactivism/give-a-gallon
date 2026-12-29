# Payout sent email

> Draft for Matthew's review. Do not publish until the [CONFIRM] items are resolved.

**Implementation note:** There's no dedicated payout email in `convex/emails.ts`. The payout requests pass a subject and message to PayPal in `convex/paypalPayouts.ts` and `convex/paypalConnect.ts`. Fields below map to existing data: `displayName` (creator), `slug` (creator), `payoutAmountUSD` (`convex/paypalPayouts.ts`), and `payoutId` (returned by `convex/paypalConnect.ts`). Proposed new field: `creatorEmail`, for the creator's account email.

Send only after the payout has actually been submitted to PayPal. Don't send this for a simulated payout. [CONFIRM: When should welcome, donation receipt, payout sent, and campaign live emails be sent, once they are connected to the site?]

**To:** {{creatorEmail}}

**Subject:** Your Give-A-Gallon payout of {{payoutAmountUSD}} is on its way

**Preview text:** Check your PayPal account for your campaign payout.

---

Hi {{displayName}},

We submitted a payout of **{{payoutAmountUSD}}** to the PayPal email you added to Give-A-Gallon.

Payout ID: {{payoutId}}

[CONFIRM: When are payouts sent, and how long do they take to arrive in PayPal?]

You can check [Your Tank](https://www.giveagallon.org/dashboard) for your balance. If you don't see the payout in PayPal, visit [Support](https://www.giveagallon.org/support) and include the payout ID above.

When you've used the fuel, let your supporters know what it made possible. Open [Your Tank](https://www.giveagallon.org/dashboard) and select **Post a campaign update…**. Your update will appear on [your campaign page](https://www.giveagallon.org/{{slug}}).

Thanks for showing up.

— The Give-A-Gallon Team
