# Tax and 1099 notes

**DRAFT - not published - requires owner approval and legal review**

This draft is not tax advice. It has not been reviewed by counsel or a tax adviser. It is not a live policy. It does not decide whether any payment is deductible or taxable.

Current `/terms` says donations are not tax-deductible unless the campaign creator is a registered 501(c)(3), and that most are not. `/support` says the same. No code checks charity status. Money is collected by the platform and later paid to creators.

IRS crowdfunding guidance changes. Do not copy old dollar thresholds from memory or from a 2024 notice. Counsel or a tax adviser should use the current IRS forms, instructions, and thresholds.

## Decisions needed

1. [DECISION: whether Give-A-Gallon will ever host a confirmed 501(c)(3) campaign, and how that charity is confirmed].
2. [DECISION: who issues Forms 1099-K or any other information returns] — PayPal, Give-A-Gallon, both, or neither, based on current IRS and PayPal rules.
3. [DECISION: whether creators must submit a Form W-9 or W-8 before payout].
4. [DECISION: backup withholding if a required tax form is missing].
5. [DECISION: receipt contents] for one-time contributions and memberships.
6. [DECISION: tax language for memberships that include perks].
7. [LEGAL ENTITY NAME], [MAILING ADDRESS], and taxpayer identification details that counsel says must appear on receipts. Do not invent an EIN.
8. [DECISION: whether creator payouts are treated as gifts, expense reimbursements, or compensation] — this is a legal and tax question, not a code question.

Resolved for these drafts: platform name Give-A-Gallon; contact `support@giveagallon.org`.

## 1. What the platform does with money

A donor pays Give-A-Gallon through PayPal. Give-A-Gallon later sends a payout to the creator's PayPal email. A gallon is a $4.25 contribution unit. It is not a tax category.

Because the platform receives the payment, a donor is not paying the creator's PayPal account directly. Receipt and deductibility language should match that flow.

## 2. Deductibility

Proposed public wording, for counsel review:

> Contributions through Give-A-Gallon are generally not tax-deductible. A contribution may be deductible only if it is made to a qualified charity that we have confirmed and is received under that charity's control. This page is not tax advice. Ask a tax adviser about your own situation.

Do not say a contribution is deductible because a campaign is verified, because the creator is a journalist or veteran, or because the campaign is for disaster relief or a family emergency.

[DECISION: whether Give-A-Gallon will ever host a confirmed 501(c)(3) campaign, and how that charity is confirmed]

If no charity confirmation process exists, do not invite donors to treat any campaign as deductible.

## 3. Creators and taxes

Proposed public wording, for counsel review:

> Money you receive as a creator may be taxable income. Give-A-Gallon does not decide your tax treatment. Consult a tax adviser. You are responsible for any tax reporting that applies to you.

[DECISION: whether creator payouts are treated as gifts, expense reimbursements, or compensation]

Payments to journalists, activists, and other creators can be compensation, a gift, or something else, depending on facts. The current Terms already say creators are responsible for tax obligations. They do not explain information returns.

## 4. Forms 1099-K, W-9, and W-8

The current code collects no tax forms and generates no Forms 1099.

[DECISION: who issues Forms 1099-K or any other information returns]  
[DECISION: whether creators must submit a Form W-9 or W-8 before payout]  
[DECISION: backup withholding if a required tax form is missing]

PayPal Payouts terms, as summarized in the audit, say the platform must state the accurate purpose of payouts for tax reporting. The payout requests in `convex/paypalConnect.ts` and `convex/paypalPayouts.ts` do not set a payout purpose field.

Do not publish a 1099 promise, a threshold, or a "we never issue 1099s" statement until the issuer and the current thresholds are confirmed.

## 5. Receipts

[DECISION: receipt contents]

Proposed receipt contents, for review:

- Give-A-Gallon
- [LEGAL ENTITY NAME]
- [MAILING ADDRESS]
- date and amount
- campaign name, for a one-time contribution
- membership plan name, for a membership charge
- a statement that the payment is generally not tax-deductible
- PayPal as the payment processor
- `support@giveagallon.org`

The current donation-success page does not show this tax statement. Checkout does not show it before payment.

## 6. Memberships

Memberships renew monthly and list perks. A payment that includes a perk may be treated differently from a pure contribution.

[DECISION: tax language for memberships that include perks]

Until that decision is made, do not call a membership payment tax-deductible.

## 7. What donors and creators should be told before payment

Before a one-time contribution or a membership charge, show the deductibility sentence in section 2 and a link to these notes after they are approved.

Before a creator's first payout, show the creator-tax sentence in section 3 and collect any form required by [DECISION: whether creators must submit a Form W-9 or W-8 before payout].

## Contact

Give-A-Gallon  
[LEGAL ENTITY NAME]  
[MAILING ADDRESS]  
Email: support@giveagallon.org
