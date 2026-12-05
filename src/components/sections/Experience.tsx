"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { portfolioData } from "@/data/portfolio";
import type { Step } from "@/components/sections/StepStack";

const StepStack = dynamic(() => import("@/components/sections/StepStack"), {
  ssr: false,
});

export function Experience() {
  const containerRef = useRef<HTMLElement>(null);
  const [shouldLoadDeck, setShouldLoadDeck] = useState(false);

  // Strict chronological order:
  // 01: Zidio Development (Jul 2025 – Aug 2025)
  // 02: EDC IIT Delhi (Dec 2025 – Feb 2026)
  // 03: RF Intelligence (Apr 2026 – Jun 2026)
  // 04: RivoMind (Jul 2026 – Present)
  const chronological = useMemo(
    () => [...portfolioData.experience].reverse(),
    [],
  );

  // Lazy-load the StepStack animation bundle only as the user approaches #experience
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setShouldLoadDeck(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoadDeck(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const steps: Step[] = useMemo(
    () =>
      chronological.map((item, idx) => {
        const isCurrent = item.period.includes("Present");
        const statusLabel = isCurrent
          ? "CURRENT"
          : item.type
            ? item.type.toUpperCase()
            : "COMPLETED";
        const cardNum = `${String(idx + 1).padStart(2, "0")} / ${String(chronological.length).padStart(2, "0")}`;
        const summaryText = item.summary ?? item.highlights[0] ?? "";
        const techList = item.technologies ?? [];

        return {
          label: `${item.role} at ${item.company} (${item.period}). ${summaryText}`,
          content: (
            <article
              className="group flex h-full w-full flex-col justify-between p-6 sm:p-7"
              style={{
                background: "var(--step-bg, #FFFEFA)",
                color: "var(--step-ink, #171A17)",
                border: "1px solid var(--step-track, #D2D8D0)",
                borderRadius: "var(--radius, 16px)",
              }}
            >
              {/* Top Row: Recognizable Company Logo & Employment Status */}
              <div className="flex flex-col">
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div
                    className="flex h-14 w-14 sm:h-[68px] sm:w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1"
                    style={{
                      border: "1px solid var(--step-track, #D2D8D0)",
                    }}
                  >
                    {item.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.logo}
                        alt=""
                        width={68}
                        height={68}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain"
                      />
                    ) : null}
                  </div>

                  <span
                    className="pt-1 text-[11.5px] sm:text-[12px] font-semibold uppercase tracking-[0.14em]"
                    style={{
                      color: isCurrent
                        ? "var(--step-accent, #157A4F)"
                        : "var(--step-mute, #59635B)",
                    }}
                  >
                    {isCurrent && (
                      <span
                        className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle"
                        style={{ background: "var(--step-accent, #2BD78E)" }}
                        aria-hidden
                      />
                    )}
                    {statusLabel}
                  </span>
                </div>

                {/* Company Name */}
                <p
                  className="text-[13px] sm:text-[14px] font-bold uppercase tracking-[0.08em]"
                  style={{ color: "var(--step-accent, #157A4F)" }}
                >
                  {item.company}
                </p>

                {/* Role Title */}
                <h3
                  className="mt-1.5 text-[21px] sm:text-[25px] font-bold leading-[1.18] transition-colors duration-[275ms] ease-out text-[color:var(--step-ink,#171A17)] group-hover:text-[color:var(--step-accent,#157A4F)]"
                >
                  {item.role}
                </h3>

                {/* Duration & Location */}
                <p
                  className="mt-2 text-[13px] sm:text-[13.5px] font-medium"
                  style={{ color: "var(--step-mute, #59635B)" }}
                >
                  {item.period}
                  {item.location ? ` · ${item.location}` : ""}
                </p>

                {/* Description */}
                <p
                  className="mt-4 text-[14px] sm:text-[15.5px] leading-[1.55]"
                  style={{ color: "var(--step-mute, #414A43)" }}
                >
                  {summaryText}
                </p>
              </div>

              {/* Footer: Technologies & Card Counter */}
              <div
                className="mt-5 flex items-end justify-between gap-3 pt-4"
                style={{
                  borderTop: "1px solid var(--step-track, #D2D8D0)",
                }}
              >
                <div className="flex flex-wrap gap-1.5">
                  {techList.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md px-2.5 py-1 text-[11px] sm:text-[12px] font-medium"
                      style={{
                        border: "1px solid var(--step-track, #D2D8D0)",
                        color: "var(--step-ink, #171A17)",
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <span
                  className="shrink-0 font-mono text-[12px] font-semibold tracking-wider tabular-nums"
                  style={{ color: "var(--step-mute, #59635B)" }}
                >
                  {cardNum}
                </span>
              </div>
            </article>
          ),
        };
      }),
    [chronological],
  );

  return (
    <section
      ref={containerRef}
      id="experience"
      className="border-y border-border bg-background"
      aria-labelledby="experience-heading"
    >
      <h2 id="experience-heading" className="sr-only">
        Experience
      </h2>

      {/* Full semantic experience list for screen readers and SEO */}
      <ol className="sr-only">
        {chronological.map((item) => (
          <li key={item.id}>
            <h3>
              {item.role} — {item.company}
            </h3>
            <p>
              {item.period}
              {item.location ? ` (${item.location})` : ""}
            </p>
            <ul>
              {item.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      {shouldLoadDeck ? (
        <StepStack
          steps={steps}
          marquee="EXPERIENCE"
          length={4.0}
          aspect={1.04}
          radius={16}
          tint="#2BD78E"
          tintInk="#17382B"
          curl={92}
          bounce={0.32}
          marqueeClassName="font-black uppercase tracking-[-0.03em] text-[clamp(80px,15vw,210px)] leading-none text-[color-mix(in_srgb,#189660_40%,#F4F2ED)]"
          className="w-full"
        />
      ) : (
        <div style={{ height: "calc(4.0 * 100svh)" }} aria-hidden="true" />
      )}
    </section>
  );
}
