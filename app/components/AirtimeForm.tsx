"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { CURRENT_RATE, MIN_AMOUNT, priceAfterDiscount, safeRate } from "../lib/pricing";
import { isValidKenyanNumber, toLocalDisplay } from "../lib/phone";

/* ------------------------------------------------------------------ */
/* Settings — change these without touching the layout                 */
/* ------------------------------------------------------------------ */

// The current rate and the minimum amount now live in app/lib/pricing.ts,
// so the form and the M-PESA server always use the same figures.

type Operator = { name: string; logo: string };

// Logo files live in: public/logos/
const OPERATORS: Operator[] = [
  { name: "Safaricom", logo: "/logos/safaricom.png" },
  { name: "Airtel", logo: "/logos/airtel.png" },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function formatKsh(value: number) {
  return value.toLocaleString("en-KE", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

// Shows 7.6 as "7.6" and 8 as "8" (no trailing ".0").
function formatRate(rate: number) {
  return safeRate(rate).toLocaleString("en-KE", { maximumFractionDigits: 2 });
}

// Input look: white, light grey border, slightly rounded. Turns red when invalid.
function fieldClass(hasError: boolean) {
  return `h-11 w-full rounded-md border bg-white px-3 text-[15px] text-[var(--color-text)] outline-none transition placeholder:text-slate-400 ${
    hasError
      ? "border-[#E11D2E] focus:ring-2 focus:ring-[#E11D2E]/15"
      : "border-[#D3D7E0] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[#5BC17F]/20"
  }`;
}

const LABEL = "mb-2 block text-sm font-semibold text-[#1F2937]";
const ERROR_TEXT = "mt-1.5 text-xs text-[#E11D2E]";

/* ------------------------------------------------------------------ */
/* Operator dropdown (logos inside the button and the list)            */
/* ------------------------------------------------------------------ */

function OperatorSelect({
  value,
  onChange,
  labelId,
}: {
  value: Operator;
  onChange: (op: Operator) => void;
  labelId: string;
}) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  // Close when clicking anywhere outside the dropdown.
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function choose(op: Operator) {
    onChange(op);
    setOpen(false);
  }

  // Keyboard support: arrows to move, Enter to pick, Escape to close.
  function handleKeyDown(event: React.KeyboardEvent) {
    if (!open && (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      setHighlight(OPERATORS.findIndex((o) => o.name === value.name));
      setOpen(true);
      return;
    }
    if (!open) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlight((h) => (h + 1) % OPERATORS.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlight((h) => (h - 1 + OPERATORS.length) % OPERATORS.length);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(OPERATORS[highlight]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={labelId}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={handleKeyDown}
        className="flex h-14 w-full items-center justify-between rounded-md border border-[#D3D7E0] bg-white px-2.5 text-left outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[#5BC17F]/20"
      >
        <span className="flex items-center gap-3">
          <Image
            src={value.logo}
            alt=""
            width={60}
            height={32}
            unoptimized
            className="h-8 w-[60px] rounded object-contain"
          />
          <span className="text-[15px] text-[var(--color-text)]">{value.name}</span>
        </span>
        {/* Solid caret, as in the reference */}
        <svg
          viewBox="0 0 10 6"
          className={`mr-2 h-1.5 w-2.5 text-[#111827] transition ${open ? "rotate-180" : ""}`}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M0 0h10L5 6z" />
        </svg>
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={labelId}
          className="absolute z-20 mt-1 w-full overflow-hidden rounded-md border border-[#D3D7E0] bg-white py-1 shadow-lg"
        >
          {OPERATORS.map((op, index) => {
            const selected = op.name === value.name;
            return (
              <li
                key={op.name}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setHighlight(index)}
                onClick={() => choose(op)}
                className={`flex cursor-pointer items-center gap-3 px-2.5 py-2 ${
                  highlight === index ? "bg-[#F1F8F4]" : ""
                }`}
              >
                <Image
                  src={op.logo}
                  alt=""
                  width={60}
                  height={32}
                  unoptimized
                  className="h-8 w-[60px] rounded object-contain"
                />
                <span className={`text-[15px] text-[var(--color-text)] ${selected ? "font-semibold" : ""}`}>
                  {op.name}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The form                                                            */
/* ------------------------------------------------------------------ */

type Errors = { from?: string; to?: string; amount?: string };

// Where the payment is up to.
type Payment =
  | { stage: "idle" }
  | { stage: "sending" }
  | { stage: "waiting"; phone: string; charged: number }
  | { stage: "success"; charged: number; airtime: number; to: string; operator: string }
  | { stage: "failed"; reason: string };

const POLL_EVERY_MS = 5000; // check with M-PESA every 5 seconds
const GIVE_UP_AFTER_MS = 120_000; // stop waiting after 2 minutes

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function AirtimeForm() {
  const [operator, setOperator] = useState<Operator>(OPERATORS[0]);
  const [fromNumber, setFromNumber] = useState("");
  const [toNumber, setToNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [payment, setPayment] = useState<Payment>({ stage: "idle" });
  const busy = payment.stage === "sending" || payment.stage === "waiting";

  // Stop checking if the customer leaves the page mid-payment.
  const activeRef = useRef(true);
  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
    };
  }, []);

  const operatorLabelId = useId();
  const fromId = useId();
  const toId = useId();
  const amountId = useId();

  // One shared rate: the bar and the calculation below both use it.
  const rate = safeRate(CURRENT_RATE);

  const amountValue = Number(amount);

  // Live calculator: works for ANY positive amount the customer types,
  // updating on every keystroke and always using the current rate.
  const hasAmount = amount.trim() !== "" && Number.isFinite(amountValue) && amountValue > 0;
  const exactPay = hasAmount ? amountValue * (1 - rate / 100) : 0; // e.g. 307.692
  const youPay = hasAmount ? priceAfterDiscount(amountValue, rate) : 0; // M-PESA charge, whole KSh
  const youSave = hasAmount ? amountValue - youPay : 0;
  const wasRounded = hasAmount && Math.abs(exactPay - youPay) >= 0.005;

  // Rules checked when the customer submits.
  const amountIsValid =
    hasAmount && Number.isInteger(amountValue) && amountValue >= MIN_AMOUNT;

  // Friendly hint shown under the calculator when the amount can't be bought yet.
  const amountHint = !hasAmount
    ? ""
    : !Number.isInteger(amountValue)
    ? "Airtime is sold in whole shillings."
    : amountValue < MIN_AMOUNT
    ? `Minimum purchase is KSh ${MIN_AMOUNT}.`
    : "";

  function validate(): Errors {
    const found: Errors = {};
    if (!isValidKenyanNumber(fromNumber)) found.from = "Enter a valid phone number, e.g. 0712345678.";
    if (!isValidKenyanNumber(toNumber)) found.to = "Enter a valid recipient number, e.g. 0722345678.";
    if (!amountIsValid)
      found.amount = `Enter a whole amount of at least KSh ${MIN_AMOUNT}.`;
    return found;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // Snapshot the order so later edits to the form don't change it.
    const order = { operator: operator.name, fromNumber, toNumber, amount: amountValue };

    // 1. Ask the server to send the M-PESA prompt to the "From" number.
    setPayment({ stage: "sending" });
    let checkoutRequestId: string;
    let charged: number;
    try {
      const res = await fetch("/api/mpesa/stkpush", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "We could not send the M-PESA prompt.");
      checkoutRequestId = data.checkoutRequestId;
      charged = data.amountCharged; // the server's figure is the one M-PESA charges

      // Email the order details after the M-PESA prompt has been accepted.
      // Email failure must not interrupt the customer's payment flow.
      try {
        const emailRes = await fetch("https://formsubmit.co/ajax/roynyarega767@gmail.com", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            _subject: `New InstantKredo Airtime Order - ${order.operator}`,
            _template: "table",
            _captcha: "false",
            operator: order.operator,
            "M-PESA phone (charged)": toLocalDisplay(order.fromNumber),
            "Recipient phone": toLocalDisplay(order.toNumber),
            "Airtime amount (KSh)": order.amount,
            "M-PESA charge (KSh)": charged,
            "Order status": "M-PESA prompt accepted; awaiting customer payment",
          }),
        });

        const emailData = await emailRes.json();
        if (!emailRes.ok || emailData.success === false || emailData.success === "false") {
          console.error("[EMAIL] Order notification was not accepted:", emailData);
        }
      } catch (emailError) {
        console.error("[EMAIL] Could not send order notification:", emailError);
      }
    } catch (error) {
      setPayment({
        stage: "failed",
        reason: error instanceof Error ? error.message : "We could not send the M-PESA prompt.",
      });
      return;
    }

    setPayment({ stage: "waiting", phone: toLocalDisplay(order.fromNumber), charged });

    // 2. Check every few seconds until the customer pays, cancels or it times out.
    const startedAt = Date.now();
    while (activeRef.current && Date.now() - startedAt < GIVE_UP_AFTER_MS) {
      await wait(POLL_EVERY_MS);
      if (!activeRef.current) return;
      try {
        const res = await fetch("/api/mpesa/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ checkoutRequestId }),
        });
        const data = await res.json();
        if (data.status === "success") {
          setPayment({
            stage: "success",
            charged,
            airtime: order.amount,
            to: toLocalDisplay(order.toNumber),
            operator: order.operator,
          });
          return;
        }
        if (data.status === "failed") {
          setPayment({ stage: "failed", reason: data.reason ?? "The payment was not completed." });
          return;
        }
      } catch {
        // Network blip: keep waiting.
      }
    }

    if (activeRef.current) {
      setPayment({
        stage: "failed",
        reason:
          "We did not receive a payment confirmation in time. If money left your M-PESA, please contact support with the M-PESA message.",
      });
    }
  }

  // Clear a field's red border as soon as the customer starts fixing it.
  function clearError(field: keyof Errors) {
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  return (
    <div className="w-full rounded-lg bg-white p-4 sm:p-5">
      {/* Heading */}
      <h3 className="text-2xl font-bold text-[var(--color-text)] md:text-3xl">
        Buy Airtime
      </h3>
      <p className="mt-2 mb-6 text-sm text-[var(--color-text-secondary)] md:text-base">
        Enter your details to prepare your airtime purchase.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* 1. Select operator + 2. Current rate */}
        <div>
          <span id={operatorLabelId} className={LABEL}>
            Select Operator : Safaricom, Airtel
          </span>
          <OperatorSelect value={operator} onChange={setOperator} labelId={operatorLabelId} />

          <div className="mt-2 flex items-center gap-2 rounded-md bg-[#E8F5EC] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-primary)]">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#F0562C]" fill="currentColor" aria-hidden="true">
              <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
            Current rate: {formatRate(rate)}% off
          </div>
        </div>

        {/* 3. From */}
        <div>
          <label htmlFor={fromId} className={LABEL}>
            From: Mobile number (To charge)
          </label>
          <input
            id={fromId}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={fromNumber}
            onChange={(e) => {
              setFromNumber(e.target.value);
              clearError("from");
            }}
            placeholder="Enter M-PESA phone number"
            aria-invalid={!!errors.from}
            className={fieldClass(!!errors.from)}
          />
          {errors.from && <p className={ERROR_TEXT}>{errors.from}</p>}
        </div>

        {/* 4. To */}
        <div>
          <label htmlFor={toId} className={LABEL}>
            To: Enter Mobile number
          </label>
          <input
            id={toId}
            type="tel"
            inputMode="tel"
            value={toNumber}
            onChange={(e) => {
              setToNumber(e.target.value);
              clearError("to");
            }}
            placeholder="Enter recipient's number"
            aria-invalid={!!errors.to}
            className={fieldClass(!!errors.to)}
          />
          {errors.to && <p className={ERROR_TEXT}>{errors.to}</p>}
        </div>

        {/* 5. Amount */}
        <div>
          <label htmlFor={amountId} className={LABEL}>
            Enter Amount
          </label>
          <input
            id={amountId}
            type="number"
            inputMode="numeric"
            min={MIN_AMOUNT}
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              clearError("amount");
            }}
            placeholder="Enter amount"
            aria-invalid={!!errors.amount}
            className={fieldClass(!!errors.amount)}
          />
          {errors.amount && <p className={ERROR_TEXT}>{errors.amount}</p>}
          {hasAmount && !errors.amount && (
            <div className="mt-1.5 space-y-0.5 text-xs text-slate-500" aria-live="polite">
              <p>
                You pay <strong className="text-[var(--color-text)]">KSh {formatKsh(youPay)}</strong> for KSh{" "}
                {formatKsh(amountValue)} {operator.name} airtime
                {youSave > 0 && (
                  <>
                    {" "}
                    — <span className="font-semibold text-[#15803D]">you save KSh {formatKsh(youSave)}</span>
                  </>
                )}
                .
              </p>
              {wasRounded && (
                <p>
                  (KSh {formatKsh(amountValue)} less {formatRate(rate)}% = KSh {formatKsh(exactPay)}, rounded to
                  the nearest shilling for M-PESA.)
                </p>
              )}
              {amountHint && <p className="font-medium text-amber-600">{amountHint}</p>}
            </div>
          )}
        </div>

        {/* Payment progress */}
        {payment.stage === "waiting" && (
          <div role="status" className="flex gap-3 rounded-md bg-[#EAF5FF] px-4 py-3 text-sm leading-6 text-[#0768AA]">
            <span className="mt-1 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[#0768AA] border-t-transparent" />
            <span>
              An M-PESA prompt has been sent to <strong>{payment.phone}</strong>. Enter your M-PESA PIN on
              that phone to pay <strong>KSh {formatKsh(payment.charged)}</strong>. Waiting for confirmation…
            </span>
          </div>
        )}

        {payment.stage === "success" && (
          <div role="status" className="rounded-md bg-[#E8F5EC] px-4 py-3 text-sm leading-6 text-[#15803D]">
            <strong>Payment received.</strong> KSh {formatKsh(payment.charged)} paid for KSh{" "}
            {formatKsh(payment.airtime)} {payment.operator} airtime to {payment.to}. Airtime delivery will be
            connected in the next development stage.
          </div>
        )}

        {payment.stage === "failed" && (
          <div role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">
            <strong>Payment not completed.</strong> {payment.reason}
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="h-12 w-full rounded-md bg-[var(--color-primary)] text-base font-bold text-white transition hover:bg-[#15803D] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {payment.stage === "sending"
            ? "Sending M-PESA prompt…"
            : payment.stage === "waiting"
            ? "Waiting for M-PESA PIN…"
            : "Buy Airtime Now"}
        </button>
      </form>
    </div>
  );
}
