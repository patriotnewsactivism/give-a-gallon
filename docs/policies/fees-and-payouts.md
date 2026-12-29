# Fees and payouts

**DRAFT - not published - requires owner approval and legal review**

This draft is not legal, tax, or payments advice. It has not been reviewed by counsel. It describes the owner's fee decision, and it describes how the repository currently calculates fees and sends payouts. Those two things do not match yet. Do not publish this policy until the code matches it.

Code reviewed: `main` at `b65a1ff`. Payment and payout files on `main` match the older branch `remove-anthropic-dependency`. The live frontend matches `main`. The deployed Convex backend was not inspected. Where `main`'s schema disagrees with the PayPal payout functions, this draft follows the PayPal payout functions and notes the mismatch.

Fee figures below come from the owner's payments breakdown. PayPal rates can change. Source: [PayPal business fees](https://www.paypal.com/us/business/paypal-business-fees). Rates as of Dec 29, 2026. Give-A-Gallon will show current fees before payment.

## Decisions needed

1. [DECISION: payout timing language] — Do not promise debit-card delivery or a fixed arrival time unless those facts are confirmed with PayPal and the code.
2. [DECISION: holding period before first payout] — Marketing mentions a verification period. Current code has no holding period and no first-payout review.
3. [DECISION: manual payout minimum $1 and daily automatic threshold $5] — Confirm these amounts.
4. [DECISION: failed, unclaimed, and returned payouts] — Current code records pending batches as paid and has no handler for returned or unclaimed payouts.
5. [DECISION: changing the payout email] — Current code lets a signed-in creator save any PayPal email and marks the account active. There is no email-ownership check.
6. [DECISION: inactive or removed campaigns] — What happens to an unpaid balance.
7. [LEGAL ENTITY NAME] and [MAILING ADDRESS].
8. Confirm written PayPal approval to collect contributions and pay third-party creators. This draft does not assume that approval exists.

[DEFAULT - pending owner confirmation]: memberships follow the same fee rule as one-time contributions. Give-A-Gallon keeps 5%, and PayPal's processing and payout fees are passed through.

Resolved for these drafts: the platform name is Give-A-Gallon; the single contact email is `support@giveagallon.org`; campaigns go live immediately on creation with no pre-approval; new campaigns are unverified; anyone may report a campaign; Give-A-Gallon keeps 5% of the contribution; the creator also bears PayPal's checkout fee of 3.49% + $0.49 per transaction and PayPal's $0.25 payout fee; standard transfers are free; optional instant transfers pass through at 1.75% for personal accounts ($0.25 minimum, $25 maximum) or 1.5% for business accounts ($0.50 minimum), with no markup.

## 1. What a gallon is

A "gallon" is a contribution unit of $4.25. It is a platform pricing unit. It is not a promise that $4.25 equals the local pump price, and it is not a measured quantity of fuel delivered to a vehicle.

A one-time checkout accepts 1 to 1,000 gallons. The charge is gallons × $4.25.

## 2. Decided fee rule

Give-A-Gallon keeps 5% of each contribution.

The creator's share also bears:

- PayPal's checkout fee, at PayPal's published standard rate of 3.49% + $0.49 per transaction, and
- PayPal's $0.25 payout fee.

The $0.25 payout fee is charged per payout, not per contribution. A creator who batches several contributions into one payout pays that $0.25 once. The worked examples below assume one contribution per payout.

Standard transfers are free. Instant transfers are optional. If a creator chooses an instant transfer, the fee is paid to PayPal at 1.75% for a personal account, with a $0.25 minimum and a $25 maximum, or 1.5% for a business account, with a $0.50 minimum. Give-A-Gallon adds no markup.

PayPal rates can change. Source: [PayPal business fees](https://www.paypal.com/us/business/paypal-business-fees). Rates as of Dec 29, 2026. Give-A-Gallon will show current fees before payment.

Checkout should show this breakdown before the donor pays. Current checkout shows only the 5% platform fee and a "Creator receives" amount equal to the contribution minus 5%.

Small contributions can yield very little to the creator, because PayPal's checkout fee includes a fixed $0.49 per transaction. On a $4.25 contribution, the creator is left with about $3.15 if that contribution is paid out by itself.

## 3. What the code does today

The code does not yet follow section 2.

### 3.1 Collection

Donors pay Give-A-Gallon through PayPal Checkout. The PayPal order is created for the platform. The order does not name the creator as the PayPal payee. Funds are collected first by the platform, then later sent to a creator.

Checkout records a 5% platform fee (`convex/paypal.ts`, `createCheckoutSession`). The campaign checkout screen shows "Platform fee (5%)" and "Creator receives" equal to the donation minus that 5% (`src/pages/CreatorProfilePage.tsx`). It does not show PayPal's checkout fee or the payout fee.

### 3.2 Creator balance

Manual payout (`convex/paypalConnect.ts`, `requestPayout` and `getBalance`) calculates the available balance as the contribution total minus the 5% platform fee, then minus amounts already recorded as paid out. It does not subtract PayPal's checkout fee or the $0.25 payout fee.

The scheduled payout (`convex/paypalPayouts.ts` and `convex/paypalMutations.ts`) intends the same calculation: contribution total times `(1 − PLATFORM_FEE_PCT)`, minus amounts already paid out.

`convex/constants.ts` exports `PLATFORM_FEE_PERCENTAGE`, not `PLATFORM_FEE_PCT`. The scheduled-payout modules import `PLATFORM_FEE_PCT`. Until that import is fixed, the scheduled path may not run as written. The manual path hard-codes the 5% platform-fee subtraction and does not use that import.

Neither path deducts PayPal's actual checkout fee. Neither path deducts a $0.25 payout fee. Neither path stores the fee PayPal actually charged.

### 3.3 Where the money goes

Both manual options, labeled "instant" and "standard" in the dashboard, call PayPal Payouts with `recipient_type: "EMAIL"` and the creator's saved PayPal email. There is no debit-card integration and no bank-account integration in this repository.

Entering a PayPal email (`convex/paypalConnect.ts`, `startOnboarding`) saves that email and sets legacy status fields to active. The code does not check that the creator owns the email, is 18 or older, or has completed PayPal identity verification.

### 3.4 Manual payouts

A signed-in creator can request a payout of at least $1.00, up to the available balance after the 5% platform fee.

- Standard: the requested amount is sent, with no extra platform deduction in the payout request.
- Instant: the code withholds a flat 1.5% of the requested amount, with a minimum of $0.50 and a maximum of $10.00. The remainder is sent. The withheld amount is not looked up from a PayPal fee quote.

That flat deduction does not match the decided rule. The decided rule passes through PayPal's instant-transfer rate, 1.75% for personal accounts or 1.5% for business accounts, with no markup. Current code also does not send an instant transfer. Both options send a PayPal email payout.

### 3.5 Daily automatic payouts

A Convex cron named `daily-creator-payouts` runs at 00:00 UTC and calls `runWeeklyPayouts` (the function name says weekly; the schedule is daily). It pays active creators who have a PayPal email and at least $5.00 owed after the 5% platform fee. The scheduled path does not apply the 1.5% instant deduction, and it does not deduct PayPal's actual fees.

00:00 UTC is 6:00 PM Central Time during standard time and 7:00 PM Central Time during daylight time. Do not describe the run as a local-evening payout without stating the time zone.

### 3.6 What the code does not do

- No coded holding period and no first-payout verification period.
- No check that the campaign is allowed, that the creator is verified, or that the creator is 18+.
- Checkout on `main` does not check whether the creator is active.
- If PayPal client credentials are missing, `requestPayout` records the payout as successful and reduces the creator's recorded balance. That path is not limited to development.
- When PayPal returns a batch status of `SUCCESS`, `PENDING`, or `PROCESSING`, the scheduled path adds the amount to `payoutsCents`. There is no later update for returned, failed, or unclaimed items.
- There is no refund or reversal function.
- Checkout does not show the fee breakdown required by section 2.

## 4. Draft public wording (use only after code matches)

The following is proposed wording for a future fee page. It is not live.

> Give-A-Gallon keeps 5%. The rest goes to the creator after PayPal's processing and payout fees, shown before you pay.
>
> After the 5% platform fee, the creator also bears PayPal's checkout fee of 3.49% + $0.49 per transaction and PayPal's $0.25 payout fee. The payout fee is charged once per payout, not once per contribution.
>
> Creator payouts are sent by PayPal Payouts to the PayPal email the creator saved. Give-A-Gallon does not send payouts to a debit card or a bank account.
>
> A creator may request a payout of an eligible balance of at least $[DECISION: manual minimum, currently $1]. Once a day, Give-A-Gallon also sends eligible balances of at least $[DECISION: daily threshold, currently $5]. Delivery time depends on PayPal and on any review. [DECISION: holding period, or state that none is applied].
>
> Campaigns go live as soon as the creator publishes them. There is no pre-approval. New campaigns are unverified. Anyone may report a campaign. Reports are reviewed. Payouts can be frozen and campaigns can be removed. A creator may appeal. See the prohibited-campaigns draft and the verification draft.
>
> Standard transfers are free. If a creator chooses an optional instant transfer, the fee is PayPal's rate: 1.75% for a personal account ($0.25 minimum, $25 maximum) or 1.5% for a business account ($0.50 minimum), with no markup. PayPal rates can change. Rates as of Dec 29, 2026. Current fees are shown before payment.
>
> A payout can fail, be unclaimed, or be returned. [DECISION: what happens to the creator balance in each case].
>
> Changing a payout email [DECISION: verification steps before the new email can receive funds].
>
> A small contribution can leave the creator with very little after PayPal's fixed per-transaction fee.

## 5. Worked examples for the decided rule

These examples use the owner's payments breakdown. PayPal checkout fee is 3.49% + $0.49, rounded to the cent. The $0.25 payout fee is charged per payout, not per contribution. These examples assume one contribution per payout. A creator who batches contributions into one payout pays the $0.25 once.

Rates as of Dec 29, 2026. Source: [PayPal business fees](https://www.paypal.com/us/business/paypal-business-fees). PayPal rates can change. Give-A-Gallon will show current fees before payment.

### $4.25 single gallon

Math: $4.25 − $0.21 platform fee − $0.64 PayPal checkout fee − $0.25 payout fee = about $3.15.

Checkout fee: 3.49% of $4.25 = $0.148325, plus $0.49 = $0.638325, shown as $0.64.

| Line | Amount |
|---|---|
| Contribution | $4.25 |
| Give-A-Gallon keeps 5% | $0.21 |
| Less PayPal checkout fee (3.49% + $0.49) | $0.64 |
| Less PayPal payout fee, one contribution in this payout | $0.25 |
| Creator share | about $3.15 |

### $42.50 ten-gallon contribution

Math: $42.50 − $2.13 platform fee − $1.97 PayPal checkout fee − $0.25 payout fee = about $38.15.

Checkout fee: 3.49% of $42.50 = $1.48325, plus $0.49 = $1.97325, shown as $1.97.

| Line | Amount |
|---|---|
| Contribution | $42.50 |
| Give-A-Gallon keeps 5% | $2.13 |
| Less PayPal checkout fee (3.49% + $0.49) | $1.97 |
| Less PayPal payout fee, one contribution in this payout | $0.25 |
| Creator share | about $38.15 |

The 5% amounts follow checkout rounding in cents: `Math.round(amountCents × 0.05)`.

### Current-code examples, not the decided rule

Current payout code credits the contribution minus the 5% platform fee only. It does not subtract the PayPal checkout fee or the $0.25 payout fee. Those current-code figures are not the creator share under this policy.

Current instant deduction, which this policy does not adopt:

| Requested payout | Flat 1.5% in current code | Amount withheld today | Amount sent today |
|---|---|---|---|
| $1.00 | $0.02 | $0.50 (minimum) | $0.50 |
| $20.00 | $0.30 | $0.50 (minimum) | $19.50 |
| $100.00 | $1.50 | $1.50 | $98.50 |
| $1,000.00 | $15.00 | $10.00 (maximum) | $990.00 |

## 6. Membership fees

Membership prices in code are $5, $15, $30, and $75 per month (`convex/subscriptions.ts`). The membership page FAQ says the platform takes 5%.

[DEFAULT - pending owner confirmation]: memberships follow the same fee rule as one-time contributions. Give-A-Gallon keeps 5%, and PayPal's processing and payout fees are passed through. See `membership-terms.md`. This draft does not treat the FAQ as a completed allocation rule. Do not publish the membership fee default until the owner confirms it and the code matches it.

PayPal subscription products are created with category `CHARITY`. Counsel should review whether that category is accurate for a membership that lists perks.

## 7. Items that must be true before this policy is published

- Code deducts PayPal's checkout fee and the $0.25 payout fee, instead of crediting only the amount left after the 5% platform fee.
- Instant deductions, if kept, use 1.75% for personal accounts ($0.25 minimum, $25 maximum) or 1.5% for business accounts ($0.50 minimum), with no markup, instead of a flat 1.5% with a $0.50 minimum and $10 maximum.
- Checkout shows the fee breakdown before payment.
- Fee pages say PayPal rates can change, cite PayPal's fee page, and state that rates are as of Dec 29, 2026 until they are refreshed.
- One fee description on the homepage, footer, terms, support, impact page, checkout, donation-success page, emails, and support-assistant instructions.
- Payout copy that matches PayPal Payouts to a PayPal email.
- The `PLATFORM_FEE_PCT` import fixed, or scheduled payouts confirmed to work on the deployed backend.
- Simulated payouts disabled outside a clearly marked development environment.
- Refund, failed-payout, and returned-payout handling, or public copy that does not promise those outcomes.
- PayPal approval for this funds flow, confirmed in writing.
- Counsel review of money transmission, payment facilitation, and PayPal's marketplace or multiparty rules.
- Worked examples use the payments breakdown above, and they are refreshed if PayPal rates change.

## 8. Code and copy mismatches noted during review

- Marketing and `/terms` state a creator share that does not match this fee rule. Payout code and checkout currently subtract only the 5% platform fee and do not deduct PayPal's checkout fee or the $0.25 payout fee.
- Homepage, membership, dashboard, and firm-onboarding copy describe debit-card payouts or a short arrival timer. Code sends PayPal email payouts only.
- Homepage, membership, dashboard, and Terms describe instant-transfer fees that do not match the decided rates of 1.75% for personal accounts or 1.5% for business accounts, with no markup.
- Dashboard copy still says "Stripe charges" and "Transfer to Bank".
- Support-assistant instructions in `convex/supportAI.ts` still describe Stripe processing and Stripe Connect.
- `main` schema (`convex/schema.ts`) does not define several fields the PayPal functions read and write (`totalAmountCents`, `payoutsCents`, `isActive`, and others). The July 14, 2026 branch schema does define those fields. The deployed schema was not inspected.

## Contact for review

Owner: Matthew Reardon  
Operator named in current policies: We The People News  
Platform name: Give-A-Gallon  
Contracting party: [LEGAL ENTITY NAME]  
Mailing address: [MAILING ADDRESS]  
Contact: support@giveagallon.org
