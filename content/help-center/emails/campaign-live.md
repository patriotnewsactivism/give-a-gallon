# Campaign live email

> Draft for Matthew's review. Do not publish until the [CONFIRM] items are resolved.

**Implementation note:** This email doesn't exist yet. Send it once, when a creator first saves a new campaign. Campaigns go live immediately. Fields below use the creator record: `displayName` and `slug`. Proposed new field: `creatorEmail`, for the creator's account email.

**To:** {{creatorEmail}}

**Subject:** Your campaign is live on Give-A-Gallon

**Preview text:** Share your link before you head out.

---

Hi {{displayName}},

Your campaign is live on Give-A-Gallon. Supporters can now give to your work.

[View your campaign](https://www.giveagallon.org/{{slug}})

Here are a few ways to share it before you go:

- Tell people where you're going, when, and what the fuel will help you do.
- Open [Your Tank](https://www.giveagallon.org/dashboard) and select **Copy Link**, or use **Tweet**, **Facebook**, **Text**, or **Copy** on your campaign page.
- Put your link in your social media bio, at the end of an article or video, or in a message to friends.
- Keep private details, like your home address, out of your posts.

Add your PayPal email in [Your Tank](https://www.giveagallon.org/dashboard), and submit the verification request form at [LINK: verification form page from PR #68, add after merge]. Payouts stay locked until you're verified. After your trip, post an update to show supporters what their gallons made possible.

Need help? Visit [Support](https://www.giveagallon.org/support) or email support@giveagallon.org.

— The Give-A-Gallon Team
