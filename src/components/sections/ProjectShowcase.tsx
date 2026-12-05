"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { ProjectsBridgeDoodles } from "@/components/sections/ProjectsBridgeDoodles";
import type { ShowcaseProject } from "@/data/projects";

interface ProjectShowcaseProps {
  projects: ShowcaseProject[];
  heading?: string;
}

const PREVIEW_WIDTH = 496;
const PREVIEW_HEIGHT = Math.round((PREVIEW_WIDTH * 9) / 16); // 279px (16:9)
const CURSOR_OFFSET = 24;
const LERP = 0.14;

export function ProjectShowcase({
  projects,
  heading = "Selected Projects",
}: ProjectShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [prepareImages, setPrepareImages] = useState(false);
  const [mounted, setMounted] = useState(false);

  const targetPos = useRef({ x: 0, y: 0 });
  const currentPos = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const isVisibleRef = useRef(false);
  const isInViewportRef = useRef(true);

  useEffect(() => {
    setMounted(true);

    const fineMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncCapabilities = () => {
      setIsFinePointer(fineMq.matches);
      setReducedMotion(reducedMq.matches);
    };

    syncCapabilities();
    fineMq.addEventListener("change", syncCapabilities);
    reducedMq.addEventListener("change", syncCapabilities);

    return () => {
      fineMq.removeEventListener("change", syncCapabilities);
      reducedMq.removeEventListener("change", syncCapabilities);
    };
  }, []);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (previewRef.current) {
      previewRef.current.style.willChange = "auto";
    }
  }, []);

  const applyTransform = useCallback((x: number, y: number, snap = false) => {
    const el = previewRef.current;
    if (!el) return;
    // Snap to integer pixels on settle to prevent sub-pixel resampling blur on UI text
    const px = snap ? Math.round(x) : Math.round(x * 2) / 2;
    const py = snap ? Math.round(y) : Math.round(y * 2) / 2;
    el.style.transform = `translate3d(${px}px, ${py}px, 0)`;
  }, []);

  const tick = useCallback(() => {
    if (!isVisibleRef.current || !isInViewportRef.current || document.hidden) {
      stopRaf();
      return;
    }

    const tx = targetPos.current.x;
    const ty = targetPos.current.y;
    const cx = currentPos.current.x;
    const cy = currentPos.current.y;

    const dx = tx - cx;
    const dy = ty - cy;

    if (Math.abs(dx) < 0.35 && Math.abs(dy) < 0.35) {
      currentPos.current.x = tx;
      currentPos.current.y = ty;
      applyTransform(tx, ty, true);
      stopRaf();
      return;
    }

    const nextX = cx + dx * LERP;
    const nextY = cy + dy * LERP;
    currentPos.current.x = nextX;
    currentPos.current.y = nextY;
    applyTransform(nextX, nextY, false);

    rafRef.current = window.requestAnimationFrame(tick);
  }, [applyTransform, stopRaf]);

  const wakeRaf = useCallback(() => {
    if (
      reducedMotion ||
      !isVisibleRef.current ||
      !isInViewportRef.current ||
      document.hidden
    ) {
      return;
    }
    if (previewRef.current) {
      previewRef.current.style.willChange = "transform";
    }
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(tick);
    }
  }, [reducedMotion, tick]);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;

    const preloadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPrepareImages(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: "350px 0px" },
    );

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isInViewportRef.current = entry.isIntersecting;
        if (!entry.isIntersecting) {
          isVisibleRef.current = false;
          setIsVisible(false);
          stopRaf();
        }
      },
      { threshold: 0.05 },
    );

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopRaf();
      } else if (isVisibleRef.current) {
        wakeRaf();
      }
    };

    const handleScroll = () => {
      if (!isVisibleRef.current || !sec) return;
      const rect = sec.getBoundingClientRect();
      if (rect.bottom < 80 || rect.top > window.innerHeight - 60) {
        isVisibleRef.current = false;
        setIsVisible(false);
        stopRaf();
      }
    };

    preloadObserver.observe(sec);
    visibilityObserver.observe(sec);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      preloadObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("scroll", handleScroll);
      stopRaf();
    };
  }, [stopRaf, wakeRaf]);

  const computeClampedPosition = useCallback((clientX: number, clientY: number) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = Math.min(PREVIEW_WIDTH, vw - 32);
    const h = Math.round((w * 9) / 16);

    let x = clientX + CURSOR_OFFSET;
    if (x + w > vw - 16) {
      x = clientX - w - CURSOR_OFFSET;
    }
    x = Math.round(Math.max(16, Math.min(x, vw - w - 16)));

    let y = clientY - h * 0.5;
    y = Math.round(Math.max(84, Math.min(y, vh - h - 16)));

    return { x, y };
  }, []);

  const handleRowPointerEnter = useCallback(
    (index: number, e: React.PointerEvent<HTMLAnchorElement>) => {
      if (!isFinePointer || e.pointerType === "touch") return;

      const next = computeClampedPosition(e.clientX, e.clientY);
      targetPos.current = next;

      if (!isVisibleRef.current || reducedMotion) {
        currentPos.current = next;
        applyTransform(next.x, next.y, true);
      }

      isVisibleRef.current = true;
      setActiveIndex(index);
      setIsVisible(true);
      wakeRaf();
    },
    [applyTransform, computeClampedPosition, isFinePointer, reducedMotion, wakeRaf],
  );

  const handleRowPointerMove = useCallback(
    (e: React.PointerEvent<HTMLAnchorElement>) => {
      if (!isFinePointer || e.pointerType === "touch") return;

      const next = computeClampedPosition(e.clientX, e.clientY);
      targetPos.current = next;

      if (reducedMotion) {
        currentPos.current = next;
        applyTransform(next.x, next.y, true);
      } else {
        wakeRaf();
      }
    },
    [applyTransform, computeClampedPosition, isFinePointer, reducedMotion, wakeRaf],
  );

  const handleListPointerLeave = useCallback(() => {
    isVisibleRef.current = false;
    setIsVisible(false);
    stopRaf();
  }, [stopRaf]);

  const showFloatingPreview = mounted && isFinePointer && prepareImages;

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="scroll-mt-24 bg-background pt-20 pb-8 sm:pt-28 sm:pb-10"
      aria-labelledby="work-heading"
    >
      <div className="mx-auto w-full max-w-[1160px] px-5 sm:px-8">
        <h2
          id="work-heading"
          className="mb-10 text-2xl font-medium tracking-tight text-foreground sm:mb-12 sm:text-[28px]"
        >
          {heading}
        </h2>

        <div
          className="divide-y divide-border border-y border-border"
          onPointerLeave={handleListPointerLeave}
        >
          {projects.map((project, index) => (
            <a
              key={project.id}
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} — Open GitHub repository`}
              onPointerEnter={(e) => handleRowPointerEnter(index, e)}
              onPointerMove={handleRowPointerMove}
              className="group block py-7 px-2 sm:px-4 sm:py-9 transition-colors duration-300 hover:bg-[#E1F3E9]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {/* Mobile / Touch inline screenshot */}
              {!isFinePointer && (
                <div className="mb-4 overflow-hidden rounded-xl border border-border bg-[#FFFEFA] md:hidden">
                  <div className="relative aspect-[16/9] w-full">
                    <Image
                      src={project.image}
                      alt={project.imageAlt}
                      fill
                      quality={95}
                      sizes="(max-width: 767px) 100vw, 1000px"
                      className="object-contain"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-start justify-between gap-6">
                <div className="min-w-0 flex-1">
                  <div className="inline-flex max-w-full flex-col">
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-[22px] font-semibold leading-snug tracking-tight text-foreground transition-colors duration-[320ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] group-hover:text-accent sm:text-[28px] lg:text-[32px]">
                        {project.title}
                      </h3>
                      <ArrowUpRight
                        className="h-5 w-5 shrink-0 text-accent opacity-100 transition-[opacity,transform] duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] md:opacity-0 md:group-hover:translate-x-1 md:group-hover:-translate-y-1 md:group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </div>
                    <span
                      aria-hidden="true"
                      className="mt-1 hidden h-[1.5px] w-0 bg-accent transition-[width] duration-[320ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] md:block md:group-hover:w-full"
                    />
                  </div>

                  <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-muted transition-colors duration-300 group-hover:text-foreground sm:text-[16.5px]">
                    {project.description}
                  </p>
                </div>

                {project.year && (
                  <span className="shrink-0 pt-1.5 text-[13px] font-medium tabular-nums text-muted sm:text-[14px]">
                    {project.year}
                  </span>
                )}
              </div>
            </a>
          ))}
        </div>

        <ProjectsBridgeDoodles />
      </div>

      {/* Shared cursor-following floating preview portal (fine-pointer desktop only) */}
      {showFloatingPreview &&
        createPortal(
          <div
            ref={previewRef}
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 z-40"
            style={{
              width: `min(${PREVIEW_WIDTH}px, calc(100vw - 32px))`,
              height: `${PREVIEW_HEIGHT}px`,
            }}
          >
            <div
              className={`relative h-full w-full overflow-hidden rounded-xl border border-[#D2D8D0] bg-[#FFFEFA] shadow-[0_14px_38px_-12px_rgba(20,35,26,0.22),0_4px_12px_rgba(20,35,26,0.08)] transition-[opacity,transform] duration-200 ease-out ${
                isVisible
                  ? "scale-100 opacity-100"
                  : reducedMotion
                    ? "scale-100 opacity-0"
                    : "scale-[0.95] opacity-0"
              }`}
            >
              {projects.map((project, index) => (
                <div
                  key={project.id}
                  className={`absolute inset-0 transition-opacity duration-200 ease-out ${
                    activeIndex === index ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <Image
                    src={project.image}
                    alt=""
                    fill
                    quality={95}
                    sizes="(max-width: 767px) 100vw, 1000px"
                    className="object-contain"
                  />
                </div>
              ))}
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
