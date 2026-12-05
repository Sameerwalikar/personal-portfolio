"use client";

/**
 * Hand-drawn crayon doodles placed sparingly around the Skills folder deck.
 * Static, pointer-events-none, and hidden on smaller viewports where space is tight.
 */
export function SkillsDoodles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] select-none overflow-visible"
    >
      {/* Upper-left: Handwritten "go ahead, open one!" + curved arrow toward folders */}
      <div className="hidden md:flex flex-col items-start absolute left-[2%] top-0 lg:left-[4%]">
        <span
          className="-rotate-3 text-[16px] leading-tight text-[#2C2A27]"
          style={{ fontFamily: "var(--font-crayon), ui-sans-serif, sans-serif" }}
        >
          go ahead, open one!
        </span>
        <svg
          width="74"
          height="40"
          viewBox="0 0 74 40"
          fill="none"
          className="ml-8 mt-0.5 h-auto w-[64px]"
        >
          <path
            d="M6 6 C 14 22, 34 30, 62 28"
            stroke="#189660"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M54 22 L64 28 L55 34"
            stroke="#189660"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Upper-right: Tiny hand-drawn paperclip */}
      <div className="hidden md:block absolute right-[5%] top-[2%] lg:right-[8%]">
        <svg
          width="42"
          height="54"
          viewBox="0 0 42 54"
          fill="none"
          className="h-auto w-[34px] rotate-12"
        >
          <path
            d="M16 14 V38 C16 44 26 44 26 38 V12 C26 4 12 4 12 12 V40 C12 49 30 49 30 40 V16"
            stroke="#2C2A27"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Lower-left: Small pencil sketch */}
      <div className="hidden lg:block absolute left-[4%] bottom-[10%]">
        <svg
          width="66"
          height="32"
          viewBox="0 0 66 32"
          fill="none"
          className="h-auto w-[58px] -rotate-12"
        >
          {/* Pencil body */}
          <path
            d="M14 10 H48 L58 16 L48 22 H14 Z"
            fill="#E9C46A"
            stroke="#2C2A27"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {/* Eraser & ferrule */}
          <path
            d="M8 10 H14 V22 H8 C6 22 5 20.5 5 19 V13 C5 11.5 6 10 8 10 Z"
            fill="#D9C5A9"
            stroke="#2C2A27"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M14 10 V22" stroke="#2C2A27" strokeWidth="1.5" />
          {/* Tip */}
          <path d="M54 13.7 L58 16 L54 18.3 Z" fill="#2C2A27" />
          {/* Center wood grain line */}
          <path d="M18 16 H46" stroke="#2C2A27" strokeWidth="1.1" opacity="0.55" />
        </svg>
      </div>

      {/* Lower-right: Miniature smiling star */}
      <div className="hidden md:block absolute right-[4%] bottom-[8%] lg:right-[7%]">
        <svg
          width="52"
          height="52"
          viewBox="0 0 52 52"
          fill="none"
          className="h-auto w-[44px] rotate-6"
        >
          <path
            d="M26 7 L31 19 L44 20.5 L34.5 29 L37 42 L26 35.5 L15 42 L17.5 29 L8 20.5 L21 19 Z"
            fill="#E9C46A"
            stroke="#2C2A27"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="22.5" cy="24.5" r="1.3" fill="#2C2A27" />
          <circle cx="29.5" cy="24.5" r="1.3" fill="#2C2A27" />
          <path
            d="M23.5 28 Q26 30.8 28.5 28"
            stroke="#2C2A27"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
