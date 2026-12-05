"use client";

/**
 * Handcrafted stationery doodles arranged asymmetrically around the ReceiptPrinter
 * to create a warm, personal creative desk composition.
 * Lightweight inline SVGs with subtle CSS hover micro-interactions and zero continuous loops.
 */
export function ReceiptDoodles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] select-none overflow-hidden"
    >
      {/* ── LEFT SIDE ── */}

      {/* Left-Upper: Cute hand-drawn coffee cup with smiling face and subtle static steam */}
      <div className="hidden md:block lg:pointer-events-auto absolute left-[2%] top-[10%] lg:left-[6%] lg:top-[11%] transition-transform duration-300 ease-out hover:-rotate-6 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:transform-none">
        <svg
          width="116"
          height="112"
          viewBox="0 0 116 112"
          fill="none"
          className="h-auto w-[88px] lg:w-[112px]"
        >
          {/* Subtle static steam curls */}
          <path
            d="M40 28 C37 20, 44 15, 41 8"
            stroke="#59635B"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M55 25 C52 17, 59 12, 56 5"
            stroke="#189660"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.75"
          />
          <path
            d="M70 28 C67 21, 73 16, 70 10"
            stroke="#59635B"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.65"
          />
          {/* Saucer */}
          <ellipse
            cx="54"
            cy="93"
            rx="38"
            ry="7"
            fill="#E1F3E9"
            stroke="#2C2A27"
            strokeWidth="2"
          />
          {/* Cup handle */}
          <path
            d="M82 47 C96 47, 98 70, 81 71"
            stroke="#2C2A27"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Cup body */}
          <path
            d="M26 39 H82 C82 70, 74 87, 54 87 C34 87, 26 70, 26 39 Z"
            fill="#FBF9F5"
            stroke="#2C2A27"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Coffee rim */}
          <ellipse
            cx="54"
            cy="39"
            rx="28"
            ry="5"
            fill="#D9C5A9"
            stroke="#2C2A27"
            strokeWidth="1.8"
          />
          {/* Smiling face */}
          <circle cx="44" cy="59" r="1.9" fill="#2C2A27" />
          <circle cx="64" cy="59" r="1.9" fill="#2C2A27" />
          <path
            d="M47 65.5 Q54 71 61 65.5"
            stroke="#189660"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Rosy butter-yellow cheeks */}
          <circle cx="38" cy="64" r="3" fill="#E9C46A" opacity="0.6" />
          <circle cx="70" cy="64" r="3" fill="#E9C46A" opacity="0.6" />
        </svg>
      </div>

      {/* Left-Middle/Lower: Slightly tilted sticky note ("Thanks for stopping by!") + curved arrow toward PRINT */}
      <div className="hidden md:flex lg:pointer-events-auto flex-col items-start absolute left-[2%] bottom-[16%] lg:left-[5%] lg:bottom-[15%] group">
        <div className="relative -rotate-3 rounded-[4px] border border-[#2C2A27]/75 bg-[#F7E7A9] px-4 py-3 shadow-[2px_4px_10px_rgba(23,20,18,0.1)] transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:rotate-1 motion-reduce:transition-none motion-reduce:transform-none">
          {/* Little masking tape strip at top */}
          <span
            aria-hidden="true"
            className="absolute -top-2.5 left-1/2 h-4 w-10 -translate-x-1/2 rotate-2 border border-[#2C2A27]/35 bg-[#FBF9F5]/85"
          />
          <span
            className="block max-w-[138px] text-[18px] leading-[1.2] text-[#2C2A27]"
            style={{ fontFamily: "var(--font-crayon), ui-sans-serif, sans-serif" }}
          >
            Thanks for stopping by!
          </span>
        </div>

        {/* Curved imperfect arrow pointing toward PRINT button */}
        <svg
          width="118"
          height="46"
          viewBox="0 0 118 46"
          fill="none"
          className="ml-12 mt-1.5 h-auto w-[96px] lg:w-[114px] transition-transform duration-300 ease-out group-hover:translate-x-1.5 motion-reduce:transition-none motion-reduce:transform-none"
        >
          <path
            d="M6 10 C 36 28, 74 30, 108 18"
            stroke="#189660"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M97 13 L110 17.5 L101 27"
            stroke="#189660"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Left-Accent: Small hand-drawn star */}
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        className="hidden sm:block absolute left-[16%] top-[44%] lg:left-[21%] lg:top-[42%] opacity-90"
      >
        <path
          d="M18 4 L21.5 12.8 L31 13.8 L24 20 L26 29.5 L18 24.5 L10 29.5 L12 20 L5 13.8 L14.5 12.8 Z"
          fill="#E9C46A"
          stroke="#2C2A27"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>

      {/* ── RIGHT SIDE ── */}

      {/* Right-Upper: Hand-drawn pencil with looping crayon trail */}
      <div className="hidden md:block lg:pointer-events-auto absolute right-[3%] top-[9%] lg:right-[7%] lg:top-[10%] transition-transform duration-300 ease-out hover:rotate-6 motion-reduce:transition-none motion-reduce:transform-none">
        <svg
          width="138"
          height="92"
          viewBox="0 0 138 92"
          fill="none"
          className="h-auto w-[108px] lg:w-[132px]"
        >
          {/* Looping green crayon trail */}
          <path
            d="M14 68 C 28 76, 48 64, 42 52 C 37 42, 24 48, 28 58 C 33 68, 58 66, 76 50"
            stroke="#2BD78E"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeOpacity="0.55"
          />
          <path
            d="M14 68 C 28 76, 48 64, 42 52 C 37 42, 24 48, 28 58 C 33 68, 58 66, 76 50"
            stroke="#189660"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeDasharray="6 4"
          />
          {/* Pencil angled toward trail */}
          <g transform="translate(94 34) rotate(-36)">
            <path
              d="M-22 -7 H18 L29 0 L18 7 H-22 Z"
              fill="#E9C46A"
              stroke="#2C2A27"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M-30 -7 H-22 V7 H-30 C-33 7 -34 5.2 -34 3.5 V-3.5 C-34 -5.2 -33 -7 -30 -7 Z"
              fill="#D9C5A9"
              stroke="#2C2A27"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path d="M-22 -7 V7" stroke="#2C2A27" strokeWidth="1.6" />
            <path d="M23.5 -3.4 L29 0 L23.5 3.4 Z" fill="#2C2A27" />
            <path d="M-16 0 H14" stroke="#2C2A27" strokeWidth="1.1" opacity="0.45" />
          </g>
        </svg>
      </div>

      {/* Right-Middle: Cute receipt character with tiny arms, legs, expressive smile + "A little souvenir, just for you." */}
      <div className="hidden md:flex lg:pointer-events-auto flex-col items-center absolute right-[2%] top-[36%] lg:right-[6%] lg:top-[35%] group">
        <svg
          width="104"
          height="112"
          viewBox="0 0 104 112"
          fill="none"
          className="h-auto w-[84px] lg:w-[100px] rotate-3 transition-transform duration-300 ease-out group-hover:rotate-6 group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:transform-none"
        >
          {/* Tiny waving arms */}
          <path
            d="M27 52 C17 50, 14 43, 17 38"
            stroke="#2C2A27"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M77 52 C87 50, 90 43, 87 38"
            stroke="#2C2A27"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Tiny legs */}
          <path
            d="M42 84 L39 98 M62 84 L65 98"
            stroke="#2C2A27"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M35 98 H41 M63 98 H69"
            stroke="#2C2A27"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Zigzag receipt paper body */}
          <path
            d="M27 16 L33.5 21 L40 16 L46.5 21 L53 16 L59.5 21 L66 16 L72.5 21 L77 16 V82 L70.5 77 L64 82 L57.5 77 L51 82 L44.5 77 L38 82 L31.5 77 L27 82 Z"
            fill="#FBF9F5"
            stroke="#2C2A27"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Printed green lines */}
          <path d="M36 32 H68" stroke="#189660" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M36 40 H58" stroke="#2C2A27" strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
          {/* Expressive eyes & big happy smile */}
          <circle cx="43" cy="54" r="2" fill="#2C2A27" />
          <circle cx="61" cy="54" r="2" fill="#2C2A27" />
          <path
            d="M45 61 Q52 68 59 61"
            stroke="#189660"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
        <span
          className="mt-1 max-w-[160px] text-center -rotate-2 text-[17px] leading-tight text-[#2C2A27]"
          style={{ fontFamily: "var(--font-crayon), ui-sans-serif, sans-serif" }}
        >
          A little souvenir, just for you.
        </span>
      </div>

      {/* Right-Lower: Small sketch of an open envelope with a heart inside */}
      <div className="hidden md:block lg:pointer-events-auto absolute right-[6%] bottom-[12%] lg:right-[11%] lg:bottom-[10%] transition-transform duration-300 ease-out hover:-translate-y-1 motion-reduce:transition-none motion-reduce:transform-none">
        <svg
          width="102"
          height="92"
          viewBox="0 0 102 92"
          fill="none"
          className="h-auto w-[82px] -rotate-6 lg:w-[98px]"
        >
          {/* Open top flap */}
          <path
            d="M16 38 L51 14 L86 38"
            fill="#E1F3E9"
            stroke="#2C2A27"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Card/heart peeking out */}
          <path
            d="M27 38 V27 H75 V38"
            fill="#FBF9F5"
            stroke="#2C2A27"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M51 39 C47 34.5 41 34.5 41 39 C41 43 51 48 51 48 C51 48 61 43 61 39 C61 34.5 55 34.5 51 39 Z"
            fill="#189660"
            stroke="#2C2A27"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Envelope pocket front */}
          <rect
            x="16"
            y="38"
            width="70"
            height="42"
            rx="4"
            fill="#FBF9F5"
            stroke="#2C2A27"
            strokeWidth="1.9"
          />
          <path
            d="M16 38 L51 61 L86 38"
            stroke="#2C2A27"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Mobile compact accent: tiny smiling star above-right on narrow screens */}
      <svg
        width="34"
        height="34"
        viewBox="0 0 34 34"
        fill="none"
        className="md:hidden absolute right-[4%] top-[6%] opacity-85"
      >
        <path
          d="M17 3 L20.5 11.8 L30 12.8 L23 19 L25 28.5 L17 23.5 L9 28.5 L11 19 L4 12.8 L13.5 11.8 Z"
          fill="#E9C46A"
          stroke="#2C2A27"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
