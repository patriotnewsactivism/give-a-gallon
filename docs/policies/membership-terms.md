# Membership terms

**DRAFT - not published - requires owner approval and legal review**

This draft is not legal advice. It has not been reviewed by counsel. It is not a live policy. `/membership` currently sells monthly plans and has FAQ text. It does not show a full auto-renewal disclosure.

Pause new membership sales until subscription recording, cancellation, and any promised allocation can be verified. The current code creates a PayPal subscription and does not store it.

## Decisions needed

1. [DECISION: pooled-fund allocation rule] — The membership FAQ says monthly gallons pool into a platform fuel fund and flow to the most urgent active campaigns. No allocation code was found. Tier cards say the member can direct gallons to campaigns.
2. [DECISION: allocation timing] — When pooled money is sent to creators.
3. [DECISION: what happens to undistributed pooled money] if a campaign is removed, the platform closes, or no campaign meets the allocation rule.
4. [DECISION: which listed perks are real today]. Several perks, including badges, voting, a direct line to the team, and instant creator payouts, are not implemented in the membership code.
5. [DECISION: membership refunds] for a charge that already succeeded.
6. [DECISION: price-change notice].
7. [LEGAL ENTITY NAME] and [MAILING ADDRESS].
8. Counsel review of auto-renewal consent, cancellation, and reminder rules before these terms are published.

[DEFAULT - pending owner confirmation]: memberships follow the same fee rule as one-time contributions. Give-A-Gallon keeps 5%, and PayPal's processing and payout fees are passed through.

Resolved for these drafts: platform name Give-A-Gallon; contact `support@giveagallon.org`; one-time contributions use a 5% platform fee, with the creator share equal to 95% of the contribution less PayPal's processing and payout fees.

## 1. Plans and prices

Code in `convex/subscriptions.ts` defines:

| Plan | Price | Gallons listed on the membership page |
|---|---|---|
| Fuel Supporter | $5 per month | 1 |
| Community Builder | $15 per month | 3 |
| Freedom Partner | $30 per month | 7 |
| Impact Champion | $75 per month | 17 |

A gallon is a $4.25 contribution unit. The dollar prices above are the amounts in the subscription code. The gallon counts on the page do not all equal price ÷ $4.25. For example, $30 is about 7.06 gallons at $4.25, and the page lists 7. Confirm the public gallon counts before publishing them as a promise.

A signed-in user starts checkout. PayPal hosts the subscription approval. The plan is created with monthly billing and `total_cycles: 0`, which means the subscription continues until it is canceled.

PayPal product creation uses category `CHARITY`. Membership pages list perks. Counsel should review whether `CHARITY` is the right PayPal category.

## 2. Auto-renewal

Proposed disclosure, to be shown before the member is sent to PayPal:

> Your Give-A-Gallon membership renews automatically each month at $[price] through PayPal until you cancel. You will be charged on the same billing cycle each month. You can cancel on the membership page after cancellation is working, or in your PayPal account. Canceling stops future charges. See the refund section for charges that already succeeded.

Do not publish this disclosure until the price, the cancellation path, and the refund rule are confirmed.

The current membership page does not show this disclosure before checkout. The subscribe button sends the user to PayPal.

## 3. Where monthly money goes

The tier cards currently say things such as "1 gallon/month to any campaign" and "3 gallons/month to split across campaigns." The FAQ says:

> Right now monthly gallons pool into the platform fuel fund and flow to the most urgent active campaigns. Campaign-level allocation is coming soon.

Those two descriptions conflict. The repository has no function that distributes membership payments to campaigns.

[DECISION: pooled-fund allocation rule]

Proposed wording after the decision, if funds stay pooled:

> Monthly contributions are pooled. Give-A-Gallon distributes the pooled amount to active campaigns according to [criteria]. You do not choose individual campaigns.

Proposed wording if members will choose campaigns:

> You choose the campaign or campaigns that receive your monthly gallons. [Describe the choice and the deadline.]

[DECISION: allocation timing]

Campaigns that receive pooled funds go live without pre-approval and start unverified. Anyone may report a campaign. A reported campaign can have payouts frozen.

## 4. Fees

The membership FAQ says Give-A-Gallon takes 5% to cover PayPal fees, server costs, and platform development, and that the rest goes to creators via PayPal Payouts.

For one-time contributions, the decided rule is: Give-A-Gallon keeps 5%. The creator share is 95% of the contribution, less PayPal's actual checkout processing fee and PayPal's payout fee. See `fees-and-payouts.md`.

[DEFAULT - pending owner confirmation]: memberships follow that same fee rule. Give-A-Gallon keeps 5%, and PayPal's processing and payout fees are passed through. The amount that remains after those fees is not a flat 92% or a flat 95%.

Current one-time payout code calculates a flat 95% and does not deduct PayPal's actual fees. Membership payments are not written into campaign donation totals by the subscription code on `main`. Do not tell members that a specific campaign received their monthly payment until allocation exists and is recorded. Do not describe the creator share as a flat 92% or a flat 95%. Do not publish the membership fee default until the owner confirms it and the code matches it.

## 5. Perks

List only perks that exist on the day the terms are published.

Current page perks that need a yes-or-no from the owner include supporter badges, impact digests, weekly updates, early access, instant creator payouts, feature voting, a monthly transparency report, a direct line to the platform team, an annual impact report, and founding-member recognition.

The $30 and $75 tiers currently promise creators "Instant payouts — get paid in ~30 min, not days." Membership does not change payout code. Payouts go to a PayPal email. Remove that perk unless a real membership-linked payout feature is built and described accurately.

[DECISION: which listed perks are real today]

## 6. Cancellation

Proposed rule:

> You may cancel at any time. Cancellation stops the next renewal. You keep any membership recognition through the end of the period already paid, unless a refund is issued.

The membership page has a cancel button, and it calls `subscriptions.cancelSubscription`. That function looks up an active subscription record for the signed-in user. `createSubscriptionRecord` exists and has no caller in the repository. No subscription webhook handler stores the PayPal subscription after approval. If no record exists, cancellation fails with "No active subscription found."

The FAQ says a member can cancel "from this page or your dashboard." The dashboard has no membership-cancel control.

Until recording and cancellation work, tell members to cancel in PayPal, and do not promise dashboard cancellation.

PayPal's own subscription management remains available to the payer under PayPal's terms. Confirm the current PayPal cancellation path before naming the screens.

## 7. Failed payments

PayPal plan settings in code set `payment_failure_threshold` to 3 and `auto_bill_outstanding` to true. Describe the actual PayPal retry behavior only after it is confirmed in the PayPal account.

## 8. Refunds

[DECISION: membership refunds]

Proposed starting point: a duplicate or unauthorized membership charge is reviewed under `refund-and-chargeback-policy.md`. A charge that succeeded before cancellation is not automatically refunded.

Contact: `support@giveagallon.org`.

## 9. Price changes

[DECISION: price-change notice]

Proposed rule: Give-A-Gallon will email members before a price change takes effect, and the new price applies only after that notice and any consent the law requires. Counsel should set the notice period.

## 10. Undistributed money

[DECISION: what happens to undistributed pooled money]

## 11. Taxes

Membership payments are generally not tax-deductible. Memberships list perks, which can matter for tax treatment. See `tax-and-1099-notes.md`. This draft does not decide deductibility.

## 12. Code gaps that block these terms

- `createSubscriptionRecord` is never called.
- No handler stores `BILLING.SUBSCRIPTION.*` or payment events for subscriptions.
- Cancellation depends on the missing stored record, and it reads a field still named `stripeSubscriptionId`.
- `getSubscriptionStats` is a public query.
- No pooled-fund allocation exists.
- Checkout does not record acceptance of membership terms.

## Contact

Give-A-Gallon  
[LEGAL ENTITY NAME]  
[MAILING ADDRESS]  
Email: support@giveagallon.org
