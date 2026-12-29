# Privacy Policy redline

**DRAFT - not published - requires owner approval and legal review**

This draft is not legal advice. It has not been reviewed by counsel. It does not edit `src/pages/PrivacyPolicyPage.tsx`. The live policy remains the June 17, 2026 page at `/privacy` and `/privacy-policy`.

Proposed text uses the name Give-A-Gallon and the contact `support@giveagallon.org`. The live page uses `wtpjournalism@gmail.com`.

This draft does not decide whether CCPA/CPRA or other state privacy laws apply. Donation history can reveal political views, associations, and causes. Counsel should review that sensitivity.

## Decisions needed

1. [DECISION: whether CCPA/CPRA or other state privacy laws apply], including any "sale" or "sharing" analysis.
2. [DECISION: retention periods] for donations, payouts, support tickets, and verification files.
3. [DECISION: deletion scope] — which records are deleted, anonymized, or kept.
4. [DECISION: public display of donor names] — first name, full name, or amount only.
5. [DECISION: cookie and local-storage notice], including whether a banner is required.
6. [DECISION: analytics actually in use]. The privacy page mentions Google Analytics. The frontend source reviewed does not load Google Analytics. `@vercel/analytics` is a package dependency and is not imported in `src/`. Confirm the Vercel dashboard before saying analytics is unused.
7. [LEGAL ENTITY NAME] and [MAILING ADDRESS].
8. Confirm which AI providers are enabled in production. `convex/supportAI.ts` can call Groq, Cerebras, Mistral, Google Gemini, Cloudflare Workers AI, OpenRouter, and Anthropic, depending on environment keys.

Resolved for these drafts: name Give-A-Gallon; contact `support@giveagallon.org`.

## Header and short version

**Current text:** Give-A-Gallon is operated by We The People News. The short version says: We collect only what's needed to process donations and payouts. We don't sell your data. We don't share your personal information with advertisers. Period.

**Proposed text:** Give-A-Gallon is operated by [LEGAL ENTITY NAME], [MAILING ADDRESS]. Contact: support@giveagallon.org. We collect information needed to run accounts, campaigns, contributions, payouts, memberships, referrals, and support. We do not sell personal information. We do not share personal information with advertisers. We do use service providers listed below. Donation history can show causes and associations you support.

**Reason:** "Only what's needed" is broader than the later sections admit. Providers other than PayPal and Vercel process data. Political sensitivity should be stated.

## 1. Information We Collect

**Current text:** Account name and email; creator payout details required by PayPal. PayPal handles payment data. Donation amounts, campaigns, timestamps, and display names. First name and amount may be public. Usage data includes browser, pages, referring URL, device, and anonymized IP. Essential cookies; possibly Google Analytics; no advertising cookies.

**Proposed text:** Keep account, payment, and donation categories. Add: campaign text, photos, location, social links, updates, messages to creators, membership plan, referral codes, support tickets and email threads, and verification-request materials once that form exists. PayPal receives payment and payout details, including the creator's PayPal email. We store the PayPal email on the creator record. Usage-data claims should list only what is actually collected. Say that login uses Convex Auth storage in the browser, and that a referral code from `?ref=` is stored in local storage for 7 days under `gag_ref`. Say that notification read state and theme may also be stored locally. Remove Google Analytics unless it is actually used. Google Fonts are loaded from Google.

**Reason:** The current list omits campaign content, referrals, support, and local storage. The Google Analytics sentence is not supported by the frontend source reviewed. Public creator queries can return creator records; counsel should know payout email must not be public.

## 2. How We Use Your Information

**Current text:** Process donations and payouts; display progress, leaderboards, and live activity; communicate about accounts; prevent fraud; improve the platform; comply with law.

**Proposed text:** Keep those uses. Add: send transactional email through Resend; route support email through Cloudflare to Convex; draft support replies with automated tools, with a person following up on account-specific issues; credit referrals; review campaign reports; process verification requests.

**Reason:** Support is partly automated. Referral codes are stored on donations. Report and verification processes are part of the proposed policies.

## 3. What We Share — and What We Don't

**Current text:** We do not sell personal information, share data with advertisers, or give donor email or financial details to creators, or the reverse. We share with PayPal, Vercel, and law enforcement when required by valid legal process.

**Proposed text:** Keep the no-sale and no-advertiser statements, subject to counsel's CCPA review. Add processors: Convex for database, functions, and file storage; Resend for email; Cloudflare for inbound support email; the AI providers enabled for support drafts; Google for font files. Say that a creator may see a donor display name and message, and does not receive the donor's PayPal password or full card number. Law-enforcement disclosure happens when required by valid legal process, or when counsel advises that another lawful request applies. [DECISION: whether to notify users of a request when the law allows notice]

**Reason:** The current list is incomplete. Creators can see donor names and messages on campaign activity. "Valid legal process" should be confirmed by counsel.

## 4. Public Information

**Current text:** First name and donation amount may be public. Creator names, descriptions, and gallon totals are public. Leaderboards are public. Anonymous donation is available.

**Proposed text:** [DECISION: public display of donor names]. Proposed definition: Anonymous hides the donor's name on Give-A-Gallon. The amount and campaign may still appear. Give-A-Gallon and PayPal still receive payment information. Creator pages show the campaign name, description, photos, location if provided, gallon totals, and updates. Do not publish a creator's PayPal email.

**Reason:** The live donation form asks for "Your name," which may be a full name. The privacy page says first name. Those statements should match the product after the owner decides. Anonymity is not invisibility to the platform or PayPal.

## 5. Data Security

**Current text:** Industry-standard measures, including SSL/TLS, PayPal PCI-DSS Level 1, access controls, and regular monitoring for unauthorized access. We never see your full card number.

**Proposed text:** Payments are processed by PayPal. We do not store full card numbers. We use HTTPS. Access to admin tools is limited to the configured admin account. Do not claim regular monitoring, industry-standard completeness, or PayPal endorsement until those facts are confirmed. Fix the authorization gaps in payout, creator, and donation functions before making stronger security claims.

**Reason:** The audit and this review found public functions with weak or missing authorization, including `convex/payouts.ts` and parts of `convex/creators.ts`. Absolute security claims are not supported.

## 6. Your Rights

**Current text:** Access, correct, delete, opt out of non-essential communications, and export. Contact wtpjournalism@gmail.com. Transaction records may be retained as required by law.

**Proposed text:** Keep access, correction, deletion, communication opt-out, and export, subject to [DECISION: whether CCPA/CPRA or other state privacy laws apply]. Contact support@giveagallon.org. Deletion of the login account currently removes the user and auth records in `convex/users.ts` and does not delete creator, donation, payout, or support records. [DECISION: deletion scope]. Say that plainly until deletion covers those records.

**Reason:** The current deletion function does not match a promise to delete associated data.

## 7. California Residents (CCPA)

**Current text:** California residents have CCPA rights, including the right to know, delete, and opt out of sale. We do not sell personal information. Contact the email above.

**Proposed text:** [DECISION: whether CCPA/CPRA or other state privacy laws apply]. If they apply, counsel should supply the required notice, including categories collected, purposes, retention, and any sensitive-personal-information rights. Keep the statement that Give-A-Gallon does not sell personal information only after counsel confirms it. Contact: support@giveagallon.org.

**Reason:** The current section is a short summary. Donation and cause data may be sensitive. Applicability was not determined.

## 8. Children's Privacy (COPPA)

**Current text:** The platform is not directed to children under 13. No knowing collection from children under 13.

**Proposed text:** Give-A-Gallon is for adults. You must be at least 18 to create an account. We do not knowingly collect personal information from children under 13. If we learn that we have, we will delete it. Contact support@giveagallon.org.

**Reason:** Terms require 18 for accounts. The privacy page currently speaks only to under-13 collection. Those age statements should be consistent.

## 9. Third-Party Links

**Current text:** Links may include wtpnews.org, civilrightshub.org, and creator websites.

**Proposed text:** Keep the current links. Add PayPal. We are not responsible for those sites' privacy practices.

**Reason:** Donors leave the site to pay on PayPal.

## 10. Data Retention

**Current text:** Account information is kept while the account is active. After deletion, personal information is removed within 30 days, except records kept for legal, tax, or fraud-prevention purposes.

**Proposed text:** [DECISION: retention periods]. Until deletion covers related records, do not promise that account deletion removes campaign, donation, payout, or support records within 30 days. Transaction records may be kept for legal, tax, fraud-prevention, and dispute purposes.

**Reason:** The current deletion code does not carry out the 30-day promise for associated records.

## 11. Changes to This Policy

**Current text:** Changes are posted with a new effective date. Continued use is acceptance.

**Proposed text:** Changes will be posted with a new effective date. Material changes will also be announced by [DECISION: notice method], if counsel agrees.

**Reason:** Continued use is a weak notice method for a privacy change.

## 12. Contact Us

**Current text:** We The People News. wtpjournalism@gmail.com. wtpnews.org.

**Proposed text:** Give-A-Gallon. [LEGAL ENTITY NAME]. [MAILING ADDRESS]. Email: support@giveagallon.org.

**Reason:** One contact email. Entity and address remain placeholders.

## Cookie and local-storage notice to add

**Current text:** One cookies paragraph. No separate notice. The audit reported that an anonymous visit set no cookies.

**Proposed text:** [DECISION: cookie and local-storage notice]. Describe Convex Auth browser storage, the 7-day referral code in local storage, notification read ids, and theme. State whether any analytics cookie is used. Add a banner only if counsel says one is required.

**Reason:** Local storage is in use even if the anonymous homepage set no cookies.

## AI support processing to add

**Current text:** Not mentioned.

**Proposed text:** Support messages may be read by automated tools to draft a reply. A person reviews account-specific requests. Do not send payment-card numbers or passwords in a support message.

**Reason:** `convex/support.ts` schedules `supportAI.handleTicket` for web and inbound email. The privacy policy should say that support text is processed automatically.
