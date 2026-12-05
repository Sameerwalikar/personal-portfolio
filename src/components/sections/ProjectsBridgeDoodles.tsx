"use client";

/**
 * Hand-drawn crayon-style developer doodles bridging Selected Projects and
 * Skills & Toolkit. Purely decorative (pointer-events-none), lightweight inline
 * SVGs with zero continuous animations or SVG filters.
 */
export function ProjectsBridgeDoodles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mx-auto mt-10 w-full max-w-[1040px] select-none overflow-hidden px-2 py-2 sm:mt-12"
    >
      {/* Handwritten note: "Always building something..." */}
      <div className="mb-4 flex justify-center sm:mb-2 sm:justify-end sm:pr-[18%]">
        <div className="inline-flex flex-col items-center -rotate-2">
          <span
            className="text-[18px] leading-tight text-[#2C2A27] sm:text-[21px]"
            style={{ fontFamily: "var(--font-crayon), ui-sans-serif, sans-serif" }}
          >
            Always building something...
          </span>
          <svg
            width="180"
            height="12"
            viewBox="0 0 180 12"
            fill="none"
            className="-mt-0.5 h-auto w-[148px] sm:w-[172px]"
          >
            <path
              d="M4 7 C 46 3, 124 9, 174 5"
              stroke="#2BD78E"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeOpacity="0.45"
            />
          </svg>
        </div>
      </div>

      {/* Asymmetric horizontal doodle arrangement */}
      <div className="relative flex flex-wrap items-center justify-between gap-6 sm:flex-nowrap sm:gap-4">
        {/* Left: Cute little laptop with handwritten code on screen */}
        <div className="relative flex items-center justify-start sm:pl-[2%]">
          <svg
            width="112"
            height="86"
            viewBox="0 0 112 86"
            fill="none"
            className="h-auto w-[92px] -rotate-2 sm:w-[108px]"
          >
            {/* Tiny hand-drawn star above laptop */}
            <path
              d="M16 14 L18 19 L23 19.5 L19 22.5 L20 27.5 L16 24.5 L12 27.5 L13 22.5 L9 19.5 L14 19 Z"
              fill="#E9C46A"
              stroke="#2C2A27"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            {/* Laptop screen lid */}
            <path
              d="M27 17 C27 14.5 29 13 31.5 13 H84.5 C87 13 89 14.5 89 17 V53 H27 Z"
              fill="#FBF9F5"
              stroke="#2C2A27"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            {/* Screen inner bezel */}
            <rect
              x="32"
              y="18"
              width="52"
              height="30"
              rx="2.5"
              fill="#E1F3E9"
              stroke="#2C2A27"
              strokeWidth="1.3"
            />
            {/* Handwritten code lines & prompt */}
            <path
              d="M37 25 L41 28 L37 31"
              stroke="#189660"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M45 28 H67"
              stroke="#2C2A27"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M38 36 H58"
              stroke="#189660"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M62 36 H76"
              stroke="#E9C46A"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M38 42 H50"
              stroke="#2C2A27"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* Laptop base */}
            <path
              d="M19 53 H97 L103 65 C103.5 66.5 102.5 68 100.5 68 H15.5 C13.5 68 12.5 66.5 13 65 Z"
              fill="#D9C5A9"
              stroke="#2C2A27"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            {/* Trackpad notch */}
            <path
              d="M49 58 H67"
              stroke="#2C2A27"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Center: Smiling bug + "not a feature!" annotation */}
        <div className="relative flex items-center gap-2 sm:translate-y-3">
          <svg
            width="70"
            height="68"
            viewBox="0 0 70 68"
            fill="none"
            className="h-auto w-[58px] sm:w-[66px]"
          >
            {/* Antennae */}
            <path
              d="M29 19 C26 12 22 11 20 13"
              stroke="#2C2A27"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <path
              d="M41 19 C44 12 48 11 50 13"
              stroke="#2C2A27"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <circle cx="19.5" cy="13.5" r="2" fill="#E9C46A" stroke="#2C2A27" strokeWidth="1.3" />
            <circle cx="50.5" cy="13.5" r="2" fill="#E9C46A" stroke="#2C2A27" strokeWidth="1.3" />
            {/* Little legs */}
            <path
              d="M21 31 L12 28 M20 39 L10 40 M22 47 L14 52"
              stroke="#2C2A27"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <path
              d="M49 31 L58 28 M50 39 L60 40 M48 47 L56 52"
              stroke="#2C2A27"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            {/* Bug body */}
            <ellipse
              cx="35"
              cy="39"
              rx="15"
              ry="17"
              fill="#E1F3E9"
              stroke="#2C2A27"
              strokeWidth="1.9"
            />
            {/* Cute spots */}
            <circle cx="28" cy="43" r="2.8" fill="#2BD78E" opacity="0.85" />
            <circle cx="42" cy="45" r="2.4" fill="#2BD78E" opacity="0.85" />
            <circle cx="35" cy="50" r="2" fill="#E9C46A" />
            {/* Head */}
            <path
              d="M23 29 C23 21 47 21 47 29"
              fill="#FBF9F5"
              stroke="#2C2A27"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Eyes & happy smile */}
            <circle cx="30" cy="27" r="1.5" fill="#2C2A27" />
            <circle cx="40" cy="27" r="1.5" fill="#2C2A27" />
            <path
              d="M31.5 31 Q35 34.5 38.5 31"
              stroke="#189660"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>

          <div className="flex flex-col items-start -rotate-3">
            <span
              className="text-[15px] leading-none text-[#2C2A27] sm:text-[17px]"
              style={{ fontFamily: "var(--font-crayon), ui-sans-serif, sans-serif" }}
            >
              not a feature!
            </span>
            <svg
              width="52"
              height="18"
              viewBox="0 0 52 18"
              fill="none"
              className="mt-0.5 h-auto w-[44px]"
            >
              <path
                d="M46 4 C32 12, 18 13, 5 10"
                stroke="#189660"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M10 6 L4 10 L9 14"
                stroke="#189660"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Right: Tiny rocket with imperfect dashed flight trail + sparkles */}
        <div className="hidden sm:flex items-center justify-end pr-[2%]">
          <svg
            width="136"
            height="78"
            viewBox="0 0 136 78"
            fill="none"
            className="h-auto w-[120px] lg:w-[136px]"
          >
            {/* Curved dashed flight trail */}
            <path
              d="M8 66 C 28 66, 38 50, 56 50 C 68 50, 74 42, 82 35"
              stroke="#59635B"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeDasharray="4 4.5"
              opacity="0.72"
            />
            {/* Tiny four-point hand-drawn sparkle */}
            <path
              d="M30 22 Q31 28 37 29 Q31 30 30 36 Q29 30 23 29 Q29 28 30 22 Z"
              fill="#E9C46A"
              stroke="#2C2A27"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            <path
              d="M122 50 Q123 54 127 55 Q123 56 122 60 Q121 56 117 55 Q121 54 122 50 Z"
              fill="#2BD78E"
              stroke="#2C2A27"
              strokeWidth="1"
              strokeLinejoin="round"
            />
            {/* Rocket group angled upward-right */}
            <g transform="translate(95 27) rotate(36)">
              {/* Exhaust flame */}
              <path
                d="M-4 14 Q0 23 4 14"
                fill="#E9C46A"
                stroke="#2C2A27"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              {/* Fins */}
              <path
                d="M-7 6 L-12 14 L-6 13 Z"
                fill="#189660"
                stroke="#2C2A27"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M7 6 L12 14 L6 13 Z"
                fill="#189660"
                stroke="#2C2A27"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              {/* Body */}
              <path
                d="M0 -18 C8 -8 8 6 6 13 H-6 C-8 6 -8 -8 0 -18 Z"
                fill="#FBF9F5"
                stroke="#2C2A27"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              {/* Nose cone */}
              <path
                d="M0 -18 C4 -12 5 -8 6 -5 H-6 C-5 -8 -4 -12 0 -18 Z"
                fill="#189660"
                stroke="#2C2A27"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              {/* Window */}
              <circle
                cx="0"
                cy="2"
                r="3.4"
                fill="#E1F3E9"
                stroke="#2C2A27"
                strokeWidth="1.4"
              />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
