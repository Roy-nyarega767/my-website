/* ------------------------------------------------------------------ */
/* Kenyan phone number helpers — shared by the form and the server.    */
/* ------------------------------------------------------------------ */

// Accepts 07XXXXXXXX, 01XXXXXXXX, 2547XXXXXXXX, +2541XXXXXXXX (spaces/dashes ignored).
export function isValidKenyanNumber(value: string) {
  const digits = value.replace(/[\s-]/g, "");
  return /^(?:\+?254|0)(?:7|1)\d{8}$/.test(digits);
}

// Converts any accepted format to the one M-PESA needs: 2547XXXXXXXX / 2541XXXXXXXX.
export function toMpesaFormat(value: string) {
  const digits = value.replace(/[\s-]/g, "").replace(/^\+/, "");
  if (digits.startsWith("254")) return digits;
  if (digits.startsWith("0")) return "254" + digits.slice(1);
  return digits;
}

// Shows 254712345678 as 0712 345 678 for messages to the customer.
export function toLocalDisplay(value: string) {
  const m = toMpesaFormat(value);
  const local = "0" + m.slice(3);
  return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
}
