"use client";

import * as React from "react";

interface ScrapbookDoodlesProps {
  open: boolean;
}

/**
 * Curated, handcrafted SVG doodles arranged asymmetrically around the closed
 * memory folder. Fades out smoothly when the folder opens so photographs and
 * captions remain completely unobstructed.
 */
export function ScrapbookDoodles({ open }: ScrapbookDoodlesProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-[2] overflow-hidden transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
        open ? "scale-[0.98] opacity-0" : "scale-100 opacity-100"
      }`}
    >
      {/* Upper-Left: Hand-drawn paper airplane + curved dashed flight trail */}
      <div
        className="absolute left-[3%] top-[5%] sm:left-[6%] sm:top-[7%] lg:left-[10%] lg:top-[8%]"
      >
        <svg
          width="118"
          height="78"
          viewBox="0 0 118 78"
          fill="none"
          className="h-auto w-[84px] sm:w-[104px] lg:w-[118px]"
        >
          {/* Dashed flight trail */}
          <path
            d="M6 68 C 22 66, 30 46, 46 48 C 56 49, 60 36, 70 30"
            stroke="#59635B"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeDasharray="4 4.5"
            opacity="0.7"
          />
          {/* Paper airplane */}
          <path
            d="M72 28 L110 11 L92 43 L83 33 Z"
            fill="#E1F3E9"
            stroke="#2C2A27"
            strokeWidth="1.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M72 28 L110 11 L82 33"
            fill="none"
            stroke="#189660"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M83 33 L85 45 L91 37"
            fill="#D9C5A9"
            stroke="#2C2A27"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Middle-Left: Cute imperfect trophy + tiny stars + "little wins" */}
      <div
        className="hidden md:flex flex-col items-center absolute left-[3%] top-[41%] lg:left-[10%] lg:top-[39%]"
      >
        <svg
          width="74"
          height="74"
          viewBox="0 0 74 74"
          fill="none"
          className="h-auto w-[62px] lg:w-[74px]"
        >
          {/* Tiny butter-yellow stars */}
          <path
            d="M14 18 L16 23 L21 23 L17 26 L18.5 31 L14 28 L9.5 31 L11 26 L7 23 L12 23 Z"
            fill="#E9C46A"
            stroke="#2C2A27"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M58 14 L59.5 18 L63.5 18 L60.5 20.5 L61.5 24 L58 22 L54.5 24 L55.5 20.5 L52.5 18 L56.5 18 Z"
            fill="#E9C46A"
            stroke="#2C2A27"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Trophy cup */}
          <path
            d="M25 22 H49 C49 35 45 43 37 45 C29 43 25 35 25 22 Z"
            fill="#E9C46A"
            stroke="#2C2A27"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Left & right handles */}
          <path
            d="M25 25 C17 25 17 35 26 36"
            stroke="#2C2A27"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M49 25 C57 25 57 35 48 36"
            stroke="#2C2A27"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Stem & base */}
          <path
            d="M37 45 V54 M29 54 H45 L47 59 H27 Z"
            fill="#D9C5A9"
            stroke="#2C2A27"
            strokeWidth="1.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* Small green accent heart on cup */}
          <path
            d="M37 35 C35 33 33 31 34.5 29.5 C35.5 28.5 37 29.5 37 30.5 C37 29.5 38.5 28.5 39.5 29.5 C41 31 39 33 37 35 Z"
            fill="#189660"
          />
        </svg>
        <span
          className="mt-1 -rotate-3 text-[15px] text-[#2C2A27]"
          style={{ fontFamily: "var(--font-crayon), ui-sans-serif, sans-serif" }}
        >
          little wins
        </span>
      </div>

      {/* Lower-Left: Small smiling star character with tiny arms and legs */}
      <div
        className="hidden md:block absolute left-[6%] bottom-[12%] lg:left-[13%] lg:bottom-[13%]"
      >
        <svg
          width="66"
          height="66"
          viewBox="0 0 66 66"
          fill="none"
          className="h-auto w-[56px] lg:w-[66px]"
        >
          {/* Tiny arms & legs */}
          <path
            d="M16 34 C11 33 9 29 11 27"
            stroke="#2C2A27"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M50 34 C55 33 57 29 55 27"
            stroke="#2C2A27"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M27 50 L25 58 M39 50 L41 58"
            stroke="#2C2A27"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          {/* Rounded friendly star body */}
          <path
            d="M33 10 L38.5 23 L52 24.5 L42 33.5 L44.5 47.5 L33 41 L21.5 47.5 L24 33.5 L14 24.5 L27.5 23 Z"
            fill="#E9C46A"
            stroke="#2C2A27"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Eyes & smile */}
          <circle cx="29" cy="29.5" r="1.4" fill="#2C2A27" />
          <circle cx="37" cy="29.5" r="1.4" fill="#2C2A27" />
          <path
            d="M30 33.5 Q33 36.5 36 33.5"
            stroke="#2C2A27"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Upper-Right: Small planet with orbit ring */}
      <div
        className="hidden md:block absolute right-[5%] top-[8%] lg:right-[11%] lg:top-[9%]"
      >
        <svg
          width="88"
          height="68"
          viewBox="0 0 88 68"
          fill="none"
          className="h-auto w-[72px] lg:w-[88px]"
        >
          {/* Planet body */}
          <circle
            cx="44"
            cy="34"
            r="16"
            fill="#E1F3E9"
            stroke="#2C2A27"
            strokeWidth="1.8"
          />
          {/* Orbit ring */}
          <ellipse
            cx="44"
            cy="34"
            rx="30"
            ry="9"
            transform="rotate(-18 44 34)"
            stroke="#189660"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Middle-Right: Curved hand-drawn arrow pointing to folder + "good memories inside!" */}
      <div
        className="absolute right-[3%] top-[18%] sm:right-[5%] sm:top-[38%] lg:right-[8%] lg:top-[38%]"
      >
        <div className="flex flex-col items-end sm:items-start">
          <span
            className="rotate-2 text-[14px] sm:text-[16px] leading-tight text-[#2C2A27]"
            style={{ fontFamily: "var(--font-crayon), ui-sans-serif, sans-serif" }}
          >
            good memories inside!
          </span>
          <svg
            width="92"
            height="46"
            viewBox="0 0 92 46"
            fill="none"
            className="mt-1 h-auto w-[68px] sm:w-[86px]"
          >
            <path
              d="M84 8 C 60 8, 36 14, 14 32"
              stroke="#189660"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M23 34 L12 34 L15 23"
              stroke="#189660"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Lower-Right: Hand-drawn camera with tiny heart emerging */}
      <div
        className="absolute right-[4%] bottom-[11%] sm:right-[7%] sm:bottom-[13%] lg:right-[12%] lg:bottom-[13%]"
      >
        <svg
          width="78"
          height="78"
          viewBox="0 0 78 78"
          fill="none"
          className="h-auto w-[60px] sm:w-[68px] lg:w-[76px]"
        >
          {/* Floating heart lifting on hover */}
          <path
            d="M40 22 C37 18 32 18 32 22 C32 25.5 40 30 40 30 C40 30 48 25.5 48 22 C48 18 43 18 40 22 Z"
            fill="#2BD78E"
            stroke="#2C2A27"
            strokeWidth="1.5"
            strokeLinejoin="round"
            className="transition-transform duration-300 ease-out group-hover/cam:-translate-y-1.5 motion-reduce:transition-none motion-reduce:transform-none"
          />
          {/* Camera body */}
          <path
            d="M16 37 C16 34.5 18 33 20.5 33 H28 L31 28 H47 L50 33 H57.5 C60 33 62 34.5 62 37 V58 C62 60.5 60 62 57.5 62 H20.5 C18 62 16 60.5 16 58 Z"
            fill="#FBF9F5"
            stroke="#2C2A27"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Lens */}
          <circle
            cx="39"
            cy="47.5"
            r="8.5"
            fill="#D9C5A9"
            stroke="#2C2A27"
            strokeWidth="1.7"
          />
          <circle cx="39" cy="47.5" r="4" fill="#17382B" />
          {/* Flash dot */}
          <circle cx="54" cy="39" r="2" fill="#E9C46A" />
        </svg>
      </div>

      {/* Tiny peripheral heart accent for natural notebook asymmetry */}
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        className="hidden lg:block absolute right-[21%] bottom-[19%] opacity-70"
      >
        <path
          d="M12 4 C10 2 7 2 7 5 C7 8 12 11 12 11 C12 11 17 8 17 5 C17 2 14 2 12 4 Z"
          fill="none"
          stroke="#2C2A27"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
