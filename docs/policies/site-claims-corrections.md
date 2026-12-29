# Site claims corrections

**DRAFT - not published - requires owner approval and legal review**

This draft is not legal advice. It has not been reviewed by counsel. It does not change any live page, route, footer, or marketing copy. It lists risky public claims found in the repository at `main` `b65a1ff`, with a suggested replacement for later owner and counsel review.

Replacement wording uses Give-A-Gallon and `support@giveagallon.org`. The decided fee wording is: "Give-A-Gallon keeps 5%. The rest goes to the creator after PayPal's processing and payout fees, shown before you pay." A $4.25 contribution paid out by itself leaves the creator about $3.15. A $42.50 contribution paid out by itself leaves about $38.15. Current payout code subtracts only the 5% platform fee and does not deduct PayPal's checkout or payout fees. Do not publish the decided wording until code and checkout match it. PayPal rates can change. Source: PayPal business fees. Rates as of Dec 29, 2026.

Severity follows the audit: critical, high, medium-high, low-medium, low.

## Decisions needed

1. [DECISION: Community Vouched criteria] and the other verification decisions in `creator-verification-tiers.md`.
2. [DECISION: pooled-fund allocation rule] before membership replacements are published.
3. Confirm the PayPal statement descriptor, or use the generic replacement below.
4. Confirm whether `/wtpnews` is operated by the platform owner before adding a conflict disclosure.
5. Legal review of the approved GoFundMe comparison headline before it is published.
6. Fill `[DATE]` in the required footnote with the date of the registration-record screenshot that will be kept on file.

Resolved for these drafts: name Give-A-Gallon; contact `support@giveagallon.org`; campaigns go live immediately with no pre-approval; new campaigns are unverified; viewpoint-neutral moderation standard; owner-approved homepage headline text, still unpublished and still subject to legal review; 5% platform fee; creator bears PayPal checkout fee of 3.49% + $0.49 and $0.25 payout fee; standard transfers free; optional instant transfers at 1.75% personal or 1.5% business, with no markup.

Campaigns go live immediately, with no pre-approval. New campaigns are unverified. Replacements below follow that owner decision.

## Claims table

| Severity | Current claim | File and line | Suggested replacement |
|---|---|---|---|
| Critical | "puts a creator-share percentage in creators' tanks" | `index.html` line 8 | "Give-A-Gallon keeps 5%. The rest goes to the creator after PayPal's processing and payout fees, shown before you pay." |
| Critical | "puts a creator-share percentage in creators' tanks" | `index.html` line 26 | Same as the previous row. |
| Critical | "a creator-share percentage goes directly to creators." | `index.html` line 36 | "Give-A-Gallon keeps 5%. The rest goes to the creator after PayPal's processing and payout fees, shown before you pay." |
| Critical | "a creator-share percentage goes directly to the creator" | `src/pages/LandingPage.tsx` line 131 | "Give-A-Gallon keeps 5%. The rest goes to the creator after PayPal's processing and payout fees, shown before you pay." |
| Critical | "a creator-share percentage" / "of every donation goes directly to the creator" | `src/pages/LandingPage.tsx` lines 152–155 | Replace the a creator-share percentage figure with the decided fee sentence. Do not say "directly" while funds are collected by the platform first. |
| Critical | "a creator-share percentage to activists" | `src/pages/LandingPage.tsx` line 224 | "5% platform fee. Rest to the creator after PayPal fees." |
| Critical | "Here's exactly where every dollar goes." plus a creator-share percentage / 5% / ~3% | `src/pages/LandingPage.tsx` lines 1032–1077 | "Give-A-Gallon keeps 5%. The rest goes to the creator after PayPal's processing and payout fees, shown before you pay." |
| Critical | "~a creator-share percentage to creators" and "~3% PayPal processing" | `src/components/Footer.tsx` lines 148–154 | "Give-A-Gallon keeps 5%. The rest goes to the creator after PayPal's processing and payout fees." Footer is not changed in this PR. |
| Critical | Terms fee table states a creator net that does not match the decided fee rule | `src/pages/TermsOfServicePage.tsx` lines 104–119 | "Give-A-Gallon keeps 5%. The creator also bears PayPal's checkout fee of 3.49% + $0.49 and PayPal's $0.25 payout fee. A $4.25 contribution paid out by itself leaves about $3.15. A $42.50 contribution paid out by itself leaves about $38.15." |
| Critical | "After a 5% platform fee and ~3% PayPal processing, a creator-share percentage goes directly to the creator." | `src/pages/SupportPage.tsx` line 22 | "Give-A-Gallon keeps 5%. The rest goes to the creator after PayPal's processing and payout fees, shown before you pay." |
| Critical | "~a creator-share percentage" goes to creators, "Net after PayPal processing"; "~3%" PayPal processing | `src/pages/ImpactPage.tsx` lines 187–205 | Same decided fee sentence. Do not publish it until code deducts PayPal's actual fees. |
| Critical | "5% platform fee · ~a creator-share percentage to creator" | `src/pages/DonationSuccessPage.tsx` lines 253–254 | "Give-A-Gallon keeps 5%. The rest goes to the creator after PayPal's processing and payout fees." |
| Critical | Support assistant: "5% platform fee + ~3% Stripe processing; creators net ~a creator-share percentage" | `convex/supportAI.ts` line 26 | Use the decided PayPal fee sentence. Remove Stripe. |
| Critical | "Instant Payouts" / "Eligible accounts get money on your debit card in a short arrival timer." | `src/pages/LandingPage.tsx` lines 123–128 | "Payouts are sent to your PayPal email. Delivery depends on PayPal and any review." |
| Critical | "Instant payouts" | `src/pages/LandingPage.tsx` line 227 | "Payouts to your PayPal email" |
| Critical | "Live in 60 seconds. Get paid instantly." | `src/pages/LandingPage.tsx` line 355 | "Create and publish your campaign page quickly. New campaigns are marked Unverified until reviewed, and payouts require identity verification before release." |
| Critical | "Standard payouts arrive in 1–2 business days" and instant debit-card "a short arrival timer"; PayPal "~3%" passed through | `src/pages/LandingPage.tsx` lines 944–953 | "Payouts are sent to your PayPal email when you request an eligible balance, or automatically each day once the balance reaches $5. If an instant payout is offered, Give-A-Gallon passes through 1.75% for a personal account ($0.25 minimum, $25 maximum) or 1.5% for a business account ($0.50 minimum), with no markup. We do not transfer funds to a debit card." |
| Critical | Comparison table: standard "1–2 business days", instant "a short arrival timer", "We charge you Nothing extra. Ever." | `src/pages/LandingPage.tsx` lines 999–1004 | Remove the timing promises unless confirmed. Replace "Nothing extra. Ever." with the decided fee sentence. A 5% platform fee is a charge. |
| Critical | "Instant payout uses PayPal's standard processing fee." "New accounts have a standard verification period before first payout." "Give-A-Gallon keeps nothing extra." | `src/pages/LandingPage.tsx` lines 1018–1020 | "If an instant payout is offered, the fee is 1.75% for a personal account ($0.25 minimum, $25 maximum) or 1.5% for a business account ($0.50 minimum), with no markup." Do not mention a verification period until a hold exists in code. Give-A-Gallon keeps a 5% platform fee. |
| Critical | Terms: standard payout arrival window; instant fee described as PayPal processing at cost | `src/pages/TermsOfServicePage.tsx` lines 123–130 | Match `fees-and-payouts.md`. Code does not measure the stated arrival window. Current instant deduction is a flat 1.5%, min $0.50, max $10. The decided rule is 1.75% for a personal account ($0.25 minimum, $25 maximum) or 1.5% for a business account ($0.50 minimum), with no markup. Standard transfers are free. |
| Critical | "Standard payouts take 1–2 business days (free); instant payouts use PayPal's standard processing fee. New accounts may have a brief verification period. Give-A-Gallon never adds fees beyond what PayPal charges." | `src/pages/SupportPage.tsx` line 30 | "Payouts go to your PayPal email. Give-A-Gallon keeps 5%. If an instant payout is offered, the fee is 1.75% for a personal account ($0.25 minimum, $25 maximum) or 1.5% for a business account ($0.50 minimum), with no markup." |
| Critical | "Get your money in a short arrival timer." Debit card. "~1.5%" passed through at cost. | `src/pages/MembershipPage.tsx` lines 237–247 | Remove the debit-card and short-timer promise. If an instant payout is offered, say the fee is 1.75% for a personal account ($0.25 minimum, $25 maximum) or 1.5% for a business account ($0.50 minimum), with no markup. Both current payout options pay a PayPal email. |
| Critical | Dashboard: "hits your card in a short arrival timer"; "arrives in 1–2 business days" | `src/pages/DashboardPage.tsx` lines 407–409 | "Payout sent to your PayPal email." |
| Critical | "Instant Payouts Available" / "a short arrival timer" / "Other platforms make you wait 2–5 days." | `src/pages/DashboardPage.tsx` lines 429–438 | "Add the PayPal email that should receive payouts." Remove the competitor timing claim. |
| Critical | "Instant payout — a short arrival timer to your debit card (1.5% fee, min $0.50)"; "Standard payout — 1–2 business days"; "Quick KYC — name, DOB, SSN last-4, debit card"; "Donations route straight to your account" | `src/pages/DashboardPage.tsx` lines 447–457 | "Payouts go to the PayPal email you save. If an instant payout is offered, the fee is 1.75% for a personal account ($0.25 minimum, $25 maximum) or 1.5% for a business account ($0.50 minimum), with no markup. Identity checks before payout: [DECISION: identity documents or PayPal checks required before first payout]. Donations are collected by Give-A-Gallon, then paid out after the 5% platform fee and PayPal's fees." |
| Critical | "Money on your debit card in about a short arrival timer." "Stripe charges … We keep nothing." | `src/pages/DashboardPage.tsx` lines 625–636 | "Send this payout to your PayPal email. If an instant transfer is chosen, the fee is 1.75% for a personal account or 1.5% for a business account, with no markup." Remove Stripe. |
| Critical | "Transfer … to Bank" / "Transfer to Bank" | `src/pages/DashboardPage.tsx` lines 677–678 | "Send to PayPal" |
| Critical | "Pending funds clear in ~2 business days." | `src/pages/DashboardPage.tsx` line 683 | Remove unless a pending period is added to code. `getBalance` currently returns `pendingCents: 0`. |
| Critical | Instant confirmation: "a short arrival timer to your card" and "Stripe processing fee" | `src/pages/DashboardPage.tsx` lines 700–703 | "Payout submitted to PayPal for your saved PayPal email." |
| Critical | Standard confirmation: "arrives in 1–2 business days." | `src/pages/DashboardPage.tsx` line 708 | "Payout submitted to PayPal." |
| Critical | "Instant payouts unlock once verified." | `src/pages/DashboardPage.tsx` line 517 | Remove. Saving a PayPal email currently marks the account active. No verification unlock exists. |
| Critical | Firm onboarding: "Donations arrive on your PayPal account in a short arrival timer." | `src/pages/FirmOnboardingPage.tsx` lines 98–99 | "Payouts are sent to the campaign's PayPal email after any required checks." |
| Critical | Support assistant: Stripe Connect, 1–2 business days, instant ~1% | `convex/supportAI.ts` lines 32–36 | Describe PayPal email payouts. If an instant payout is offered, the fee is 1.75% for a personal account ($0.25 minimum, $25 maximum) or 1.5% for a business account ($0.50 minimum), with no markup. Remove Stripe. |
| High | "verified activists, journalists, veterans, and families" | `src/pages/LandingPage.tsx` lines 186–188 | "activists, journalists, veterans, and families. Some campaigns are new and have not been reviewed." |
| High | "We use a multi-tiered verification system to ensure every gallon fuels a real mission." | `src/pages/LandingPage.tsx` lines 532–534 | "Creators may request verification. New campaigns are unverified. A badge is not a guarantee." |
| High | Community Vouched: "Vetted by the Give-A-Gallon community through successful previous campaigns and social proof." | `src/pages/LandingPage.tsx` lines 492–493 | "Assigned after [DECISION: Community Vouched criteria], following a verification request." |
| High | Journalist Verified: "Verified as an independent reporter or documentarian covering real-world events." | `src/pages/LandingPage.tsx` lines 499–500 | "We reviewed published work submitted by this creator." |
| High | Platform Verified: "Identity and mission manually verified by the Give-A-Gallon team." | `src/pages/LandingPage.tsx` lines 506–507 | "We checked this creator's identity and reviewed the stated purpose on [date]." Use only after that review exists. |
| High | "Donors can filter campaigns by verification level" | `src/pages/LandingPage.tsx` lines 584–585 | Remove, or build the filter. `/explore` filters by search and category only (`src/pages/ExplorePage.tsx` lines 46–55). |
| High | Frontend label "Community Verified" | `src/lib/constants.ts` line 77 | Use one public name. Homepage says "Community Vouched." |
| High | Backend label "Community"; highest key `platform_verified` | `convex/constants.ts` lines 76–98 | Align with the frontend key `platform` or change the frontend. A mismatch hides the badge. |
| High | "Donations are not tax-deductible unless the Campaign Creator is a registered 501(c)(3) organization (which most are not)." | `src/pages/TermsOfServicePage.tsx` lines 74–75 | "Contributions through Give-A-Gallon are generally not tax-deductible. A contribution may be deductible only if it is made to a qualified charity that we have confirmed and is received under that charity's control." |
| High | "Only if the creator is a registered 501(c)(3) — most are not. Your contribution is a voluntary gift." | `src/pages/SupportPage.tsx` line 34 | Same replacement as the Terms tax row. Show it before payment. |
| High | Support assistant tax line matching the current 501(c)(3) sentence | `convex/supportAI.ts` lines 30–31 | Same replacement as the Terms tax row. |
| High | "Live in 60 seconds" | `src/pages/LandingPage.tsx` line 230 | "Publish your campaign page quickly. New campaigns are unverified." |
| High | "Live in under a minute." | `src/pages/LandingPage.tsx` line 428 | Same as the previous row. Immediate publishing is allowed; do not pair it with "verified." |
| High | "1 gallon/month to any campaign" and similar donor-choice perk lines | `src/pages/MembershipPage.tsx` lines 36, 53, 72, 93 | If funds stay pooled: "Monthly contributions are pooled and distributed by Give-A-Gallon to active campaigns according to [criteria]. You do not choose individual campaigns." |
| High | "Yes — cancel from this page or your dashboard." | `src/pages/MembershipPage.tsx` line 409 | "Cancel on the membership page after subscription recording works, or in your PayPal account." The dashboard has no cancel control. In-app cancel depends on a subscription record the code does not store. |
| High | "Right now monthly gallons pool into the platform fuel fund and flow to the most urgent active campaigns." | `src/pages/MembershipPage.tsx` line 413 | Keep a pooled description only after [DECISION: pooled-fund allocation rule] and allocation code exist. No allocation function was found. |
| High | "Give-A-Gallon takes 5% to cover PayPal fees, server costs, and platform development. The rest goes directly to creators via PayPal Payouts." | `src/pages/MembershipPage.tsx` line 417 | Use the decided fee sentence. Do not say membership money already reached creators until allocation is recorded. |
| High | "$30 and $75 tiers: Instant payouts — get paid in a short arrival timer, not days" | `src/pages/MembershipPage.tsx` lines 74 and 95 | Remove. Membership does not change payout method. |
| High | Membership checkout has no auto-renewal disclosure | `src/pages/MembershipPage.tsx` lines 115–128 and 320–347 | Before PayPal: "Your membership renews automatically each month at $[price] through PayPal until you cancel." |
| Medium-high | "Proof After Payout — Creators post updates, photos, and receipts" | `src/pages/LandingPage.tsx` lines 554–557 | "Creators are asked to post updates after payout; not every creator does." Updates render only when at least one exists (`src/pages/CreatorProfilePage.tsx` line 407). |
| Medium-high | "They'll post an update showing the impact" | `src/pages/DonationSuccessPage.tsx` line 265 | "The creator may post an update on the campaign page." |
| Medium-high | "Creator receives your gallons immediately" | `src/pages/DonationSuccessPage.tsx` line 264 | "Your contribution was recorded for this campaign. Payout to the creator depends on the payout schedule and any review." |
| Medium-high | "$4.25 buys a gallon. A gallon gets you 25-30 miles." | `src/pages/LandingPage.tsx` line 717 | "A gallon is a $4.25 contribution unit. Estimated travel of 25–30 miles is an illustration, not a measured trip." |
| Medium-high | Campaign cards estimate miles as gallons × 25 | `src/pages/LandingPage.tsx` line 846 | Label the figure as an estimate, and use one miles-per-gallon assumption. |
| Medium-high | "Every number here is a real person who got somewhere they needed to be. We publish everything — donations, fees, outcomes." | `src/pages/ImpactPage.tsx` lines 115–116 | "These figures are platform totals. Miles are estimates. Outcomes are not independently verified." |
| Medium-high | "≈ [gallons × 30] miles of travel" | `src/pages/ImpactPage.tsx` line 136 | "Estimated miles assume 30 miles per gallon funded." |
| Medium-high | "Unique Donors" / "People who fueled someone" | `src/pages/ImpactPage.tsx` lines 148–149 | Label "Contributions" unless unique donors are actually counted. On `main`, each completed donation increments `totalDonors` (`convex/paypalMutations.ts` line 71). The fallback stats path counts unique emails (`convex/platform.ts` lines 29–31). |
| Medium-high | "Active Campaigns" from `platformStats.totalCampaigns` | `src/pages/ImpactPage.tsx` line 151 | Use one definition. The audit found `/explore` listing 2 campaigns while `/impact` showed 1 active. Fallback stats count active creators (`convex/platform.ts` lines 38–39). |
| Medium-high | "[successRate]% success rate" | `src/pages/ImpactPage.tsx` line 156 | "Funded campaigns are campaigns that received at least one contribution." Fallback stats set `successfulCampaigns` from creators with `totalGallons > 0` (`convex/platform.ts` line 39). |
| Medium-high | "We don't stop at the donation. We track what happened" | `src/pages/ImpactPage.tsx` lines 287–288 | "Creators may post updates. Give-A-Gallon does not verify every outcome." |
| Medium-high | "PayPal Protected" | `src/pages/LandingPage.tsx` line 542 | "Payments are processed by PayPal. We don't store your card details." |
| Medium-high | "Secured by PayPal" | `src/pages/LandingPage.tsx` line 221 | "Payments processed by PayPal." |
| Medium-high | Privacy: "We collect only what's needed to process donations and payouts." | `src/pages/PrivacyPolicyPage.tsx` lines 35–37 | See `privacy-policy-redline.md`. Name the processors and the support automation. |
| Medium-high | Privacy: "industry-standard security measures" and "Regular monitoring for unauthorized access" | `src/pages/PrivacyPolicyPage.tsx` lines 174–179 | "Payments are processed by PayPal. We don't store your card details." Describe controls that exist after authorization gaps are fixed. |
| Medium-high | Privacy: anonymous donation, and "first name" display | `src/pages/PrivacyPolicyPage.tsx` lines 68–69 and 168–169 | "Anonymous hides your name on the site. We and PayPal may still receive information about the payment." Align "first name" with the checkout field "Your name" (`src/pages/CreatorProfilePage.tsx` line 663). |
| Medium-high | Terms: "a platform, not a party to donations" | `src/pages/TermsOfServicePage.tsx` lines 40–46 | "Donors pay Give-A-Gallon through PayPal. Give-A-Gallon later pays the creator." |
| Medium-high | Terms: creators must complete PayPal identity verification | `src/pages/TermsOfServicePage.tsx` line 56 | Do not state this as a current requirement until the check exists. Proposed payout rule: identity and PayPal-account checks before payout. |
| Low-medium | "Every other platform makes you wait 2–5 business days." | `src/pages/MembershipPage.tsx` line 241 | Remove, or cite a current source. |
| Low-medium | "Most platforms hold your money for 2–5 business days." | `src/pages/LandingPage.tsx` line 945 | Remove, or cite a current source. |
| Low-medium | Dashboard: "Other platforms make you wait 2–5 days." | `src/pages/DashboardPage.tsx` lines 437–438 | Remove, or cite a current source. |
| Low-medium | Comparison values "Usually not available" and "Up to a week" | `src/pages/LandingPage.tsx` lines 977–979 | Remove, or cite a current source. |
| Low | "Most messages get an answer within minutes" | `src/pages/SupportPage.tsx` lines 85–86 | "Support messages may receive an initial automated response. For account-specific issues, our team will follow up." |
| Low | "Charges appear as “GIVEAGALLON.”" | `src/pages/SupportPage.tsx` line 38 | Confirm the descriptor in PayPal, or say the payment appears as processed through PayPal. Code does not set a descriptor. |
| Low | Support assistant: statements show "GIVEAGALLON" | `convex/supportAI.ts` line 38 | Same as the previous row. |
| Low | "$4.25 buys a gallon." | `src/pages/LandingPage.tsx` line 717 | "A gallon is a $4.25 contribution unit." |
| Low | Checkout shows "Creator receives" as donation minus 5% | `src/pages/CreatorProfilePage.tsx` lines 696–701 | Show the fee breakdown before payment: 5% platform fee, PayPal checkout fee, and the resulting creator share. The current screen omits PayPal's fees. Add the tax sentence and policy links before payment. |
| Low | Signup and donation form have no Terms, refund, or tax acknowledgment | `src/pages/SignupPage.tsx`; `src/pages/CreatorProfilePage.tsx` donation form | Add links and recorded acceptance after the policies are approved. Not changed in this PR. |
| Low | Founder-affiliated campaign disclosure | `/wtpnews` (audit). Confirm current owner. | If the operator runs a campaign, say so on that campaign page. |

## Approved homepage headline, not published

Owner-approved headline, for a later homepage change. This PR does not edit the homepage.

> GoFundMe bought gofuckme.com so nobody else could say it. We built the alternative instead.

Required footnote, on the same screen as the headline:

> Per public domain registration records as of [DATE]. Give-A-Gallon is not affiliated with GoFundMe, Inc.

Publication notes:

- Do not use a GoFundMe logo, GoFundMe colors, or GoFundMe fonts.
- Keep a dated screenshot of the registration record with the approval file.
- Recommend legal review before publishing. The headline is a comparative claim about another company. Registration data can support who the registrant is. It does not, by itself, prove why the domain was acquired or that "nobody else could say it."
- Fill `[DATE]` with the date of the screenshot that is actually kept.

Registration check for this draft, not a substitute for the dated screenshot: on December 29, 2026, the registrar RDAP record at `https://rdap.lexsynergy.com/domain/GOFUCKME.COM` listed registrant organization GoFundMe, Inc., registration date 2002-12-23, and registrar Lexsynergy Limited. The registry RDAP record listed the same registration date and registrar. Recheck the record on the publication date, because registration data can change.

## Suggested public tagline for the viewpoint promise

Suggested public wording, which does not promise that a campaign can never be removed or frozen:

> We don't remove campaigns for their viewpoint. Removals happen only for fraud, illegal activity, payment-processor rule violations, or a binding court order or specific legal obligation, and we tell you the reason unless a court order or law forbids notice.

Do not add "Ever." Do not say campaigns are safe. If this tagline is used, the same page should say that PayPal and other payment providers apply their own rules and may restrict accounts or funds independently, and that Give-A-Gallon cannot override them. A binding court order or a specific legal obligation also remains a ground for removal or a hold, as stated in the Terms redline. A demand letter, a cease-and-desist letter, or a complaint from a public official or a company, standing alone, is not grounds for removal.

The owner's example sentence used "Ever." This draft leaves that word out because it is an absolute guarantee.

## Notes on file and line checks

- Line numbers are from `main` at `b65a1ff`.
- `src/pages/LandingPage.tsx` imports verification labels from `convex/constants.ts` (line 29). Explore and campaign pages use `src/lib/constants.ts`.
- The footer claim is listed because the audit ranked it. This PR does not edit the footer.
- Dashboard claims are in the repository and in the live JavaScript bundle. They were not re-checked in a signed-in browser session for this draft.
- No "0% fees" or "100% goes to the creator" claim was found.

## Contact

Give-A-Gallon  
[LEGAL ENTITY NAME]  
[MAILING ADDRESS]  
Email: support@giveagallon.org
