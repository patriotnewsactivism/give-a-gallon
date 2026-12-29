# Prohibited campaigns and fund use

**DRAFT - not published - requires owner approval and legal review**

This draft is not legal advice. It has not been reviewed by counsel. It is not a live policy. Current Terms prohibit unlawful use, fraud, impersonation, and harassment. They do not incorporate PayPal's Acceptable Use Policy, and they do not set rules for political, legal-defense, bail, medical, or disaster campaigns.

PayPal's Acceptable Use Policy page could not be retrieved in full during this drafting pass (the site refused the automated request). The categories below follow the December 29, 2026 compliance audit and PayPal's publicly described prohibited-use themes. Counsel and the owner should check the current PayPal Acceptable Use Policy, User Agreement, and Payouts terms before any text is published: https://www.paypal.com/us/legalhub/paypal/acceptableuse-full

## Decisions needed

1. [DECISION: political campaigns] — Allow with the disclosures below, allow only non-contribution activity such as travel to a public meeting, or prohibit candidate and ballot-measure fundraising.
2. [DECISION: legal-defense campaigns] — Allow with disclosures, allow only the beneficiary's own travel and court costs, or prohibit.
3. [DECISION: bail campaigns] — Allow with disclosures, or prohibit.
4. [DECISION: medical campaigns] — Allow with disclosures, or limit to travel and related costs that fit the gallon framing.
5. [DECISION: disaster campaigns] — Allow with disclosures, require a named beneficiary, or prohibit collection "for disaster victims" in general.
6. [DECISION: campaigns that raise money for someone other than the account holder] — Required consent and proof.
7. [DECISION: required update timing after payout] — For example, an update within [NUMBER] days. Current code lets creators post updates and does not require them.
8. [DECISION: excess funds] — Refund, redirect with donor notice, or allow a stated alternate use.
9. [DECISION: appeal deadline and who hears the appeal].
10. [LEGAL ENTITY NAME] and [MAILING ADDRESS].
11. Counsel review of campaign-finance, charitable-solicitation, and crowdfunding-platform rules before political, disaster, veterans, or family-emergency fundraising is invited.

Resolved for these drafts: platform name Give-A-Gallon; contact `support@giveagallon.org`; campaigns go live immediately on creation; there is no pre-approval; new campaigns are unverified; anyone may report a campaign; reports are reviewed; payouts can be frozen and campaigns removed; creators may appeal.

## 1. Publishing

A campaign goes live as soon as the creator publishes it. Give-A-Gallon does not approve a campaign before it can receive contributions.

New campaigns are unverified. A live page is not a finding that the campaign is lawful, honest, or eligible for payout.

On the July 14, 2026 branch `remove-anthropic-dependency`, saving a creator profile sets `isActive: true` immediately. `main` at `b65a1ff` does not contain that create-or-update function, while the live site still lists campaigns. The deployed backend was not inspected. The owner decision for these drafts is that campaigns go live immediately, with no pre-approval.

## 2. Who may run a campaign

The account holder must be at least 18. The campaign must name the beneficiary and say how funds will be used.

If the account holder is raising money for another person or group, the campaign must say so and must have that beneficiary's permission. [DECISION: campaigns that raise money for someone other than the account holder]

A campaign run by the platform owner or by We The People News should say that the operator is affiliated with the campaign. `/wtpnews` was identified in the audit as the founder's campaign. Confirm the current owner of that campaign before publishing a disclosure.

## 3. PayPal rules

Creators must follow PayPal's Acceptable Use Policy, User Agreement, and any Payouts terms that apply to them. Give-A-Gallon may refuse, freeze, or remove a campaign that PayPal would prohibit, even if this draft does not list every PayPal example.

PayPal's published rules, as summarized in the audit, restrict or prohibit payments involving:

- illegal activity
- transactions that support violence or physical harm
- hate, or discriminatory activity prohibited by PayPal
- financial exploitation of a crime
- certain weapons, ammunition, and related items
- illegal drugs and certain drug paraphernalia
- doxxing or publishing personal information to harass or harm
- intellectual-property infringement
- obscene material, and sexual content that PayPal prohibits
- lotteries, raffles, and certain games of chance, unless PayPal allows them
- debt collection or debt refinancing that PayPal prohibits
- providing payment processing to others, or operating as a payment facilitator, without PayPal's approval

Creators may not use Give-A-Gallon to collect money for a third party in a way that makes the creator an unapproved payment processor.

Give-A-Gallon itself collects contributions and later pays creators. That funds flow needs PayPal's approval. This draft does not state that approval has been given.

## 4. Other prohibited campaigns

A campaign may not:

- lie about the beneficiary, the purpose, the amount needed, or the use of funds
- impersonate a person, newsroom, charity, or government body
- raise money for personal spending that the page does not disclose
- hide a conflict of interest that a donor would reasonably want to know
- solicit money for a prohibited PayPal category listed above
- offer a prize, equity, interest, or repayment in exchange for a contribution
- interfere with another person's campaign or with the platform

## 5. Political campaigns

Homepage copy mentions travel such as "gas for the city-council run" and "door-to-door canvassing." Those phrases can describe travel. They can also be read as support for electoral work.

[DECISION: political campaigns]

Until that decision and counsel review are done, proposed interim rule:

- A campaign may describe travel to a public meeting, hearing, or protest if that travel is the stated use of funds.
- A campaign may not solicit a contribution to a candidate, party, or ballot-measure committee unless [LEGAL ENTITY NAME] has confirmed that the campaign is allowed and the page includes the notices counsel requires.
- The page must say whether any funds will be given to a candidate or committee.
- Foreign-donor and contribution-limit questions are for counsel. The platform does not currently screen donor citizenship.

This draft does not decide whether Give-A-Gallon may host electoral fundraising.

## 6. Legal-defense and bail campaigns

The constitutional-rights category is described in code as "Legal battles worth fighting."

[DECISION: legal-defense campaigns]  
[DECISION: bail campaigns]

Until those decisions and counsel review are done, proposed interim rule:

- The page must name the person who will receive the benefit, the general purpose (for example, travel to court, or a contribution toward a stated legal bill), and who controls the money after payout.
- The page must not promise a legal result.
- Bail funds, if allowed at all, must name the defendant, say who will post bail, and say what happens to money if bail is refunded by the court.
- Campaigns that PayPal or the law treats as exploitation of a crime are prohibited.

## 7. Medical campaigns

The family-emergency bio template in settings mentions travel for specialist care.

[DECISION: medical campaigns]

Proposed rule if medical campaigns stay allowed:

- Name the beneficiary, or explain why the name is withheld and who is raising the funds.
- State the intended use, such as travel, lodging tied to care, or a stated medical bill.
- Do not publish medical details the beneficiary has not agreed to share.
- Do not claim that a contribution is tax-deductible unless a confirmed charity is the recipient. See `tax-and-1099-notes.md`.

## 8. Disaster campaigns

The category list includes Disaster Relief.

[DECISION: disaster campaigns]

Proposed rule if disaster campaigns stay allowed:

- Name the beneficiary or the group that will spend the money.
- State the place and the intended use.
- Do not imply that Give-A-Gallon is a disaster-relief charity.
- Do not collect "for victims" with no named recipient and no stated use.

State charitable-solicitation rules may apply to disaster, veterans, and family-emergency fundraising. That question is for counsel.

## 9. Beneficiary and fund-use disclosures

Before a campaign is published, the creator must state, in plain language:

- who the money is for
- what the money is for
- whether the creator is the beneficiary
- any other person or group that will receive funds
- what will happen to money left after the stated purpose is met

Current campaign creation does not require a separate beneficiary field or a fund-use field. The Terms ask creators to describe how funds will be used, and also say the platform does not control use after payout. Those two statements need to be reconciled in the Terms redline.

Creators must use funds for the purpose stated on the campaign page, or for a closely related cost that the page disclosed. Creators must not use funds for a prohibited purpose.

[DECISION: excess funds]

## 10. Updates

Creators are asked to post updates after payout. Updates are optional in the current product. The campaign page shows updates only when at least one exists.

Proposed rule: [DECISION: required update timing after payout]. An update should say what the payout was used for, without publishing private information about a beneficiary who did not agree to that disclosure.

Give-A-Gallon does not currently verify receipts. Do not tell donors that every creator posts proof.

## 11. Reports, review, freezes, removal, and appeals

Anyone may report a campaign. A report does not require an account. Send the campaign URL and the reason to `support@giveagallon.org`. [DECISION: whether a dedicated report form will be added. The current site has no report button.]

Give-A-Gallon reviews reports. Review may include the campaign page, payout records, and messages from the reporter or the creator.

While a review is open, Give-A-Gallon may freeze payouts on that campaign.

Give-A-Gallon may remove a campaign, pause new contributions, or close an account if the campaign appears to violate this policy, the Terms, or PayPal's rules, or if a legal complaint requires it.

The creator will be told of a freeze or removal unless notice would compromise an investigation or endanger someone.

A creator may appeal by emailing `support@giveagallon.org` with the campaign URL and the reason the decision should change. [DECISION: appeal deadline and who hears the appeal]

A freeze or removal does not decide a donor refund. Refunds follow `refund-and-chargeback-policy.md`.

Current code notes, so this section is not read as a live feature:

- There is no report queue in the repository.
- `convex/admin.ts` can toggle `isActive` if the deployed backend has that field. `main`'s schema does not define `isActive`.
- Payout functions on `main` do not check a freeze flag.
- Verification functions on `main` are not called from the rest of the repository.

The report, freeze, removal, and appeal process must be built before this policy is published as an operating rule.

## 12. No endorsement

A live campaign, a category label, or a verification badge is not an endorsement by Give-A-Gallon, We The People News, or PayPal. It is not a guarantee that funds will be used as described.

## Contact

Give-A-Gallon  
[LEGAL ENTITY NAME]  
[MAILING ADDRESS]  
Email: support@giveagallon.org
