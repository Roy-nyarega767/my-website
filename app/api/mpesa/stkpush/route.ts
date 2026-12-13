import { sendStkPush } from "../../../lib/mpesa";
import { CURRENT_RATE, MIN_AMOUNT, isValidAmount, priceAfterDiscount } from "../../../lib/pricing";
import { isValidKenyanNumber, toMpesaFormat } from "../../../lib/phone";

const OPERATORS = ["Safaricom", "Airtel"];

/**
 * POST /api/mpesa/stkpush
 * Body: { operator, fromNumber, toNumber, amount }   (amount = airtime value in KSh)
 *
 * The price is worked out HERE on the server from CURRENT_RATE, so a
 * customer cannot change what they are charged by editing the page.
 */
export async function POST(request: Request) {
  let body: { operator?: string; fromNumber?: string; toNumber?: string; amount?: number | string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const operator = String(body.operator ?? "");
  const fromNumber = String(body.fromNumber ?? "");
  const toNumber = String(body.toNumber ?? "");
  const airtimeAmount = Number(body.amount);

  if (!OPERATORS.includes(operator)) {
    return Response.json({ error: "Please choose Safaricom or Airtel." }, { status: 400 });
  }
  if (!isValidKenyanNumber(fromNumber)) {
    return Response.json({ error: "Enter a valid M-PESA number to charge." }, { status: 400 });
  }
  if (!isValidKenyanNumber(toNumber)) {
    return Response.json({ error: "Enter a valid recipient number." }, { status: 400 });
  }
  if (!isValidAmount(airtimeAmount)) {
    return Response.json(
      { error: `Enter a whole amount of at least KSh ${MIN_AMOUNT}.` },
      { status: 400 }
    );
  }

  const amountToCharge = priceAfterDiscount(airtimeAmount, CURRENT_RATE);

  try {
    const result = await sendStkPush({
      phone: toMpesaFormat(fromNumber), // the prompt goes to the "From" number
      amount: amountToCharge,
      accountReference: "InstantKredo",
      description: "Airtime",
    });

    // TODO (next stage): save this order — checkoutRequestId, operator,
    // toNumber, airtimeAmount, amountToCharge — so airtime can be sent
    // once payment is confirmed.

    return Response.json({
      checkoutRequestId: result.checkoutRequestId,
      amountCharged: amountToCharge,
      airtimeAmount,
    });
  } catch (error) {
    console.error("[M-PESA] STK push failed:", error);
    return Response.json(
      { error: "We could not send the M-PESA prompt. Please check the number and try again." },
      { status: 502 }
    );
  }
}
