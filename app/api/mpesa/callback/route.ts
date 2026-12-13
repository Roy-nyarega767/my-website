/**
 * POST /api/mpesa/callback
 * Safaricom sends the final payment result here (only once the site is
 * online at a public https address set as MPESA_CALLBACK_URL).
 *
 * For now it records the result in the server log. In the next stage it
 * will mark the order as paid and trigger the airtime top-up.
 */
export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const callback = payload?.Body?.stkCallback;

    if (callback) {
      const items: { Name: string; Value?: string | number }[] = callback.CallbackMetadata?.Item ?? [];
      const get = (name: string) => items.find((i) => i.Name === name)?.Value;

      console.log("[M-PESA] Callback received:", {
        checkoutRequestId: callback.CheckoutRequestID,
        resultCode: callback.ResultCode,
        resultDesc: callback.ResultDesc,
        amount: get("Amount"),
        receipt: get("MpesaReceiptNumber"),
        phone: get("PhoneNumber"),
      });

      // TODO (next stage): if ResultCode === 0, look up the order by
      // CheckoutRequestID, confirm the amount matches, and send the airtime.
    }
  } catch (error) {
    console.error("[M-PESA] Could not read callback:", error);
  }

  // Always acknowledge so Safaricom does not keep retrying.
  return Response.json({ ResultCode: 0, ResultDesc: "Accepted" });
}
