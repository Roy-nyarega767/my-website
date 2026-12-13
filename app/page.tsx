"use client";

import { useState } from "react";
import AirtimeForm from "./components/AirtimeForm";
import WhyChooseUs from "./components/WhyChooseUs";
import ContactSupport from "./components/ContactSupport";

export default function Home() {
  // These variables store what the customer enters.
  const [network, setNetwork] = useState("Safaricom");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("100");
  const [message, setMessage] = useState("");

  // This function runs when the customer submits the form.
  function handlePurchase(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage(
      `Your ${network} airtime request for KSh ${amount} is ready. M-PESA payment will be connected in the next development stage.`
    );
  }

  return (
    
      <main className="min-h-screen bg-[#F0FDF4] text-slate-900">

    

      {/* Navigation bar */}
      <nav className="flex items-center justify-between bg-white px-6 py-5 shadow-sm md:px-16">
        <h1 className="text-2xl font-extrabold text-[var(--color-primary)]">
          InstantKredo
        </h1>

        <div className="hidden gap-8 text-sm font-medium md:flex">
          <a href="#home" className="hover:text-[var(--color-primary)]">Home</a>
          <a href="#services" className="hover:text-[var(--color-primary)]">Services</a>
          <a href="#why-us" className="hover:text-[var(--color-primary)]">Why Us</a>
          <a href="#contact" className="hover:text-[var(--color-primary)]">Contact</a>
        </div>
                <a href="#get-started" className="rounded-lg bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#15803D]">
          Get Started
        </a>
      </nav>

      {/* Main homepage section */}
      <section
        id="home"
        className="grid gap-12 px-6 py-20 md:grid-cols-2 md:px-16 md:py-28"
      >
        <div className="flex flex-col justify-center">
          <span className="mb-5 w-fit rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-[var(--color-primary)]">
            Your trusted airtime platform
          </span>

          <h2 className="text-4xl font-extrabold leading-tight md:text-6xl">
            Stay connected.
            <span className="block text-[var(--color-primary)]">
              Spend smarter.
            </span>
          </h2>

          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
            Buy airtime conveniently with InstantKredo.
            Choose your preferred network, enter your phone
            number and get ready to pay through M-PESA.
          </p>

          <div className="mt-8 grid max-w-lg grid-cols-2 gap-4">
            <span className="flex h-20 items-center justify-center overflow-hidden rounded-lg bg-white p-3 shadow-sm">
              <img src="/logos/safaricom.png" alt="Safaricom" className="h-full w-full object-contain" />
            </span>
            <span className="flex h-20 items-center justify-center overflow-hidden rounded-lg bg-white p-3 shadow-sm">
              <img src="/logos/airtel.png" alt="Airtel" className="h-full w-full object-contain" />
            </span>
          </div>
        </div>

                {/* Hero image */}
        <div className="flex items-center justify-center p-6">
          <img
            src="/images/hero.png"
            alt="Customer buying airtime with InstantKredo"
            className="w-full max-w-lg rounded-2xl object-cover shadow-[0_30px_60px_rgba(0,0,0,0.35),0_10px_20px_rgba(0,0,0,0.25)]"
          />
        </div>
      </section>
            {/* Get Started section */}
      <section id="get-started" className="scroll-mt-6 px-6 pb-20 md:px-16">
        <div className="grid gap-10 rounded-2xl bg-white p-8 shadow-xl md:grid-cols-2 md:p-12">
          <div className="flex flex-col justify-start md:pt-6">
            <span className="mb-5 w-fit rounded-full bg-[#F0FDF4] px-4 py-2 text-sm font-semibold text-[var(--color-primary)]">
              Get started in 3 easy steps
            </span>

            <h2 className="text-3xl font-extrabold leading-tight md:text-5xl">
              Top up in seconds.
              <span className="block text-[var(--color-primary)]">
                Pay with M-PESA.
              </span>
            </h2>

            <p className="mt-5 text-lg leading-8 text-[var(--color-text-secondary)]">
              All you need is your phone number and M-PESA.
            </p>
          </div>

                              <div id="get-started-form" className="scroll-mt-6">
            <AirtimeForm />
          </div>
        </div>
      </section>

      {/* Services section */}
      <section id="services" className="bg-white px-6 py-20 md:px-16">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold">
            Our Services
          </h2>

          <p className="mt-3 text-slate-600">
            Convenient airtime purchasing across your favourite networks.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
          {[
            ["Safaricom", "Purchase Safaricom airtime easily."],
            ["Airtel", "Recharge your Airtel number conveniently."],
          ].map(([name, description]) => (
            <div
  key={name}
  className={`rounded-xl border p-8 text-center ${
    name === "Safaricom"
      ? "border-[var(--color-safaricom)] bg-[#F0FDF4]"
      : name === "Airtel"
      ? "border-[#F2000A] bg-[#FFF1F2]"
      : "border-[#0088E5] bg-[#EFF6FF]"
  }`}
>
  <h3
    className={`text-xl font-bold ${
      name === "Safaricom"
        ? "text-[var(--color-safaricom)]"
        : name === "Airtel"
        ? "text-[var(--color-airtel)]"
        : "text-[var(--color-telkom)]"
    }`}
  >
    {name}
  </h3>

              <p className="mt-3 text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Why choose InstantKredo section */}
      <WhyChooseUs />

      {/* Contact section */}
      <ContactSupport />

      {/* Footer */}
      <footer
        className="bg-slate-950 px-6 py-10 text-center text-white"
      >
        <h2 className="text-2xl font-extrabold">InstantKredo</h2>

        <p className="mt-3 text-sm text-slate-400">
          Fast. Simple. Reliable.
        </p>
        <p className="mt-6 text-xs text-slate-500">
  © 2026 InstantKredo. All rights reserved.
</p>


      </footer>

    </main>
  );
}