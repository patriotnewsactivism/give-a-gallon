# Fees and payouts

**DRAFT - not published - requires owner approval and legal review**

This draft is not legal, tax, or payments advice. It has not been reviewed by counsel. It describes how the repository currently calculates fees and sends payouts, and it lists the decisions that must be made before any public fee page is published.

Code reviewed: `main` at `b65a1ff`. Payment and payout files on `main` match the older branch `remove-anthropic-dependency`. The live frontend matches `main`. The deployed Convex backend was not inspected. Where `main`'s schema disagrees with the PayPal payout functions, this draft follows the PayPal payout functions and notes the mismatch.

## Decisions needed

1. [DECISION: platform fee 5%] — Keep the 5% platform fee that checkout and payout code use today, or change the fee and then change the code.
2. [DECISION: creator share 95% of gross, matching current payout code] or [DECISION: creator share about 92% after a separate processing deduction]. Marketing currently says 92%. Payout code currently calculates 95%. If 92% is the intended split, change the code before publishing that number.
3. [DECISION: who pays PayPal Checkout processing fees] — Platform absorbs them from the platform fee, or they are deducted from the creator. Current payout code does not deduct a separate processing fee from the creator. No code records the actual PayPal fee.
4. [DECISION: keep, drop, or reprice the optional "instant" payout deduction] — Current code withholds 1.5% of the requested amount, minimum $0.50, maximum $10. Both "instant" and "standard" send the same PayPal Payout to the creator's PayPal email.
5. [DECISION: payout timing language] — Do not promise debit-card delivery, "~30 minutes," or "1–2 business days" unless those facts are confirmed with PayPal and the code.
6. [DECISION: holding period before first payout] — Marketing mentions a verification period. Current code has no holding period and no first-payout review.
7. [DECISION: manual payout minimum $1 and daily automatic threshold $5] — Confirm these amounts.
8. [DECISION: failed, unclaimed, and returned payouts] — Current code records pending batches as paid and has no handler for returned or unclaimed payouts.
9. [DECISION: changing the payout email] — Current code lets a signed-in creator save any PayPal email and marks the account active. There is no email-ownership check.
10. [DECISION: inactive or removed campaigns] — What happens to an unpaid balance.
11. [LEGAL ENTITY NAME] and [MAILING ADDRESS].
12. Confirm written PayPal approval to collect contributions and pay third-party creators. This draft does not assume that approval exists.

Resolved for these drafts: the platform name is Give-A-Gallon; the single contact email is `support@giveagallon.org`; campaigns go live immediately on creation with no pre-approval; new campaigns are unverified; anyone may report a campaign.

## 1. What a gallon is

A "gallon" is a contribution unit of $4.25. It is a platform pricing unit. It is not a promise that $4.25 equals the local pump price, and it is not a measured quantity of fuel delivered to a vehicle.

A one-time checkout accepts 1 to 1,000 gallons. The charge is gallons × $4.25.

## 2. What the code does today

### 2.1 Collection

Donors pay Give-A-Gallon through PayPal Checkout. The PayPal order is created for the platform. The order does not name the creator as the PayPal payee. Funds are collected first by the platform, then later sent to a creator.

Checkout records a 5% platform fee (`convex/paypal.ts`, `createCheckoutSession`). The campaign checkout screen shows "Platform fee (5%)" and "Creator receives" equal to the donation minus that 5% (`src/pages/CreatorProfilePage.tsx`).

### 2.2 Creator balance

Manual payout (`convex/paypalConnect.ts`, `requestPayout` and `getBalance`) calculates the available balance as:

`round(total donations in cents × 0.95) − amounts already recorded as paid out`

The scheduled payout (`convex/paypalPayouts.ts` and `convex/paypalMutations.ts`) intends the same 95% calculation:

`total donations × (1 − PLATFORM_FEE_PCT) − amounts already paid out`

`convex/constants.ts` exports `PLATFORM_FEE_PERCENTAGE`, not `PLATFORM_FEE_PCT`. The scheduled-payout modules import `PLATFORM_FEE_PCT`. Until that import is fixed, the scheduled path may not run as written. The manual path hard-codes 0.95 and does not use that import.

Neither path deducts a separate ~3% processing fee. Neither path stores the fee PayPal actually charged.

[DECISION: creator share 95% of gross, matching current payout code]

If the published split stays 95%, public copy should stop saying 92%. If the published split is 92%, payout code must deduct the extra amount before any page says 92%.

### 2.3 Where the money goes

Both manual options, labeled "instant" and "standard" in the dashboard, call PayPal Payouts with `recipient_type: "EMAIL"` and the creator's saved PayPal email. There is no debit-card integration and no bank-account integration in this repository.

Entering a PayPal email (`convex/paypalConnect.ts`, `startOnboarding`) saves that email and sets legacy status fields to active. The code does not check that the creator owns the email, is 18 or older, or has completed PayPal identity verification.

### 2.4 Manual payouts

A signed-in creator can request a payout of at least $1.00, up to the available 95% balance.

- Standard: the requested amount is sent, with no extra platform deduction in the payout request.
- Instant: the code withholds 1.5% of the requested amount, with a minimum of $0.50 and a maximum of $10.00. The remainder is sent. The withheld amount is not looked up from a PayPal fee quote.

[DECISION: keep, drop, or reprice the optional "instant" payout deduction]

If the deduction stays, public copy must state the actual formula and must not describe it as PayPal's "~3%" fee, Stripe's fee, or a pass-through of an actual PayPal charge. If the deduction is dropped, remove the instant option from the dashboard and marketing.

PayPal charges the sender for Payouts. This draft does not state PayPal's current payout price. Confirm the current price with PayPal before publishing any "at cost" claim.

### 2.5 Daily automatic payouts

A Convex cron named `daily-creator-payouts` runs at 00:00 UTC and calls `runWeeklyPayouts` (the function name says weekly; the schedule is daily). It pays active creators who have a PayPal email and at least $5.00 owed under the 95% calculation. The scheduled path does not apply the 1.5% instant deduction.

00:00 UTC is 6:00 PM Central Time during standard time and 7:00 PM Central Time during daylight time. Do not describe the run as a local-evening payout without stating the time zone.

### 2.6 What the code does not do

- No coded holding period and no first-payout verification period.
- No check that the campaign is allowed, that the creator is verified, or that the creator is 18+.
- Checkout on `main` does not check whether the creator is active.
- If PayPal client credentials are missing, `requestPayout` records the payout as successful and reduces the creator's recorded balance. That path is not limited to development.
- When PayPal returns a batch status of `SUCCESS`, `PENDING`, or `PROCESSING`, the scheduled path adds the amount to `payoutsCents`. There is no later update for returned, failed, or unclaimed items.
- There is no refund or reversal function.

## 3. Draft public wording (use only after the decisions above)

The following is proposed wording for a future fee page. It is not live. Bracketed items must be filled in.

> Give-A-Gallon collects your contribution through PayPal. [DECISION: platform fee 5%] is deducted. [DECISION: creator share]. Give-A-Gallon [DECISION: who pays PayPal Checkout processing fees].
>
> Creator payouts are sent by PayPal Payouts to the PayPal email the creator saved. Give-A-Gallon does not send payouts to a debit card or a bank account.
>
> A creator may request a payout of an eligible balance of at least $[DECISION: manual minimum, currently $1]. Once a day, Give-A-Gallon also sends eligible balances of at least $[DECISION: daily threshold, currently $5]. Delivery time depends on PayPal and on any review. [DECISION: holding period, or state that none is applied].
>
> Campaigns go live as soon as the creator publishes them. There is no pre-approval. New campaigns are unverified. Anyone may report a campaign. Reports are reviewed. Payouts can be frozen and campaigns can be removed. A creator may appeal. See the prohibited-campaigns draft and the verification draft.
>
> [DECISION: instant payout deduction — omit this paragraph if the option is removed. If kept: "If a creator chooses the optional faster payout, Give-A-Gallon deducts [formula]. That deduction is a platform charge. It is not a quote of PayPal's fee."]
>
> A payout can fail, be unclaimed, or be returned. [DECISION: what happens to the creator balance in each case].
>
> Changing a payout email [DECISION: verification steps before the new email can receive funds].

## 4. Worked examples from current code

These examples use the payout math in `convex/paypalConnect.ts`. They are not a promise of what a creator will receive after PayPal's own fees, holds, or currency conversion.

| Donation | 5% platform fee | 95% creator balance before any optional payout deduction |
|---|---|---|
| $4.25 (1 gallon) | $0.21 | $4.04 |
| $12.75 (3 gallons) | $0.64 | $12.11 |
| $42.50 (10 gallons) | $2.13 | $40.38 |

Checkout currently shows the same 5% / 95% figures. It does not show 92%.

Optional instant deduction on a requested payout, using current code:

| Requested payout | 1.5% | Amount withheld | Amount sent |
|---|---|---|---|
| $1.00 | $0.02 | $0.50 (minimum) | $0.50 |
| $20.00 | $0.30 | $0.50 (minimum) | $19.50 |
| $100.00 | $1.50 | $1.50 | $98.50 |
| $1,000.00 | $15.00 | $10.00 (maximum) | $990.00 |

## 5. Membership fees

Membership prices in code are $5, $15, $30, and $75 per month (`convex/subscriptions.ts`). The membership page FAQ says the platform takes 5%. This draft does not treat that FAQ as a completed allocation rule. See `membership-terms.md`.

PayPal subscription products are created with category `CHARITY`. Counsel should review whether that category is accurate for a membership that lists perks.

## 6. Items that must be true before this policy is published

- One fee number on the homepage, footer, terms, support, impact page, checkout, donation-success page, emails, and support-assistant instructions.
- Payout copy that matches PayPal Payouts to a PayPal email.
- The `PLATFORM_FEE_PCT` import fixed, or scheduled payouts confirmed to work on the deployed backend.
- Simulated payouts disabled outside a clearly marked development environment.
- Refund, failed-payout, and returned-payout handling, or public copy that does not promise those outcomes.
- PayPal approval for this funds flow, confirmed in writing.
- Counsel review of money transmission, payment facilitation, and PayPal's marketplace or multiparty rules.

## 7. Code and copy mismatches noted during review

- Marketing and `/terms` say creators receive about 92% after a 5% platform fee and ~3% processing. Payout code and checkout use 95% / 5% and do not deduct ~3%.
- Homepage, membership, dashboard, and firm-onboarding copy describe debit-card or ~30-minute payouts. Code sends PayPal email payouts only.
- Homepage says instant transfers cost PayPal "~3%". Membership copy says "~1.5%". Dashboard instant math uses 1.5%. Terms say "~3% (PayPal processing fee)".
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
