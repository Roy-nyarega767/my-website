
// Send customer order details to your email using FormSubmit.
try {
  const emailResponse = await fetch(
    "https://formsubmit.co/ajax/roynyarega767@gmail.com",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: "New InstantKredo Airtime Order",
        _template: "table",
        Network: operator.name,
        "M-PESA Phone Number": fromNumber,
        "Recipient Phone Number": toNumber,
        "Airtime Amount": `KSh ${amountValue}`,
        "Estimated Customer Payment": `KSh ${youPay}`,
        "Order Date": new Date().toLocaleString("en-KE"),
      }),
    }
  );

  const emailData = await emailResponse.json();

  if (String(emailData.success) !== "true") {
    throw new Error(emailData.message || "Email submission failed.");
  }
} catch (error) {
  setPayment({
    stage: "failed",
    reason: "We could not submit your order details. Please try again.",
  });
  return;
}
