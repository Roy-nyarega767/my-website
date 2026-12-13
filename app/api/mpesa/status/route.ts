import { checkPaymentStatus } from "../../../lib/mpesa";

/**
 * POST /api/mpesa/status
 * Body: { checkoutRequestId }
 * Returns { status: "pending" | "success" | "failed", reason? }
 */
export async function POST(request: Request) {
  let checkoutRequestId = "";
  try {
    const body = await request.json();
    checkoutRequestId = String(body.checkoutRequestId ?? "");
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!/^ws_CO_\w+$/.test(checkoutRequestId)) {
    return Response.json({ error: "Invalid payment reference." }, { status: 400 });
  }

  try {
    const result = await checkPaymentStatus(checkoutRequestId);
    return Response.json(result);
  } catch (error) {
    console.error("[M-PESA] Status check failed:", error);
    // Keep the customer waiting rather than showing a false failure.
    return Response.json({ status: "pending" });
  }
}
