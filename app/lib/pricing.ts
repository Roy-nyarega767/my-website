/* ------------------------------------------------------------------ */
/* Pricing — shared by the form (browser) and the payment server.      */
/* Change the rate or minimum HERE; both sides follow automatically.   */
/* ------------------------------------------------------------------ */

// Discount in percent, the same for all operators (7.6 = 7.6% off).
export const CURRENT_RATE = 7.6;

// Smallest airtime amount a customer can buy (KSh). No maximum.
export const MIN_AMOUNT = 20;

// Keeps a rate within 0–100% so a typo can never produce a negative price.
export function safeRate(rate: number) {
  if (!Number.isFinite(rate)) return 0;
  return Math.min(Math.max(rate, 0), 100);
}

// What the customer pays for an airtime amount. M-PESA only charges whole
// shillings, so the result is rounded to the nearest shilling.
export function priceAfterDiscount(airtimeAmount: number, ratePercent: number = CURRENT_RATE) {
  return Math.round(airtimeAmount * (1 - safeRate(ratePercent) / 100));
}

// True when the airtime amount can be bought.
export function isValidAmount(airtimeAmount: number) {
  return Number.isInteger(airtimeAmount) && airtimeAmount >= MIN_AMOUNT;
}
