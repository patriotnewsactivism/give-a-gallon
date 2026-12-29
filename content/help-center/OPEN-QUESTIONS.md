# Open questions for Matthew

Resolve these and confirm the working defaults before publishing.

## Fee decisions

The fee numbers in these drafts came from Matthew via Payments & Security Bot.

## Settled payout decisions

- **Payout lock — settled:** Matthew approved keeping payouts locked until the creator is verified.
- **Payout timing — settled:** Source: Payments & Security, https://github.com/patriotnewsactivism/give-a-gallon/pull/55, merged to main. A completed donation can be paid out as soon as PayPal finishes capturing it, with no multi-day clearing hold. Verified creators can request a payout at any time, and a daily job sends eligible balances at 6:00 PM US Central during standard time or 7:00 PM US Central during daylight saving time (00:00 UTC). PayPal normally credits the recipient within minutes. If the payout email has no PayPal account, the payout stays pending until it's claimed.

## Working defaults pending Matthew's confirmation

Each item below is a working default, pending Matthew's confirmation.

1. **Production backend — default pending Matthew's confirmation:** Production runs on Convex.
2. **Donor email and receipts — default pending Matthew's confirmation:** Donors give their email at checkout, and receipts go to that email. Payments & Security is building this checkout change. Publish the receipt instructions only after it is available.
3. **Verification requests — default pending Matthew's confirmation:** Creators request verification through a form, and an admin approves it. Requests are typically reviewed within 3 business days. Replace the verification form placeholder with the page from PR #68 after that PR merges.
4. **Campaign removal and appeals — default pending Matthew's confirmation:** If a campaign is removed, the creator gets a written reason and can appeal within 7 days.
5. **Refunds — default pending Matthew's confirmation:** Donations aren't refunded, except for fraud, duplicate charges, or a campaign removed before payout. This is marked "[PENDING MATTHEW'S REVIEW]" in the drafts.

6. **Email timing — default pending Matthew's confirmation:** The welcome email goes out at sign-up, and the payout-sent email goes out when the payout is sent.
7. **Proof after payout — default pending Matthew's confirmation:** Posting proof after a payout is strongly encouraged but not required. It helps a creator toward the Community Vouched tier.
8. **Changing PayPal email — default pending Matthew's confirmation:** Creators change their PayPal email in dashboard settings. Changing it locks payouts again until an admin re-confirms the new email.
9. **Failed payouts — default pending Matthew's confirmation:** Support asks the creator to confirm their PayPal email, retries once, and then escalates to an admin if the retry fails.

## Left open for Matthew

- **Refund policy:** Keep the refund policy marked as pending Matthew's review.
- **Verification proof:** Matthew still needs to decide what proof is needed for each verification tier.

## Remaining questions

1. [CONFIRM: Can a creator run only one campaign page per account?]
   - Used in: [help-center/creator-faq.md](help-center/creator-faq.md)
2. [CONFIRM: What happens to previously shared links if a creator changes their campaign URL?]
   - Used in: [help-center/creator-faq.md](help-center/creator-faq.md)
3. [CONFIRM: Can a campaign keep receiving donations after it reaches its gallon goal?]
   - Used in: [help-center/creator-faq.md](help-center/creator-faq.md)
4. [CONFIRM: How does a creator close or pause a campaign, and what happens to any remaining balance?]
   - Used in: [help-center/creator-faq.md](help-center/creator-faq.md), [canned-replies/common-replies.md](canned-replies/common-replies.md)
5. [CONFIRM: How does the team choose featured campaigns?]
   - Used in: [help-center/creator-faq.md](help-center/creator-faq.md)
6. [CONFIRM: What rules apply when someone starts a campaign to raise money for another person?]
   - Used in: [help-center/creator-faq.md](help-center/creator-faq.md)
7. [CONFIRM: Can donors pay without a PayPal account, for example with a card on the PayPal checkout page?]
   - Used in: [help-center/donor-faq.md](help-center/donor-faq.md)
8. [CONFIRM: Can an anonymous donation be changed to hide the donor's name after the donation is completed?]
   - Used in: [help-center/donor-faq.md](help-center/donor-faq.md), [canned-replies/common-replies.md](canned-replies/common-replies.md)
9. [CONFIRM: Do charges actually appear on bank statements as GIVEAGALLON?]
   - Used in: [help-center/donor-faq.md](help-center/donor-faq.md)
10. [CONFIRM: Are monthly memberships fully available, and how are their funds distributed to campaigns?]
   - Used in: [help-center/donor-faq.md](help-center/donor-faq.md), [canned-replies/common-replies.md](canned-replies/common-replies.md)
11. [CONFIRM: Should creators be able to edit or delete a campaign update after posting it?]
   - Used in: [guides/post-proof-after-payout.md](guides/post-proof-after-payout.md)
12. [CONFIRM: What proof is needed for each verification tier?]
   - Used in: [guides/get-verified.md](guides/get-verified.md)
13. [CONFIRM: What response time should support promise for scam reports, refund requests, and other manual issues?]
   - Used in: [canned-replies/common-replies.md](canned-replies/common-replies.md)

Replace all remaining placeholders, including the verification form link, before publishing.
