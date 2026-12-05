"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ReceiptDoodles } from "@/components/sections/ReceiptDoodles";

const ReceiptPrinter = dynamic(
  () => import("@/components/ui/receipt-printer").then((m) => m.ReceiptPrinter),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto w-full max-w-[440px]" style={{ minHeight: "560px" }} aria-hidden="true" />
    ),
  },
);

export function ThankYouReceipt() {
  const sectionRef = useRef<HTMLElement>(null);
  const [shouldLoadPrinter, setShouldLoadPrinter] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoadPrinter(true);
          io.disconnect();
        }
      },
      { rootMargin: "320px 0px" },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="thank-you"
      className="scroll-mt-24 bg-background py-10 sm:py-14"
      aria-labelledby="thank-you-heading"
    >
      <div className="mx-auto w-full max-w-[1160px] px-5 sm:px-8">
        <h2
          id="thank-you-heading"
          className="mb-4 text-2xl font-medium tracking-tight text-foreground sm:mb-6 sm:text-[28px]"
        >
          I have a message{" "}
          <span className="relative inline-block px-1.5">
            {/* Hand-drawn green crayon highlighter behind "for you." */}
            <svg
              aria-hidden="true"
              viewBox="0 0 150 44"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -inset-x-1.5 bottom-[2%] -z-0 h-[76%] w-[calc(100%+12px)] overflow-visible"
            >
              <path
                d="M4 26 C 30 21, 66 25, 98 22 C 122 20, 136 22, 146 20"
                fill="none"
                stroke="#2BD78E"
                strokeOpacity="0.34"
                strokeWidth="22"
                strokeLinecap="round"
              />
              <path
                d="M8 29 C 36 25, 74 29, 108 25 C 128 23, 138 26, 144 24"
                fill="none"
                stroke="#2BD78E"
                strokeOpacity="0.22"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray="16 2 8 1.5"
              />
            </svg>
            <span className="relative z-10 text-foreground">for you.</span>
          </span>
        </h2>

        {/* Accessible semantic content independent of animation */}
        <div className="sr-only">
          <p>A little souvenir — Thank you! From Sameer, with gratitude.</p>
          <p>
            Out of all the corners of the internet, you ended up in mine. Thanks for taking the time
            to explore what I build.
          </p>
          <p>Your time: Priceless. A little curiosity: Included. My gratitude: Unlimited.</p>
          <p>Keep this little moment. See you around!</p>
        </div>

        <div className="relative w-full">
          <ReceiptDoodles />
          {shouldLoadPrinter ? (
            <ReceiptPrinter />
          ) : (
            <div className="mx-auto w-full max-w-[440px]" style={{ minHeight: "560px" }} aria-hidden="true" />
          )}
        </div>
      </div>
    </section>
  );
}
