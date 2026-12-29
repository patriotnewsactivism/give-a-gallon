# Give-A-Gallon compliance policy drafts

**DRAFT - not published - requires owner approval and legal review**

## Decisions needed

1. [LEGAL ENTITY NAME]
2. [MAILING ADDRESS]
3. [DEFAULT - pending owner confirmation]: memberships follow the same fee rule as one-time contributions. Give-A-Gallon keeps 5%, and PayPal's processing and payout fees are passed through.
4. [DEFAULT - pending owner review]: the appeal response window is 7 days.
5. [DEFAULT - pending owner review]: refunds are available only for fraud or unauthorized charges, duplicate charges, or a campaign removed before payout. Otherwise contributions are non-refundable. This does not limit donors' PayPal or card-issuer dispute rights.

See "Decisions Matthew still needs to make" below. Each policy file also has its own list. Resolved items are not repeated as open decisions: name Give-A-Gallon, contact `support@giveagallon.org`, immediate publishing with no pre-approval, unverified new campaigns, the report queue, verification by request form, and the fee rule in `fees-and-payouts.md`.

These files are drafts for Matthew Reardon and a lawyer. They are not legal, tax, or payments advice. They have not been reviewed by counsel. They do not claim that Give-A-Gallon complies with any law, PayPal rule, or card-network rule.

Nothing in this folder is linked from the site. This pull request does not change routes, live pages, marketing copy, payment code, or the footer. Do not merge it to publish these drafts.

Code baseline: repository `main` at `b65a1ff`. The live frontend matches that frontend. The deployed Convex backend, PayPal account settings, and real transactions were not inspected.

Owner decisions already applied in these drafts:

- Platform name: Give-A-Gallon
- Single contact email: `support@giveagallon.org`
- Campaigns go live immediately on creation. There is no pre-approval.
- New campaigns are unverified.
- Anyone may report a campaign. Reports are reviewed. Payouts can be frozen and campaigns removed. Creators may appeal.
- Creators request verification through a request form.
- Viewpoint-neutral campaign standard: Give-A-Gallon will not remove a campaign or withhold a payout because of viewpoint, political position, journalism, or criticism. Removals and holds are limited to fraud or misrepresentation, illegal activity, payment-processor rule violations, and valid legal process. Creators get the specific reason and an appeal. PayPal and other providers may still restrict accounts or funds on their own.
- Owner-approved homepage headline about gofuckme.com, with a required dated footnote. Not published in this PR. Legal review is still recommended before publication.
- Fee rule: Give-A-Gallon keeps 5% of the contribution. The creator also bears PayPal's checkout fee of 3.49% + $0.49 per transaction and PayPal's $0.25 payout fee. The payout fee is charged per payout, not per contribution. A $4.25 contribution paid out by itself leaves about $3.15. A $42.50 contribution paid out by itself leaves about $38.15. Standard transfers are free. Optional instant transfers are 1.75% for personal accounts ($0.25 minimum, $25 maximum) or 1.5% for business accounts ($0.50 minimum), with no markup. PayPal rates can change. Source: PayPal business fees. Rates as of Dec 29, 2026. Give-A-Gallon will show current fees before payment.
- [DEFAULT - pending owner confirmation]: memberships follow the same fee rule as one-time contributions. Give-A-Gallon keeps 5%, and PayPal's processing and payout fees are passed through.

Still placeholders: [LEGAL ENTITY NAME], [MAILING ADDRESS], and the open `[DECISION: ...]` items in each file.

## Index

| File | Purpose |
|---|---|
| [fees-and-payouts.md](fees-and-payouts.md) | Decided fee rule, current code mismatch, and worked examples for $4.25 and $42.50 |
| [refund-and-chargeback-policy.md](refund-and-chargeback-policy.md) | Refunds, unauthorized charges, disputes, and holds. Builds on the unpublished June 24, 2026 page on `claude/compassionate-carson-44ceay` |
| [prohibited-campaigns-and-fund-use.md](prohibited-campaigns-and-fund-use.md) | Viewpoint-neutral standard, PayPal Acceptable Use categories, political / legal-defense / bail / medical / disaster rules, fund use, reports, freezes, removal, appeals |
| [creator-verification-tiers.md](creator-verification-tiers.md) | Unverified default, request-form review, proposed tier criteria, name and key mismatches, non-endorsement |
| [membership-terms.md](membership-terms.md) | Auto-renewal, pooled allocation, cancellation, refunds |
| [tax-and-1099-notes.md](tax-and-1099-notes.md) | Deductibility, creator tax, forms, receipts |
| [terms-of-service-redline.md](terms-of-service-redline.md) | Section-by-section edits to `src/pages/TermsOfServicePage.tsx`, including a proposed Viewpoint-Neutral Campaign Policy. The page itself is unchanged |
| [privacy-policy-redline.md](privacy-policy-redline.md) | Section-by-section edits to `src/pages/PrivacyPolicyPage.tsx`. The page itself is unchanged |
| [site-claims-corrections.md](site-claims-corrections.md) | Risky live claims, file and line, suggested replacement, severity, plus the approved unpublished homepage headline and a viewpoint tagline |

## Needs a lawyer

These topics need counsel. The drafts flag them and do not resolve them.

1. **Money transmission, payment facilitation, and PayPal approval.** Give-A-Gallon collects contributions into its own PayPal flow, holds creator balances, describes a pooled membership fund, and pays creators by PayPal Payouts. Current Terms say the platform is "not a party to donations." Counsel should review federal money-services rules, state licensing, including Mississippi, segregation of funds, platform closure, and whether the product should move to a PayPal multiparty or approved-platform product. PayPal's Acceptable Use Policy requires pre-approval for payment facilitators, marketplaces, and charities collecting donations. PayPal Payouts also requires permission. No written PayPal approval was available for this draft. PayPal subscription products in code use category `CHARITY`.
2. **Legal entity.** Current pages name We The People News and give no entity type or mailing address. Counsel should identify [LEGAL ENTITY NAME] and [MAILING ADDRESS], and review acceptance, indemnity, liability cap, and conflicts between marketing and Terms.
3. **Tax.** Deductibility, especially any future confirmed charity campaign; tax treatment of creator payouts; membership perks; who issues Forms 1099-K or other forms; W-9/W-8 collection; backup withholding. Current code collects no tax forms and issues no 1099s. Do not rely on old IRS thresholds.
4. **Political and legal-defense campaigns.** Homepage copy mentions city-council travel and canvassing. The constitutional-rights category mentions legal battles. Counsel should review campaign-finance limits, reporting, foreign donors, bail, and fundraising for legal defense.
5. **State charitable solicitation.** The `.org` domain, disaster relief, veterans, family emergency categories, and any pooled fund may trigger state charitable-solicitation or crowdfunding-platform rules. Creators may be in more than one state.
6. **Privacy and CCPA/CPRA.** Counsel should decide which privacy laws apply. Donation history can reveal political views and associations. Review public display, deletion, retention, AI processing of support messages, and the age rules (Terms say 18; the privacy page discusses under-13 collection).
7. **Auto-renewal and advertising.** Membership renewal, consent, cancellation, and reminder rules. Fee and payout advertising must match the code and one another.
8. **Viewpoint-neutral campaign commitment.** The proposed public commitment is a contractual promise. Counsel should review it for enforceability and liability, including what happens when PayPal or another provider restricts an account or funds, how notice and appeal work, and how the promise interacts with fraud, illegal-activity, and court-order removals. The drafts avoid absolute guarantees such as "campaigns are safe" or "never removed."
9. **GoFundMe comparison headline.** The owner approved the headline "GoFundMe bought gofuckme.com so nobody else could say it. We built the alternative instead." Counsel should review it before publication, including trademark, comparative-advertising, and whether the registration record supports the wording. The required footnote is: "Per public domain registration records as of [DATE]. Give-A-Gallon is not affiliated with GoFundMe, Inc."
10. **Narrowed legal-removal clause.** The proposed Terms allow legal removal only under a binding court order or a specific legal obligation, such as a properly submitted DMCA notice handled under the counter-notice process, sanctions law, or law-enforcement legal process. Demand letters, cease-and-desist letters, and complaints from public officials or companies alone are not grounds for removal. Counsel should check that this clause does not conflict with mandatory obligations, including DMCA safe harbor, sanctions/OFAC, CSAM reporting, and subpoenas, or with PayPal's merchant agreement.

PayPal's Acceptable Use Policy page refused automated retrieval during drafting. Counsel should read the current policy at https://www.paypal.com/us/legalhub/paypal/acceptableuse-full.

## Code issues blocking these policies

These issues are described only. This pull request does not fix code.

1. **PayPal webhook treats `CHECKOUT.ORDER.APPROVED` as captured.** In `convex/paypal.ts`, `handleWebhook` completes a donation when the event is `CHECKOUT.ORDER.APPROVED` or `PAYMENT.CAPTURE.COMPLETED`. Approval normally happens before capture, so a donation could be marked complete before money is collected. On `main`, `convex/http.ts` has no `/paypal-webhook` route. The July 14, 2026 branch `remove-anthropic-dependency` still has that route. The deployed routes were not inspected.
2. **Simulated payout recorded as success when credentials are missing.** In `convex/paypalConnect.ts`, `requestPayout` checks for `PAYPAL_CLIENT_ID` and `PAYPAL_SECRET`. If either is missing, it records the payout, reduces the creator balance, and returns success. The comment says this is for development or preview. The code does not limit it to development.
3. **`PLATFORM_FEE_PCT` import mismatch.** `convex/constants.ts` exports `PLATFORM_FEE_PERCENTAGE`. `convex/paypalPayouts.ts` and `convex/paypalMutations.ts` import `PLATFORM_FEE_PCT`. Manual payouts in `convex/paypalConnect.ts` hard-code `0.95` and do not use that import.
4. **No refund or reversal handling.** There is no refund, chargeback, capture-refund, or payout-reversal function. Scheduled payouts treat PayPal batch status `PENDING` or `PROCESSING` as paid. No handler updates returned or unclaimed payouts.
5. **Subscription record never stored.** `createSubscriptionRecord` in `convex/subscriptions.ts` has no caller. `createSubscriptionOrder` returns a PayPal approval link and does not store the subscription. No subscription webhook is handled. `cancelSubscription` depends on the missing record.
6. **Verification functions never called.** On `main`, `updateVerificationTier` and `triggerAutoVerificationCheck` in `convex/creators.ts` are not called from elsewhere in the repository. The 100-gallon community promotion does not implement vouching. The July branch has no function that changes verification.
7. **Authorization gaps in `convex/payouts.ts` and `convex/creators.ts`.** `initiatePayPalPayout` and `finalizePayoutStatus` are public mutations with no authentication check. `creators.getBySlug` returns the creator document with no field filtering. `updateVerificationTier` trusts a caller-supplied `adminUserId` instead of the signed-in user. `triggerAutoVerificationCheck` is a public mutation with no auth check. Related gaps: `donations.recordCompletedCheckoutSession` is a public mutation; July-branch public creator queries return whole creator records, which can include the payout email.
8. **Fee code does not match the decided fee policy.** Current payout code subtracts only the 5% platform fee and does not deduct PayPal's checkout fee of 3.49% + $0.49 or the $0.25 payout fee. The instant option applies a flat 1.5% deduction, minimum $0.50, maximum $10, rather than 1.75% for personal accounts or 1.5% for business accounts with no markup. Checkout shows the creator amount as the contribution minus 5% and does not show PayPal's fees. Code and checkout must change to match the decided policy before that policy is published. Checkout should show the fee breakdown before payment.

Other mismatches that affect these drafts:

- `main` schema does not define fields the PayPal functions read and write, including `totalAmountCents`, `payoutsCents`, and `isActive`. `main` also lacks `creators.listActive` and campaign create-or-update, while the live frontend calls `listActive`. The July branch still has those functions. Payout files on `main` match the July branch.
- Frontend verification key is `platform`. `main` schema key is `platform_verified`. July schema key is `platform`. Frontend community label is "Community Verified." Homepage name is "Community Vouched."
- `main` `completeDonation` increments donor count once per completed donation. The `/impact` label says "Unique Donors."
- Account deletion in `convex/users.ts` deletes the user and auth records only.
- Support-assistant instructions still describe Stripe.

## Decisions Matthew still needs to make

- [LEGAL ENTITY NAME]
- [MAILING ADDRESS]
- [DEFAULT - pending owner confirmation]: confirm or change the membership fee default
- Payout timing language, first-payout holds, failed or returned payouts, and payout-email changes
- [DEFAULT - pending owner review]: confirm or change the 7-day appeal response window
- [DEFAULT - pending owner review]: confirm or change the refund default
- Refund request window, recovery after payout, who bears unreturned PayPal fees, and membership refunds
- Political, legal-defense, bail, medical, and disaster campaign rules
- Verification criteria, whether to keep Organization, and identity checks before payout
- Membership allocation, real perks, and membership refunds
- Tax-form and 1099 issuer
- Privacy-law applicability, retention, deletion, and cookie notice

## Suggested review order

1. Counsel and owner read this README, the lawyer list, and the code-issue list.
2. The fee rule is decided. Correct code, checkout, and public copy in a later change so they match that rule. Not in this PR.
3. Lawyer review of funds flow, entity, tax, political and legal-defense campaigns, charitable solicitation, privacy, auto-renewal, the viewpoint-neutral contractual promise, the narrowed legal-removal clause, and the GoFundMe comparison headline.
4. Revise the drafts, then decide whether any approved text should be published.

This folder is not a substitute for that review.
