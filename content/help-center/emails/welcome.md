# Welcome email

> Draft for Matthew's review. Do not publish until the [CONFIRM] items are resolved.

**Implementation note:** No welcome email exists in `convex/emails.ts`. Send this after a new user verifies their email. The signup code collects `name` and `email` on the user record. `{{name}}` and `{{email}}` below refer to those fields. [CONFIRM: When should welcome, donation receipt, payout sent, and campaign live emails be sent, once they are connected to the site?]

**To:** {{email}}

**Subject:** Welcome to Give-A-Gallon

**Preview text:** Set up your page or find a campaign to fuel.

---

Hi {{name}},

Welcome to Give-A-Gallon. We're glad you're here.

Supporters give in gallons. One gallon is $4.25 and helps activists, journalists, and others get to the places where their work happens.

**Starting a campaign?**

1. [Create your page](https://www.giveagallon.org/settings).
2. [Add your PayPal email](https://www.giveagallon.org/dashboard) so you can receive payouts.
3. Submit the verification request form: [LINK: verification form, #43]. An admin reviews requests, typically within 3 business days. Payouts stay locked until you're verified.
4. Share your link before you go.

**Looking to support someone?**

[Browse campaigns](https://www.giveagallon.org/explore) and give a gallon to work you care about.

Need help? Visit [Support](https://www.giveagallon.org/support) or email support@giveagallon.org.

— The Give-A-Gallon Team
