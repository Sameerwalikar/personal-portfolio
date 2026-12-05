"use client";

import { useCallback } from "react";
import { PaperPlane, type PaperPlaneData } from "@/components/ui/paper-plane";
import { portfolioData } from "@/data/portfolio";

function buildMailtoHref(recipient: string, data: PaperPlaneData): string {
  const senderName = data.name.trim() || "Visitor";
  const subject = `New message from portfolio — ${senderName}`;
  const body = [
    "Hi Sameer,",
    "",
    data.message.trim(),
    "",
    "Best regards,",
    senderName,
    "",
    `Contact email: ${data.email.trim()}`,
  ].join("\n");

  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function Contact() {
  const recipientEmail = portfolioData.person.email;

  const openMailtoDraft = useCallback(
    (data: PaperPlaneData) => {
      const href = buildMailtoHref(recipientEmail, data);
      const link = document.createElement("a");
      link.href = href;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();
    },
    [recipientEmail],
  );

  const copyFallback = useCallback(
    async (data: PaperPlaneData): Promise<boolean> => {
      const senderName = data.name.trim() || "Visitor";
      const text = [
        `To: ${recipientEmail}`,
        `Subject: New message from portfolio — ${senderName}`,
        "",
        "Hi Sameer,",
        "",
        data.message.trim(),
        "",
        "Best regards,",
        senderName,
        "",
        `Contact email: ${data.email.trim()}`,
      ].join("\n");

      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return false;
      }
    },
    [recipientEmail],
  );

  return (
    <section
      id="contact"
      className="scroll-mt-24 bg-background py-16 sm:py-24"
      aria-labelledby="contact-heading"
    >
      <div className="mx-auto w-full max-w-[1160px] px-5 sm:px-8">
        <h2
          id="contact-heading"
          className="mb-8 text-2xl font-medium tracking-tight text-foreground sm:mb-10 sm:text-[28px]"
        >
          Drop me a{" "}
          <span className="relative inline-block px-1.5">
            {/* Hand-drawn green crayon highlighter behind "little note" */}
            <svg
              aria-hidden="true"
              viewBox="0 0 180 44"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -inset-x-1.5 bottom-[2%] -z-0 h-[76%] w-[calc(100%+12px)] overflow-visible"
            >
              <path
                d="M4 26 C 32 21, 74 25, 114 22 C 142 20, 162 22, 176 20"
                fill="none"
                stroke="#2BD78E"
                strokeOpacity="0.34"
                strokeWidth="22"
                strokeLinecap="round"
              />
              <path
                d="M8 29 C 40 25, 84 29, 126 25 C 150 23, 166 26, 173 24"
                fill="none"
                stroke="#2BD78E"
                strokeOpacity="0.22"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray="16 2 8 1.5"
              />
            </svg>
            <span className="relative z-10 text-foreground">little note</span>
          </span>
          .
        </h2>

        <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
          {/* Left side: Interactive PaperPlane letter */}
          <div className="w-full max-w-[430px] lg:w-[430px] lg:shrink-0">
            <PaperPlane
              to="Sameer"
              alignLeft
              accent="#189660"
              watermark={false}
              onSubmit={openMailtoDraft}
              onReopenEmail={openMailtoDraft}
              onCopyFallback={copyFallback}
            />
          </div>

          {/* Right side: Open flight space with minimal hand-drawn accents */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative hidden min-h-[380px] flex-1 select-none items-center justify-center lg:flex"
          >
            {/* Subtle hand-drawn cloud in upper-right flight path */}
            <svg
              width="124"
              height="68"
              viewBox="0 0 124 68"
              fill="none"
              className="absolute right-[10%] top-[10%] h-auto w-[112px] opacity-85"
            >
              <path
                d="M28 50 H96 C106 50 113 43 113 34 C113 26 107 20 99 19 C96 10 87 5 77 5 C68 5 60 10 56 17 C53 15 49 14 44 14 C34 14 26 22 26 32 C18 33 12 39 12 45 C12 48 16 50 28 50 Z"
                fill="#FBF9F5"
                stroke="#2C2A27"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </svg>

            {/* Handwritten annotation + tiny curved hand-drawn arrow */}
            <div className="flex flex-col items-start translate-y-6 -translate-x-4">
              <span
                className="-rotate-2 text-[22px] leading-snug text-[#2C2A27]"
                style={{ fontFamily: "var(--font-crayon), ui-sans-serif, sans-serif" }}
              >
                Good things start with a hello.
              </span>
              <svg
                width="96"
                height="42"
                viewBox="0 0 96 42"
                fill="none"
                className="mt-1.5 ml-2 h-auto w-[84px]"
              >
                <path
                  d="M86 8 C 60 10, 34 16, 12 30"
                  stroke="#189660"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
                <path
                  d="M21 32 L10 31 L14 21"
                  stroke="#189660"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
