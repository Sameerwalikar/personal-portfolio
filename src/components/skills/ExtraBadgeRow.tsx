"use client";

import Image from "next/image";

interface ExtraBadge {
  src: string;
  name: string;
  category: string;
}

const EXTRA_BADGES: ExtraBadge[] = [
  { src: "/images/badges/coding/problem-solving.svg", name: "Problem Solving", category: "HackerRank" },
  { src: "/images/badges/coding/python.svg", name: "Python Gold", category: "HackerRank" },
  { src: "/images/badges/github/pull-shark.png", name: "Pull Shark", category: "GitHub" },
  { src: "/images/badges/github/yolo.png", name: "YOLO", category: "GitHub" },
  { src: "/images/badges/coding/100-days.png", name: "100 Days", category: "LeetCode" },
  { src: "/images/badges/cisco/cisco.png", name: "Cisco Certified", category: "Network" },
  { src: "/images/badges/github/quickdraw.png", name: "Quickdraw", category: "GitHub" },
];

export function ExtraBadgeRow() {
  return (
    <div className="mb-12 flex flex-col items-center justify-center sm:mb-14">
      <p
        className="mb-4 -rotate-1 text-[17px] text-[#2C2A27] sm:text-[19px]"
        style={{ fontFamily: "var(--font-crayon), ui-sans-serif, sans-serif" }}
      >
        Little things I&apos;ve earned.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3.5 sm:gap-5">
        {EXTRA_BADGES.map((badge, idx) => (
          <div
            key={badge.name}
            className="group relative flex flex-col items-center"
          >
            <div
              className={`relative flex h-14 w-14 items-center justify-center rounded-xl border border-[#DDDCD5] bg-[#FBF9F5] p-2.5 shadow-[0_2px_8px_rgba(23,20,18,0.06)] transition-[transform,border-color,box-shadow] duration-200 ease-out group-hover:-translate-y-1.5 group-hover:border-[#189660]/50 group-hover:shadow-[0_6px_16px_rgba(23,20,18,0.1)] motion-reduce:transition-none motion-reduce:transform-none sm:h-16 sm:w-16 ${
                idx % 2 === 0 ? "group-hover:rotate-3" : "group-hover:-rotate-3"
              }`}
            >
              <div className="relative h-full w-full">
                <Image
                  src={badge.src}
                  alt={badge.name}
                  fill
                  sizes="64px"
                  className="object-contain"
                />
              </div>
            </div>

            {/* Clean Tooltip */}
            <div
              role="tooltip"
              className="pointer-events-none absolute -bottom-8 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-md border border-[#DDDCD5] bg-[#FBF9F5] px-2.5 py-0.5 text-[11px] font-medium text-[#171412] opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 motion-reduce:transition-none"
            >
              {badge.name}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
