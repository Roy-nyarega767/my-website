/* ------------------------------------------------------------------ */
/* "Why Choose InstantKredo?" section                                  */
/* Edit the text in FEATURES below; the layout updates automatically.  */
/* ------------------------------------------------------------------ */

type Feature = {
  title: string;
  text: string;
  icon: React.ReactNode;
};

// Simple line icons (green stroke, drawn inside a 24×24 box).
const icons = {
  value: (
    <>
      <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </>
  ),
  api: (
    <>
      <path d="M8 6 2 12l6 6" />
      <path d="m16 6 6 6-6 6" />
      <path d="m14 4-4 16" />
    </>
  ),
  fast: <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />,
  networks: (
    <>
      <path d="M2 20h.01" />
      <path d="M7 20v-4" />
      <path d="M12 20v-8" />
      <path d="M17 20V8" />
      <path d="M22 20V4" />
    </>
  ),
  pricing: (
    <>
      <path d="M4 2v20l3-2 3 2 3-2 3 2 3-2V2l-3 2-3-2-3 2-3-2-3 2z" />
      <path d="M8 8h8" />
      <path d="M8 12h8" />
      <path d="M8 16h5" />
    </>
  ),
  convenience: (
    <>
      <path d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" />
      <path d="M11 18h2" />
    </>
  ),
};

const FEATURES: Feature[] = [
  {
    title: "Great Value on Every Purchase",
    text: "Get more for your money with competitive rates and real savings on every airtime and data top-up.",
    icon: icons.value,
  },
  {
    title: "Seamless API Integration",
    text: "Plug your business into InstantKredo with an easy-to-integrate API built for fast, efficient, high-volume transactions.",
    icon: icons.api,
  },
  {
    title: "Fast and Dependable Transactions",
    text: "Top up in seconds on a platform built for speed, reliability and security, every time you buy.",
    icon: icons.fast,
  },
  {
    title: "Multiple Network Options",
    text: "Buy Safaricom and Airtel airtime and data in one place, without switching between apps.",
    icon: icons.networks,
  },
  {
    title: "Clear and Competitive Pricing",
    text: "Know exactly what you pay before you pay it. Our pricing is simple and upfront, with no surprises.",
    icon: icons.pricing,
  },
  {
    title: "Convenience at Your Fingertips",
    text: "Manage your purchases from any device on a simple, accessible platform designed around your day.",
    icon: icons.convenience,
  },
];

export default function WhyChooseUs() {
  return (
    <section id="why-us" className="w-full bg-white px-4 py-12 sm:px-5 md:py-16">
      <div className="mx-auto max-w-[1150px]">
        {/* Heading and introduction */}
        <div className="mb-9 text-center">
          <h2 className="mb-4 text-[27px] font-extrabold text-[#202020] md:text-[34px]">
            Why Choose InstantKredo?
          </h2>
          <p className="mx-auto max-w-[780px] text-sm leading-[1.8] text-[#555]">
            Buying airtime and data should be quick, affordable and stress-free.
            InstantKredo brings it all together on one simple platform, built for
            everyday customers and growing businesses alike.
          </p>
        </div>

        {/* Feature cards: 1 column on phones, 2 on tablets, 3 on desktop */}
        <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-7">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="rounded-[13px] border border-[#f2f2f2] bg-white px-5 py-7 text-center shadow-[0_3px_14px_rgba(0,0,0,0.09)] transition duration-300 hover:-translate-y-[5px] hover:shadow-[0_8px_22px_rgba(0,0,0,0.12)] sm:px-[22px] sm:py-[25px] lg:min-h-[235px]"
            >
              <div className="mx-auto mb-[17px] flex h-[52px] w-[52px] items-center justify-center rounded-xl bg-[#E9F7EE]">
                <svg
                  viewBox="0 0 24 24"
                  className="h-[25px] w-[25px]"
                  fill="none"
                  stroke="#159447"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {feature.icon}
                </svg>
              </div>

              <h3 className="mb-[13px] text-base font-bold leading-snug text-[#222]">
                {feature.title}
              </h3>

              <p className="text-sm leading-[1.65] text-[#454545]">
                {feature.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}