"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { portfolioData } from "@/data/portfolio";
import type { DealCard } from "@/components/sections/CardDeal";

const CardDeal = dynamic(() => import("@/components/sections/CardDeal"), {
  ssr: false,
});

export function Education() {
  const containerRef = useRef<HTMLElement>(null);
  const [shouldLoadDeal, setShouldLoadDeal] = useState(false);
  const { education } = portfolioData;

  // Lazy-load CardDeal animation bundle as the visitor approaches #education
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setShouldLoadDeal(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoadDeal(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cards: DealCard[] = useMemo(
    () =>
      education.map((item, index) => {
        const cardNum = `${String(index + 1).padStart(2, "0")} / ${String(education.length).padStart(2, "0")}`;

        return {
          label: `${item.institution} — ${item.degree} (${item.period}, ${item.location}${item.score ? `, ${item.score}` : ""})`,
          content: (
            <article
              className="group flex h-full w-full flex-col justify-between p-6 sm:p-8"
              style={{
                background: "var(--deal-bg, #FFFEFA)",
                color: "var(--deal-ink, #171A17)",
                border: "1px solid var(--deal-track, #D2D8D0)",
                borderRadius: "var(--radius, 16px)",
              }}
            >
              <div>
                {/* Top row: Prominent institution logo + Academic Score / Counter */}
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div
                    className="flex h-16 w-20 sm:h-[72px] sm:w-[92px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5"
                    style={{
                      border: "1px solid var(--deal-track, #D2D8D0)",
                    }}
                  >
                    {item.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.logo}
                        alt=""
                        width={88}
                        height={68}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain"
                      />
                    ) : null}
                  </div>

                  {item.score && (
                    <span
                      className="rounded-lg px-3 py-1.5 text-[14px] sm:text-[15px] font-bold tracking-tight"
                      style={{
                        background: "color-mix(in srgb, var(--deal-accent, #157A4F) 12%, transparent)",
                        color: "var(--deal-accent, #157A4F)",
                        border: "1px solid color-mix(in srgb, var(--deal-accent, #157A4F) 25%, transparent)",
                      }}
                    >
                      {item.score}
                    </span>
                  )}
                </div>

                {/* Institution Heading */}
                <h3
                  className="text-[24px] sm:text-[28px] font-bold leading-[1.16] tracking-tight text-[color:var(--deal-ink,#171A17)] transition-colors duration-[350ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] group-hover:text-[color:var(--deal-accent,#157A4F)]"
                >
                  {item.institution}
                </h3>

                {/* Qualification */}
                <p
                  className="mt-2.5 text-[17px] sm:text-[19px] font-semibold leading-snug"
                  style={{ color: "var(--deal-accent, #157A4F)" }}
                >
                  {item.degree}
                </p>
              </div>

              {/* Footer: Duration, Location & Card Number */}
              <div
                className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4"
                style={{
                  borderTop: "1px solid var(--deal-track, #D2D8D0)",
                }}
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] sm:text-[14px] font-medium">
                  <span style={{ color: "var(--deal-ink, #171A17)" }}>{item.period}</span>
                  <span aria-hidden style={{ color: "var(--deal-mute, #59635B)" }}>
                    ·
                  </span>
                  <span style={{ color: "var(--deal-mute, #59635B)" }}>{item.location}</span>
                </div>

                <span
                  className="shrink-0 font-mono text-[12px] font-semibold tracking-wider tabular-nums"
                  style={{ color: "var(--deal-mute, #59635B)" }}
                >
                  {cardNum}
                </span>
              </div>
            </article>
          ),
        };
      }),
    [education],
  );

  return (
    <section
      ref={containerRef}
      id="education"
      className="border-b border-border bg-background"
      aria-labelledby="education-heading"
    >
      <h2 id="education-heading" className="sr-only">
        Education
      </h2>

      {/* Full semantic education list for screen readers and SEO */}
      <ol className="sr-only">
        {education.map((item) => (
          <li key={item.id}>
            <h3>{item.institution}</h3>
            <p>{item.degree}</p>
            <p>
              {item.period} · {item.location}
              {item.score ? ` · ${item.score}` : ""}
            </p>
          </li>
        ))}
      </ol>

      {shouldLoadDeal ? (
        <CardDeal
          cards={cards}
          length={2.3}
          aspect={0.78}
          radius={16}
          tint="#2BD78E"
          tintInk="#17382B"
          curl={88}
          className="w-full"
        >
          {/* Oversized EDUCATION background typography using --p and --form for subtle scroll movement */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[22%] md:top-1/2 md:-translate-y-1/2 flex justify-center overflow-hidden select-none"
          >
            <span
              className="font-extrabold uppercase tracking-[-0.035em] text-[clamp(64px,14.5vw,210px)] leading-none text-[color-mix(in_srgb,#189660_38%,#F4F2ED)] transition-none"
              style={{
                transform:
                  "translate3d(0, calc((1 - var(--form, 0)) * 18px), 0) scale(calc(0.96 + var(--form, 0) * 0.04))",
              }}
            >
              EDUCATION
            </span>
          </div>
        </CardDeal>
      ) : (
        <div style={{ minHeight: "520px" }} aria-hidden="true" />
      )}
    </section>
  );
}
