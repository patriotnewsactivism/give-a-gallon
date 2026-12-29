# Creator verification tiers

**DRAFT - not published - requires owner approval and legal review**

This draft is not legal advice. It has not been reviewed by counsel. It is not a live policy. Homepage verification copy is marketing text. It is not backed by a published review procedure.

A badge, if one is later shown, means only that the checks described for that badge were completed on the date recorded. A badge is not an endorsement by Give-A-Gallon, We The People News, or PayPal. It is not a guarantee that a campaign is lawful, that the creator is who the page says, or that funds will be used as described.

## Decisions needed

1. [DECISION: keep or drop the Organization tier]. The backend and frontend both have an organization key. The homepage describes three tiers and does not describe Organization. Organization campaigns can open `/[slug]/join`.
2. [DECISION: Community Vouched criteria]. Homepage copy says the community vouches through successful previous campaigns and social proof. The unused function on `main` would promote an unverified creator to `community` after 100 gallons, with no vouching step.
3. [DECISION: evidence required for Journalist Verified].
4. [DECISION: evidence required for Platform Verified].
5. [DECISION: evidence required for Organization, if that tier is kept].
6. [DECISION: how long a badge lasts, and when it is re-reviewed].
7. [DECISION: identity documents or PayPal checks required before first payout]. Current code pays a saved PayPal email and does not run an identity check.
8. [DECISION: sanctions screening before payout].
9. [DECISION: appeal deadline after a denial or revocation].
10. Align the stored tier key and the public name before any badge is shown. See the mismatch section below.
11. [LEGAL ENTITY NAME] and [MAILING ADDRESS].

Resolved for these drafts: platform name Give-A-Gallon; contact `support@giveagallon.org`; campaigns go live immediately with no pre-approval; new campaigns start unverified; creators request verification through a request form; anyone may report a campaign.

## 1. New campaigns start unverified

A campaign goes live as soon as the creator publishes it. There is no pre-approval.

Every new campaign starts as **Unverified**. Unverified means Give-A-Gallon has not completed a verification review. It does not mean the campaign has been rejected.

Donors should be able to see that a campaign is unverified. Current campaign cards hide the unverified state and show a badge only for other tiers. Neither live campaign reviewed in the audit displayed a badge.

Support activists, journalists, veterans, and families, including people whose campaigns have not been reviewed. Do not tell donors that every campaign is verified.

## 2. How a creator requests verification

Verification is optional. A creator who wants a badge submits a request form. Give-A-Gallon does not assign a badge only because a campaign went live, received donations, or reached a gallon total.

The request form is not in the current product. This section describes the intended process.

Proposed form fields:

- campaign URL
- account email
- legal name of the requester
- confirmation that the requester is at least 18
- tier requested: Community Vouched, Journalist Verified, Platform Verified, or Organization if that tier is kept
- beneficiary name, and permission if the requester is not the beneficiary
- links or files that match the tier criteria
- PayPal email that will receive payouts
- a statement that the information is true

The creator sends the form to `support@giveagallon.org`, or through a future form that stores the same fields. [DECISION: where the form lives once it is built]

Give-A-Gallon reviews the request. The reviewer may ask for more information. The reviewer may grant the requested tier, grant a lower tier, leave the campaign unverified, or deny the request.

The creator is told the result by email. A denial or a request for more information may be appealed by replying to that email. [DECISION: appeal deadline after a denial or revocation]

A granted badge can be revoked if the evidence was false, the campaign changes purpose, a payout recipient changes without a new check, or a report is upheld.

## 3. Checks required before payout

These checks are proposed operating rules. Current payout code does not perform them.

Before the first payout, and again if the payout email changes:

- the creator is at least 18
- the creator's identity has been checked by [DECISION: identity documents or PayPal checks required before first payout]
- the PayPal account that will receive the payout is eligible and is controlled by the creator or the disclosed beneficiary
- [DECISION: sanctions screening before payout]
- the campaign is not under a payout freeze

Entering a PayPal email on the dashboard currently saves that email and marks legacy account-status fields active. That step is not identity verification.

If a required check is incomplete, the payout stays on hold. Do not publish a "verification period" promise until a hold exists in code.

## 4. Proposed tier criteria

Public names below follow the homepage where the homepage names a tier. Stored keys in code do not all match those names.

### Unverified

- Default for every new campaign.
- No review has been completed.
- The campaign may still be live and may still receive contributions, because publishing is immediate.

### Community Vouched

Homepage name: Community Vouched.  
Frontend label today: Community Verified.  
Stored key today: `community`.

[DECISION: Community Vouched criteria]

Proposed criteria, for owner review:

- the creator submitted the request form
- the campaign has a stated beneficiary and fund use
- [DECISION: what "vouched" means — for example, a minimum number of named vouchers, a completed prior campaign, or both]
- no open report that the reviewer treats as disqualifying

Do not describe this tier as community-vouched if the only rule is an automatic 100-gallon threshold.

### Journalist Verified

Homepage name: Journalist Verified.  
Frontend label today: Journalist Verified.  
Stored key today: `journalist`.

[DECISION: evidence required for Journalist Verified]

Proposed criteria, for owner review:

- the creator submitted the request form
- the creator submitted published work, bylines, or a commission that shows independent reporting or documentary work
- the reviewer checked that the submitted work is publicly available or otherwise authentic
- the campaign purpose matches reporting, documentation, or related travel

A journalism badge means the submitted work was reviewed. It does not mean Give-A-Gallon endorses the reporting.

### Platform Verified

Homepage name: Platform Verified.  
Frontend key today: `platform`.  
`main` schema and `updateVerificationTier` key: `platform_verified`.  
July 14, 2026 branch schema key: `platform`.

[DECISION: evidence required for Platform Verified]

Proposed criteria, for owner review:

- the creator submitted the request form
- identity was checked
- the stated mission and beneficiary were reviewed
- the payout PayPal account was checked
- the review date was recorded

Homepage copy currently says identity and mission are "manually verified by the Give-A-Gallon team." Use that sentence only after the review actually happens and the date can be shown.

### Organization

[DECISION: keep or drop the Organization tier]

If kept, proposed public name: Organization.  
Frontend label today: Organization Verified.  
Stored key today: `organization`.

[DECISION: evidence required for Organization, if that tier is kept]

Proposed criteria, for owner review:

- the organization submitted the request form
- the legal name and a public contact were reviewed
- a person authorized to act for the organization was identified
- the campaign beneficiary and fund use were stated

If the tier is dropped, remove the organization badge, the `/[slug]/join` organization gate, and the unused key from public copy.

## 5. Name and key mismatches

These mismatches will hide or mislabel badges if a tier is assigned before they are fixed. This draft does not change code.

| Place | Community | Journalist | Organization | Highest tier |
|---|---|---|---|---|
| Homepage | Community Vouched | Journalist Verified | not listed | Platform Verified |
| `src/lib/constants.ts` | Community Verified (`community`) | Journalist Verified (`journalist`) | Organization Verified (`organization`) | Platform Verified (`platform`) |
| `convex/constants.ts` on `main` | Community (`community`) | Journalist (`journalist`) | Organization (`organization`) | Platform Verified (`platform_verified`) |
| `main` schema and `updateVerificationTier` | `community` | `journalist` | `organization` | `platform_verified` |
| July 14, 2026 branch schema | `community` | `journalist` | `organization` | `platform` |
| `convex/devTools.ts` and `convex/seedData.ts` on `main` | `community` | `journalist` | `organization` | seed and demo data use `platform` |

The frontend looks up `VERIFICATION_TIERS[status]`. A creator stored as `platform_verified` would not match the frontend key `platform`, so the Platform Verified badge would not display. A creator stored as `platform` would not match `main`'s schema validator, which expects `platform_verified`.

`src/pages/LandingPage.tsx` imports `VERIFICATION_TIERS` from `convex/constants.ts`, so homepage cards use the backend labels ("Community", "Journalist") if a badge is shown there. Explore and campaign pages import the frontend constants, which say "Community Verified" and use the key `platform`.

## 6. What the code does today

On `main`:

- `updateVerificationTier` lets a caller who passes an admin user id set any allowed tier and write an audit row. It checks that the passed user id has role `admin`. It does not check the signed-in caller.
- `triggerAutoVerificationCheck` can move an unverified creator to `community` at 100 gallons. The audit reason says ">100 gallons"; the code uses `>= 100`. There is no community vouching.
- Neither function is called from elsewhere in the repository.
- The July 14, 2026 branch has no backend function that changes verification.

Do not tell creators that verification is automatic.

## 7. Non-endorsement disclaimer

Proposed public sentence:

> Verification badges describe only the checks listed for that badge, as of the review date. A badge is not an endorsement by Give-A-Gallon or PayPal, and it is not a guarantee that funds will be used as the campaign describes. New campaigns are unverified. Campaigns go live when the creator publishes them, without pre-approval.

## 8. Reports

Anyone may report a campaign or a badge to `support@giveagallon.org`. Reports are reviewed. Payouts can be frozen and campaigns can be removed. A creator may appeal. See `prohibited-campaigns-and-fund-use.md`.

## Contact

Give-A-Gallon  
[LEGAL ENTITY NAME]  
[MAILING ADDRESS]  
Email: support@giveagallon.org
