/* ------------------------------------------------------------------ */
/* Contact / customer support card                                     */
/* Change the details here; the card updates automatically.            */
/* ------------------------------------------------------------------ */

const CONTACT = {
  phoneDisplay: "0700000000",
  phoneLink: "+254700000000", // international format for the tel: link

  whatsappDisplay: "+254 700000000",
  whatsappLink: "254700000000", // digits only, no + or spaces, for wa.me

  email: "instantkredo@gmail.com",
};

const LINK =
  "font-medium text-[#079447] underline underline-offset-2 transition hover:text-[#056C35]";

export default function ContactSupport() {
  return (
    <section id="contact" className="flex justify-center bg-white px-4 py-6 sm:py-10">
      <div className="w-full max-w-full rounded-[17px] border border-[#eeeeee] bg-white px-[25px] py-7 text-center shadow-[0_5px_18px_rgba(0,0,0,0.09)] sm:max-w-[310px]">
        {/* Phone icon */}
        <div className="mx-auto mb-4 flex h-[50px] w-[50px] items-center justify-center rounded-xl bg-[#E9F8EF] text-[#079447]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="27"
            height="27"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 3.2 2 2 0 0 1 4.11 1h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.35 1.84.58 2.8.7A2 2 0 0 1 22 16.92z" />
          </svg>
        </div>

        <h3 className="mb-[17px] text-[15px] font-bold leading-normal text-[#17202C]">
          24/7 Dedicated Customer Support
        </h3>

        <p className="mb-[7px] text-[13px] leading-[1.65] text-[#555555]">
          Day or night, our InstantKredo support team is always available to
          assist you with quick and professional solutions.
        </p>

        <div className="text-[13px] leading-[1.75] text-[#555555] [overflow-wrap:anywhere]">
          Contact us at{" "}
          <a href={`tel:${CONTACT.phoneLink}`} className={LINK}>
            {CONTACT.phoneDisplay}
          </a>{" "}
          or reach us on WhatsApp at{" "}
          <a
            href={`https://wa.me/${CONTACT.whatsappLink}`}
            target="_blank"
            rel="noopener noreferrer"
            className={LINK}
          >
            {CONTACT.whatsappDisplay}
          </a>{" "}
          or send us an email at{" "}
          <a href={`mailto:${CONTACT.email}`} className={LINK}>
            {CONTACT.email}
          </a>
        </div>
      </div>
    </section>
  );
}