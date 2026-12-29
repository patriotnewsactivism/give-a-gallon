/** PayPal API host. PAYPAL_ENV must be exactly "live" or "sandbox". */
export function paypalBase(): string {
  const env = process.env.PAYPAL_ENV;
  if (env === "sandbox") return "https://api-m.sandbox.paypal.com";
  if (env === "live") return "https://api-m.paypal.com";
  throw new Error('PAYPAL_ENV must be set to "live" or "sandbox"');
}
