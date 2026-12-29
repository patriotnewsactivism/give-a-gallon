# Open questions for Matthew

Resolve these and confirm the working defaults before publishing.

## Fee decisions

The fee numbers in these drafts came from Matthew via Payments & Security Bot.

## Working defaults pending Matthew's confirmation

Each item below is a working default, pending Matthew's confirmation.

1. **Production backend — default pending Matthew's confirmation:** Production runs on Convex.
2. **Donor email and receipts — default pending Matthew's confirmation:** Donors give their email at checkout, and receipts go to that email. Payments & Security is building this checkout change. Publish the receipt instructions only after it is available.
3. **Verification requests — default pending Matthew's confirmation:** Creators request verification through a form, and an admin approves it. Requests are typically reviewed within 3 business days. The form is being built in issue #43. Replace the verification form placeholder when it's available.
4. **Payout lock — default pending Matthew's confirmation:** Payouts stay locked until the creator is verified.
5. **Campaign removal and appeals — default pending Matthew's confirmation:** If a campaign is removed, the creator gets a written reason and can appeal within 7 days.
6. **Refunds — default pending Matthew's confirmation:** Donations aren't refunded, except for fraud, duplicate charges, or a campaign removed before payout. This is marked "[PENDING MATTHEW'S REVIEW]" in the drafts.
7. **Payout timing — default pending Matthew's confirmation:** PR #55 doesn't clearly settle both when payouts are sent and when they arrive, so the drafts use a confirmation placeholder. Its code includes a daily scheduled payout and a 24-hour hold after a campaign is created, while the dashboard still mentions pending funds clearing in about 2 business days.

## Remaining questions

1. [CONFIRM: payout timing per #55]
   - Used in: [help-center/creator-faq.md](help-center/creator-faq.md), [guides/set-up-paypal-payouts.md](guides/set-up-paypal-payouts.md), [emails/payout-sent.md](emails/payout-sent.md), [canned-replies/common-replies.md](canned-replies/common-replies.md)
2. [CONFIRM: Can a creator run only one campaign page per account?]
   - Used in: [help-center/creator-faq.md](help-center/creator-faq.md)
3. [CONFIRM: What happens to previously shared links if a creator changes their campaign URL?]
   - Used in: [help-center/creator-faq.md](help-center/creator-faq.md)
4. [CONFIRM: Can a campaign keep receiving donations after it reaches its gallon goal?]
   - Used in: [help-center/creator-faq.md](help-center/creator-faq.md)
5. [CONFIRM: How does a creator close or pause a campaign, and what happens to any remaining balance?]
   - Used in: [help-center/creator-faq.md](help-center/creator-faq.md), [canned-replies/common-replies.md](canned-replies/common-replies.md)
6. [CONFIRM: How does the team choose featured campaigns?]
   - Used in: [help-center/creator-faq.md](help-center/creator-faq.md)
7. [CONFIRM: What rules apply when someone starts a campaign to raise money for another person?]
   - Used in: [help-center/creator-faq.md](help-center/creator-faq.md)
8. [CONFIRM: Can donors pay without a PayPal account, for example with a card on the PayPal checkout page?]
   - Used in: [help-center/donor-faq.md](help-center/donor-faq.md)
9. [CONFIRM: Can an anonymous donation be changed to hide the donor's name after the donation is completed?]
   - Used in: [help-center/donor-faq.md](help-center/donor-faq.md), [canned-replies/common-replies.md](canned-replies/common-replies.md)
10. [CONFIRM: Do charges actually appear on bank statements as GIVEAGALLON?]
   - Used in: [help-center/donor-faq.md](help-center/donor-faq.md)
11. [CONFIRM: Are monthly memberships fully available, and how are their funds distributed to campaigns?]
   - Used in: [help-center/donor-faq.md](help-center/donor-faq.md), [canned-replies/common-replies.md](canned-replies/common-replies.md)
12. [CONFIRM: Are creators required to post proof after a payout, and if so, by when and what happens if they don't?]
   - Used in: [guides/post-proof-after-payout.md](guides/post-proof-after-payout.md)
13. [CONFIRM: Should creators be able to edit or delete a campaign update after posting it?]
   - Used in: [guides/post-proof-after-payout.md](guides/post-proof-after-payout.md)
14. [CONFIRM: What proof is needed for each verification tier?]
   - Used in: [guides/get-verified.md](guides/get-verified.md)
15. [CONFIRM: Should creators receive the Community badge automatically after 100 gallons, and is that automatic check running?]
   - Used in: [guides/get-verified.md](guides/get-verified.md)
16. [CONFIRM: How can a creator change or remove a PayPal email after connecting it?]
   - Used in: [guides/set-up-paypal-payouts.md](guides/set-up-paypal-payouts.md), [canned-replies/common-replies.md](canned-replies/common-replies.md)
17. [CONFIRM: When should welcome, donation receipt, payout sent, and campaign live emails be sent, once they are connected to the site?]
   - Used in: [emails/welcome.md](emails/welcome.md), [emails/payout-sent.md](emails/payout-sent.md)
18. [CONFIRM: What response time should support promise for scam reports, refund requests, and other manual issues?]
   - Used in: [canned-replies/common-replies.md](canned-replies/common-replies.md)
19. [CONFIRM: What should support do when a payout fails or is returned by PayPal?]
   - Used in: [canned-replies/common-replies.md](canned-replies/common-replies.md)

Replace all remaining placeholders, including the verification form link, before publishing.
