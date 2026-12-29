# Set up PayPal payouts

> Draft for Matthew's review. Do not publish until the [CONFIRM] items are resolved.

Give-A-Gallon sends creator payouts to a PayPal email address.

## Connect your PayPal email

1. [Create your campaign page](start-a-campaign.md) first. You need a saved page before you can connect PayPal.
2. Open [Your Tank](https://www.giveagallon.org/dashboard).
3. Find **Connect PayPal to Get Paid**.
4. Enter the email address for your PayPal account under **PayPal Email Address**. Check it carefully.
5. Select **Connect PayPal — Start Getting Paid**.
6. When it's saved, you'll see **PayPal account connected successfully!** The balance panel then shows **Connected**.

This step only saves your email address. It doesn't sign you in to PayPal or check your identity. [CONFIRM: Must a creator complete PayPal identity verification before receiving payouts, as the Terms say?]

## See your balance and request a payout

Once connected, **Your Balance** shows **Available** and **Pending** amounts. A dashboard payout sends your full available balance to your PayPal balance.

- **Platform fee:** Give-A-Gallon keeps 5%.
- **PayPal checkout fee:** The creator's share also pays PayPal's checkout fee. PayPal publishes this fee as 3.49% + $0.49. The actual amount may vary.
- **Payout fee:** The creator's share also pays a $0.25 payout fee.

| Donation | Creator receives |
| --- | --- |
| $4.25 (1 gallon) | About $3.15 |
| $42.50 (10 gallons) | About $38.15 |

These examples are estimates. The exact amount depends on PayPal's actual fee.

[CONFIRM: When are payouts sent, and how long do they take to arrive in PayPal?]

## Moving money from PayPal to your bank or card

After a payout reaches your PayPal balance, you decide how to move it:

- **Standard transfer:** Free.
- **Instant transfer:** If you choose to move money from your PayPal balance, PayPal charges for an instant transfer to your bank or debit card. Give-A-Gallon adds nothing. PayPal charges 1.75% for personal accounts (minimum $0.25, maximum $25) or 1.5% for business accounts (minimum $0.50). Give-A-Gallon doesn't charge this fee.

See [PayPal's published fees](https://www.paypal.com/us/digital-wallet/paypal-consumer-fees) for details.

## Automatic payouts

The backend also has a daily automatic payout job, scheduled for 00:00 UTC (6 PM Central Standard Time or 7 PM Central Daylight Time the previous day). It is set to pay active creators who have a PayPal email.

[CONFIRM: Is there a verification period or hold before a new creator's first payout, and how long does it last?]

## Change your PayPal email

The dashboard shows the email field only before you connect. There's no PayPal field in **Profile**. If you entered the wrong address, contact [Support](https://www.giveagallon.org/support) right away under **Payouts & PayPal**. [CONFIRM: How can a creator change or remove a PayPal email after connecting it?]

## If something goes wrong

- **"Creator profile not found"**: create your page in [Profile](https://www.giveagallon.org/settings) first.
- **"Please enter a valid PayPal email address"**: enter your PayPal email, then select the connect button again.
- **Payout error or missing payout**: contact [Support](https://www.giveagallon.org/support) and choose **Payouts & PayPal**. Include your campaign link and the payout ID if the dashboard showed one.

After you receive funds and use them, [post an update](post-proof-after-payout.md).
