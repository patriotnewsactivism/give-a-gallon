# Refund and chargeback policy

**DRAFT - not published - requires owner approval and legal review**

This draft is not legal advice. It has not been reviewed by counsel. It is not a live policy. Current live refund wording is the short section in `/terms` and the `/support` FAQ.

This draft starts from the unpublished page `src/pages/RefundPolicyPage.tsx` on branch `claude/compassionate-carson-44ceay` (dated June 24, 2026). That page is not on `main` and is not routed in `src/App.tsx`. Several statements in that unpublished page do not match current code. Those statements are not carried forward.

Code reviewed: `main` at `b65a1ff`. There is no refund, reversal, chargeback, or payout-hold function in this repository.

## Decisions needed

1. [DECISION: refund request window] — The unpublished draft mentioned donations made within the last 24 hours that had not yet been paid out. Confirm or replace that window.
2. [DECISION: when a refund is available after payout] — Whether Give-A-Gallon will try to recover funds from the creator balance, and what happens if recovery fails.
3. [DECISION: who bears PayPal processing fees that PayPal does not return on a refund].
4. [DECISION: refunds of membership charges] — See also `membership-terms.md`.
5. [DECISION: payout freeze during a dispute] — How long a freeze lasts, and who decides to lift it.
6. [DECISION: unused funds on a removed or ended campaign].
7. [DECISION: what happens to donor funds if the platform closes].
8. [LEGAL ENTITY NAME] and [MAILING ADDRESS].

[DEFAULT - pending owner review]: refunds are available only for fraud or unauthorized charges, duplicate charges, or a campaign removed before payout. Otherwise contributions are non-refundable. This does not limit a donor's PayPal or card-issuer dispute rights.

Resolved for these drafts: platform name Give-A-Gallon; contact `support@giveagallon.org`; campaigns go live immediately with no pre-approval; new campaigns are unverified; anyone may report a campaign.

## 1. What this policy covers

This policy covers one-time contributions and, where noted, monthly membership charges made through Give-A-Gallon at www.giveagallon.org.

A one-time contribution is a voluntary payment of one or more gallons. A gallon is a $4.25 contribution unit. The donor chooses the campaign. The payment is not a purchase of goods, not an investment, and not a guarantee that the creator will spend the money in a particular way.

Contributions through Give-A-Gallon are generally not tax-deductible. See `tax-and-1099-notes.md`.

## 2. How a payment is charged

Give-A-Gallon creates a PayPal Checkout order for the platform. The donor pays Give-A-Gallon through PayPal. The creator is not the PayPal payee on that order. Give-A-Gallon later sends money to the creator by PayPal Payouts.

Give-A-Gallon does not store the donor's full card number. PayPal collects payment details under PayPal's own terms.

The unpublished June 24 draft said statements show `GIVEAGALLON` or `PAYPAL * GIVEAGALLON`. The current code does not set a statement descriptor. Do not publish a descriptor until it is confirmed in the PayPal account. Until then, proposed wording is: "The charge is processed through PayPal. The name on your statement is the name PayPal and your bank display."

One-time contributions are not recurring. A monthly membership is a separate PayPal subscription and renews until canceled. See `membership-terms.md`.

## 3. Campaigns go live without pre-approval

A campaign goes live as soon as the creator publishes it. Give-A-Gallon does not review a campaign before it can receive contributions. New campaigns are unverified.

Anyone may report a campaign to `support@giveagallon.org`. Reports are reviewed. Payouts can be frozen and a campaign can be removed. A creator may appeal. A report or a removal does not by itself refund every contribution. Refunds follow this policy.

The current site has no campaign-report button. This section describes the intended process. It is not a description of a live queue.

## 4. When a refund may be given

[DEFAULT - pending owner review]: refunds are available only for:

- fraud or an unauthorized charge
- a duplicate charge
- a campaign removed before payout

Otherwise contributions are non-refundable. A donor who changes their mind, or who disagrees with how a creator later describes the work, is not entitled to a refund under this default.

This refund rule does not limit a donor's right to dispute a charge with PayPal or a card issuer.

Give-A-Gallon will review a request sent to `support@giveagallon.org`. These points stay open:

- [DECISION: refund request window]
- [DECISION: when a refund is available after payout]
- [DECISION: who bears PayPal processing fees that PayPal does not return on a refund]
- [DECISION: refunds of membership charges]
- [DECISION: unused funds on a removed or ended campaign], except that a campaign removed before payout is covered by the default above

The unpublished draft said Give-A-Gallon aims to respond within one business day. Do not publish a response-time promise until staffing is confirmed. Proposed wording: "We will review the request and reply by email."

## 5. How to ask for a refund

Email `support@giveagallon.org` from the email used for the payment, if the donor has one. Include:

- the date and amount
- the campaign name or URL
- the PayPal transaction or order reference, if available
- a short description of the problem

Support messages may receive an initial automated reply. Account-specific refund decisions need a person to review them.

## 6. How a refund would be issued

The current code cannot issue a refund. Before this policy is published, the platform needs a way to refund the original PayPal capture and to reverse the related creator balance, donation totals, and platform stats.

Proposed rule, after that code exists: an approved refund is returned through the original PayPal payment, to the original payment method, where PayPal allows it.

PayPal does not always return its original receiving fee when a payment is refunded. [DECISION: who bears PayPal processing fees that PayPal does not return on a refund]

If the creator has already been paid, a refund is not available under the default above. [DECISION: when a refund is available after payout]

## 7. Unauthorized charges

If a donor does not recognize a charge, the donor may email `support@giveagallon.org`.

The unpublished draft asked donors to contact Give-A-Gallon **before** disputing with their bank. That request must not be written as a condition that limits PayPal, card-network, or bank dispute rights. Proposed wording:

> You may contact us at support@giveagallon.org so we can investigate. Contacting us does not limit any right you have to dispute a charge with PayPal, your card issuer, or your bank.

If a charge is confirmed as unauthorized, the proposed remedy is a refund of that charge, subject to PayPal's process, plus steps to reduce further misuse.

## 8. Chargebacks and PayPal disputes

A donor may open a dispute with PayPal or a card issuer. Give-A-Gallon may submit records of the checkout, the campaign, and related messages.

During a dispute, Give-A-Gallon may freeze payouts on the related campaign. [DECISION: payout freeze during a dispute]

If a dispute is lost, the disputed amount may be taken back from the platform. The platform may then recover that amount from the creator's unpaid balance, where the creator terms allow it and the law allows it. Counsel should review that recovery language.

The current code has no dispute webhook handling and no freeze switch tied to disputes.

## 9. Removed campaigns, unused funds, and platform closure

If a campaign is removed before payout, the refund default above applies, pending owner review. If a campaign is removed or ended in another case, [DECISION: unused funds on a removed or ended campaign].

If Give-A-Gallon stops operating, [DECISION: what happens to donor funds if the platform closes]. Counsel should review this together with money-transmission and payment-facilitation questions.

## 10. Membership charges

A membership renews monthly through PayPal until it is canceled. Canceling stops future charges. It does not automatically refund a charge that already succeeded. [DECISION: refunds of membership charges]

The current code does not store the created subscription, so in-app cancellation cannot be relied on until that is fixed. A member can also manage a PayPal subscription in PayPal. See `membership-terms.md`.

## 11. What the unpublished June 24 draft got wrong relative to current code

These points from `claude/compassionate-carson-44ceay` should not be published as-is:

- It names Stripe or PayPal as the payment provider. Current donor checkout is PayPal.
- It states a `GIVEAGALLON` statement descriptor. The code does not set one.
- It says funds may be paid out "within minutes via instant payout." Current payouts go to a PayPal email. There is no debit-card instant transfer in code.
- It says creators receive the net after the platform fee and payment processing fees. Current payout code subtracts only the 5% platform fee and does not deduct PayPal's checkout fee or the $0.25 payout fee. The decided rule deducts those PayPal fees.
- It says standard payouts typically arrive within 1–2 business days. The code does not measure or guarantee that timing.
- It asks donors to contact the platform before a bank dispute, in wording that can be read as a limit on dispute rights.
- It says that by donating, the donor agrees to the policy. Checkout currently has no acknowledgment checkbox.

## 12. Contact

Give-A-Gallon  
[LEGAL ENTITY NAME]  
[MAILING ADDRESS]  
Email: support@giveagallon.org  
Website: https://www.giveagallon.org
