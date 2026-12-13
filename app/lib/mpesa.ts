/* ------------------------------------------------------------------ */
/* M-PESA (Safaricom Daraja) — SERVER ONLY.                            */
/* Only the files in app/api/ may import this. It reads your secret    */
/* keys from .env.local, which must never reach the browser.           */
/* ------------------------------------------------------------------ */

type MpesaConfig = {
  baseUrl: string;
  consumerKey: string;
  consumerSecret: string;
  shortcode: string;
  passkey: string;
  callbackUrl: string;
  transactionType: "CustomerPayBillOnline" | "CustomerBuyGoodsOnline";
  partyB: string;
};

function getConfig(): MpesaConfig {
  const env = (process.env.MPESA_ENV ?? "sandbox").toLowerCase();
  const required = [
    "MPESA_CONSUMER_KEY",
    "MPESA_CONSUMER_SECRET",
    "MPESA_SHORTCODE",
    "MPESA_PASSKEY",
    "MPESA_CALLBACK_URL",
  ] as const;

  const missing = required.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`M-PESA is not set up. Missing in .env.local: ${missing.join(", ")}`);
  }

  const shortcode = process.env.MPESA_SHORTCODE!;
  const isTill = (process.env.MPESA_TRANSACTION_TYPE ?? "paybill").toLowerCase() === "till";

  return {
    baseUrl: env === "production" ? "https://api.safaricom.co.ke" : "https://sandbox.safaricom.co.ke",
    consumerKey: process.env.MPESA_CONSUMER_KEY!,
    consumerSecret: process.env.MPESA_CONSUMER_SECRET!,
    shortcode,
    passkey: process.env.MPESA_PASSKEY!,
    callbackUrl: process.env.MPESA_CALLBACK_URL!,
    transactionType: isTill ? "CustomerBuyGoodsOnline" : "CustomerPayBillOnline",
    // For a till, PartyB is the till number; for a paybill it is the shortcode.
    partyB: isTill ? process.env.MPESA_TILL_NUMBER ?? shortcode : shortcode,
  };
}

/* ---------------------------- Access token ------------------------- */

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAccessToken(config: MpesaConfig) {
  // Reuse the token until 60 seconds before it expires.
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) return cachedToken.value;

  const credentials = Buffer.from(`${config.consumerKey}:${config.consumerSecret}`).toString("base64");
  const res = await fetch(`${config.baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${credentials}` },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Could not sign in to M-PESA (status ${res.status}). Check your consumer key and secret.`);
  }

  const data = (await res.json()) as { access_token: string; expires_in: string | number };
  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + Number(data.expires_in) * 1000,
  };
  return cachedToken.value;
}

/* ------------------------- Password & timestamp -------------------- */

// Timestamp in Kenyan time (EAT, UTC+3) as YYYYMMDDHHmmss.
function timestampNow() {
  const eat = new Date(Date.now() + 3 * 60 * 60 * 1000);
  return eat.toISOString().replace(/[-:T]/g, "").slice(0, 14);
}

function passwordFor(config: MpesaConfig, timestamp: string) {
  return Buffer.from(config.shortcode + config.passkey + timestamp).toString("base64");
}

/* ------------------------------ STK push --------------------------- */

export type StkPushResult = {
  checkoutRequestId: string;
  merchantRequestId: string;
  customerMessage: string;
};

/**
 * Sends the M-PESA PIN prompt to `phone` (format 2547XXXXXXXX) for `amount` KSh.
 */
export async function sendStkPush(params: {
  phone: string;
  amount: number;
  accountReference: string;
  description: string;
}): Promise<StkPushResult> {
  const config = getConfig();
  const token = await getAccessToken(config);
  const timestamp = timestampNow();

  const res = await fetch(`${config.baseUrl}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({
      BusinessShortCode: config.shortcode,
      Password: passwordFor(config, timestamp),
      Timestamp: timestamp,
      TransactionType: config.transactionType,
      Amount: params.amount,
      PartyA: params.phone,
      PartyB: config.partyB,
      PhoneNumber: params.phone,
      CallBackURL: config.callbackUrl,
      AccountReference: params.accountReference.slice(0, 12),
      TransactionDesc: params.description.slice(0, 13),
    }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok || data.ResponseCode !== "0") {
    const reason = data.errorMessage ?? data.ResponseDescription ?? `status ${res.status}`;
    throw new Error(`M-PESA did not accept the request: ${reason}`);
  }

  return {
    checkoutRequestId: data.CheckoutRequestID,
    merchantRequestId: data.MerchantRequestID,
    customerMessage: data.CustomerMessage,
  };
}

/* ---------------------------- Status check ------------------------- */

export type PaymentStatus =
  | { status: "pending" }
  | { status: "success" }
  | { status: "failed"; reason: string };

// Plain-language reasons for the common M-PESA result codes.
const RESULT_MESSAGES: Record<string, string> = {
  "1": "Your M-PESA balance is not enough for this payment.",
  "1032": "You cancelled the M-PESA prompt.",
  "1037": "The M-PESA prompt timed out before a PIN was entered.",
  "2001": "The M-PESA PIN entered was incorrect.",
  "1025": "M-PESA could not send the prompt. Please try again.",
  "1019": "The payment request expired. Please try again.",
};

/**
 * Asks M-PESA whether the customer has paid.
 */
export async function checkPaymentStatus(checkoutRequestId: string): Promise<PaymentStatus> {
  const config = getConfig();
  const token = await getAccessToken(config);
  const timestamp = timestampNow();

  const res = await fetch(`${config.baseUrl}/mpesa/stkpushquery/v1/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({
      BusinessShortCode: config.shortcode,
      Password: passwordFor(config, timestamp),
      Timestamp: timestamp,
      CheckoutRequestID: checkoutRequestId,
    }),
  });

  const data = await res.json().catch(() => ({}));

  // While the customer is still entering their PIN, M-PESA answers with an
  // error that means "still processing" — treat it as pending, not a failure.
  if (data.errorCode === "500.001.1001" || /being processed/i.test(data.errorMessage ?? "")) {
    return { status: "pending" };
  }

  if (data.ResultCode === undefined) {
    // Rate limits and temporary errors: keep waiting rather than failing the customer.
    return { status: "pending" };
  }

  const code = String(data.ResultCode);
  if (code === "0") return { status: "success" };

  return {
    status: "failed",
    reason: RESULT_MESSAGES[code] ?? data.ResultDesc ?? "The payment was not completed.",
  };
}
