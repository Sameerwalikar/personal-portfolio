"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export type Step = {
  /** The card's face. Drawn twice (plain and filled with tint while rising) using
   *  var(--step-bg), var(--step-ink), var(--step-mute), var(--step-accent), and var(--step-track). */
  content: ReactNode;
  /** Accessible description for screen readers. */
  label: string;
};

type Props = {
  steps: Step[];
  /** Giant background line that slides behind the deck. */
  marquee?: string;
  /** Height of the section, in screens. */
  length?: number;
  /** Card height as a share of its width. */
  aspect?: number;
  /** Corner radius of the cards, in pixels. */
  radius?: number;
  /** Light tint color as a card rises. */
  tint?: string;
  /** Text color on a card while filled with the tint. */
  tintInk?: string;
  /** Curl angle in degrees from bottom edge to top edge. */
  curl?: number;
  /** Spring liveliness: 0 = critically damped, 1 = bouncy. */
  bounce?: number;
  /** Optional layers inside the pinned screen under the marquee and cards. */
  children?: ReactNode;
  marqueeClassName?: string;
  className?: string;
};

const SEG_DESKTOP = 8;
const SEG_MOBILE = 5;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

function Face({ step }: { step: Step }) {
  const mask =
    "radial-gradient(circle at 50% 0%, #000 calc(var(--fill) * 130% - 22%), transparent calc(var(--fill) * 130% - 4%))";

  return (
    <>
      <div className="absolute inset-0">{step.content}</div>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          ["--step-bg" as string]: "var(--tint)",
          ["--step-ink" as string]: "var(--tint-ink)",
          ["--step-mute" as string]: "color-mix(in srgb, var(--tint-ink) 80%, transparent)",
          ["--step-accent" as string]: "var(--tint-ink)",
          ["--step-track" as string]: "color-mix(in srgb, var(--tint-ink) 28%, transparent)",
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      >
        {step.content}
      </div>
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          background: "linear-gradient(0deg, transparent 40%, rgba(20, 35, 26, 0.30))",
          opacity: "var(--sh)",
        }}
      />
      <span
        className="pointer-events-none absolute inset-0 bg-[#14231A]"
        style={{ opacity: "var(--dim)" }}
      />
    </>
  );
}

function Strip({ step, k, seg }: { step: Step; k: number; seg: number }) {
  const top = 1 - (k + 1) / seg;
  const bottom = k / seg;
  const pct = (v: number) => `calc(${(v * 100).toFixed(3)}% - 1px)`;

  return (
    <div
      className="absolute left-0 w-full [transform-style:preserve-3d]"
      style={{
        bottom: k === 0 ? 0 : "100%",
        height: k === 0 ? `${100 / seg}%` : "100%",
        transformOrigin: "50% 100%",
        transform: k === 0 ? undefined : "rotateX(calc(var(--c) * 1deg))",
      }}
    >
      <div
        className="absolute left-0 w-full overflow-hidden"
        style={{
          top: `${-(seg - 1 - k) * 100}%`,
          height: `${seg * 100}%`,
          borderRadius: "var(--radius)",
          clipPath: `inset(${pct(top)} 0 ${pct(bottom)} 0)`,
        }}
      >
        <Face step={step} />
      </div>
      {k + 1 < seg && <Strip step={step} k={k + 1} seg={seg} />}
    </div>
  );
}

export function StepStack({
  steps,
  marquee = "EXPERIENCE",
  length = 4.0,
  aspect = 1.04,
  radius = 16,
  tint = "#2BD78E",
  tintInk = "#17382B",
  curl = 92,
  bounce = 0.32,
  children,
  marqueeClassName = "",
  className = "",
}: Props) {
  const section = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [segCount, setSegCount] = useState(SEG_DESKTOP);
  const [marqueeActive, setMarqueeActive] = useState(false);

  const settings = useRef({ aspect, curl, bounce, seg: SEG_DESKTOP });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileMq = window.matchMedia("(max-width: 639px)");

    const syncFlags = () => {
      setReducedMotion(mq.matches);
      const nextSeg = mobileMq.matches ? SEG_MOBILE : SEG_DESKTOP;
      setSegCount(nextSeg);
      settings.current = { aspect, curl, bounce, seg: nextSeg };
    };

    syncFlags();
    mq.addEventListener("change", syncFlags);
    mobileMq.addEventListener("change", syncFlags);

    return () => {
      mq.removeEventListener("change", syncFlags);
      mobileMq.removeEventListener("change", syncFlags);
    };
  }, [aspect, curl, bounce]);

  useEffect(() => {
    settings.current.aspect = aspect;
    settings.current.curl = curl;
    settings.current.bounce = bounce;
  }, [aspect, curl, bounce]);

  useEffect(() => {
    if (reducedMotion) return;

    const sec = section.current;
    const pane = panel.current;
    if (!sec || !pane) return;

    const els = [...pane.querySelectorAll<HTMLDivElement>("[data-step]")];
    const deck = pane.querySelector<HTMLDivElement>("[data-deck]");
    const n = els.length;
    if (n === 0) return;

    const spring = els.map(() => ({ x: 0, v: 0 }));
    const lean = { x: 0, v: 0 };
    const lastState = els.map(() => ({
      vis: "",
      tf: "",
      c: "",
      sh: "",
      dim: "",
      fill: "",
      flat: null as boolean | null,
      wc: "",
    }));

    let raf = 0;
    let active = true;
    let running = false;
    let visible = false;
    let hidden = document.hidden;
    let then = performance.now();
    let lastP = 0;
    let W = 0;
    let H = 0;
    let secScrollRange = 1;
    let size = { w: 0, h: 0 };

    const layout = () => {
      if (!active) return;
      W = pane.clientWidth;
      H = pane.clientHeight;
      secScrollRange = Math.max(1, sec.offsetHeight - H);
      const { aspect: currentAspect } = settings.current;
      const w =
        W < 640
          ? Math.min(W * 0.88, 400, (H * 0.66) / currentAspect)
          : Math.min(W * 0.36, 480, (H * 0.68) / currentAspect);
      size = { w, h: w * currentAspect };

      els.forEach((el) => {
        el.style.width = `${w}px`;
        el.style.height = `${size.h}px`;
        el.style.margin = `${-size.h / 2}px 0 0 ${-w / 2}px`;
      });

      if (deck) deck.style.perspective = `${Math.max(900, W * 0.95)}px`;
    };

    const frame = (now: number) => {
      if (!active || !visible || hidden) {
        running = false;
        return;
      }

      const dt = Math.min(0.033, Math.max(0.001, (now - then) / 1000));
      then = now;
      const { curl: currentCurl, bounce: currentBounce, seg: currentSeg } = settings.current;

      // Single layout read per frame; no extra exponential smoothing on top of Lenis
      const rectTop = sec.getBoundingClientRect().top;
      const P = clamp(-rectTop / secScrollRange);
      const speed = (P - lastP) / Math.max(dt, 1e-3);
      lastP = P;

      const FIRST = 0.04;
      const LAST = 0.90;
      const GAP = n > 1 ? (LAST - FIRST) / n : LAST - FIRST;
      const RISE = Math.min(0.11, GAP * 0.72);

      const k = 125;
      const c = 2 * Math.sqrt(k) * (1 - currentBounce * 0.55);
      const sub = Math.ceil(dt / 0.008);
      let settled = true;

      for (let i = 0; i < n; i++) {
        const goal = clamp((P - FIRST - i * GAP) / RISE);
        const s = spring[i];
        for (let q = 0; q < sub; q++) {
          const h = dt / sub;
          s.v += (k * (goal - s.x) - c * s.v) * h;
          s.x += s.v * h;
        }
        if (Math.abs(goal - s.x) > 0.0012 || Math.abs(s.v) > 0.0012) {
          settled = false;
        }
      }

      const leanGoal = clamp(speed * 22, -1, 1);
      for (let q = 0; q < sub; q++) {
        const h = dt / sub;
        lean.v += (45 * (leanGoal - lean.x) - 2 * Math.sqrt(45) * 0.78 * lean.v) * h;
        lean.x += lean.v * h;
      }
      if (Math.abs(leanGoal - lean.x) > 0.002 || Math.abs(lean.v) > 0.002) {
        settled = false;
      }

      for (let i = 0; i < n; i++) {
        const el = els[i];
        const cache = lastState[i];
        const x = clamp(spring[i].x, -0.1, 1.15);
        const up = clamp(x);

        if (x <= 0.001) {
          if (cache.vis !== "hidden") {
            el.style.visibility = "hidden";
            cache.vis = "hidden";
          }
          if (cache.wc !== "auto") {
            el.style.willChange = "auto";
            cache.wc = "auto";
          }
          continue;
        }

        if (cache.vis !== "visible") {
          el.style.visibility = "visible";
          cache.vis = "visible";
        }

        const wantWc = settled ? "auto" : "transform";
        if (cache.wc !== wantWc) {
          el.style.willChange = wantWc;
          cache.wc = wantWc;
        }

        let over = 0;
        for (let j = i + 1; j < n; j++) over += clamp(spring[j].x);
        const back = over;

        const y = (1 - x) * (H / 2 + size.h * 0.95) - back * size.h * 0.055;
        const z = Math.sin(Math.PI * up) * 48;
        const rx = 12 * (1 - up) + lean.x * 7 * up;
        const rz = (i % 2 ? 1 : -1) * 6 * (1 - up) ** 1.5;
        const scale = 1 - back * 0.045;

        const tf = `translate3d(0, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(
          2,
        )}deg) rotateZ(${rz.toFixed(2)}deg) scale(${scale.toFixed(4)})`;

        if (tf !== cache.tf) {
          el.style.transform = tf;
          cache.tf = tf;
        }

        const bend = currentCurl * (1 - up) ** 1.4;
        const cStr = (bend / Math.max(1, currentSeg - 1)).toFixed(3);
        if (cStr !== cache.c) {
          el.style.setProperty("--c", cStr);
          cache.c = cStr;
        }

        const flat = bend < 0.35;
        if (flat !== cache.flat) {
          const curlLayer = el.children[0] as HTMLElement;
          const flatLayer = el.children[1] as HTMLElement;
          // Hide curl subtree with display:none when flat so browser skips compositing 8 strip layers
          curlLayer.style.display = flat ? "none" : "block";
          flatLayer.style.visibility = flat ? "visible" : "hidden";
          flatLayer.style.pointerEvents = flat ? "auto" : "none";
          cache.flat = flat;
        }

        const shStr = Math.min(0.32, bend / 210).toFixed(3);
        if (shStr !== cache.sh) {
          el.style.setProperty("--sh", shStr);
          cache.sh = shStr;
        }

        const dimStr = Math.min(0.18, back * 0.055).toFixed(3);
        if (dimStr !== cache.dim) {
          el.style.setProperty("--dim", dimStr);
          cache.dim = dimStr;
        }

        const fillStr = (1 - smooth(clamp((x - 0.45) / 0.5))).toFixed(3);
        if (fillStr !== cache.fill) {
          el.style.setProperty("--fill", fillStr);
          cache.fill = fillStr;
        }
      }

      if (!settled && visible && !hidden) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    };

    const wake = () => {
      if (!active || running || !visible || hidden) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      if (running) {
        cancelAnimationFrame(raf);
        running = false;
      }
    };

    const handleScroll = () => wake();

    const handleVisibility = () => {
      hidden = document.hidden;
      setMarqueeActive(visible && !hidden);
      if (hidden) stop();
      else wake();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        setMarqueeActive(visible && !hidden);
        if (visible) wake();
        else stop();
      },
      { rootMargin: "120px" },
    );

    const ro = new ResizeObserver(() => {
      layout();
      wake();
    });

    io.observe(sec);
    ro.observe(pane);
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    layout();
    wake();

    return () => {
      active = false;
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [steps.length, reducedMotion, segCount]);

  /* Static accessible layout when prefers-reduced-motion is enabled */
  if (reducedMotion) {
    return (
      <div className={className} style={{ ["--tint" as string]: tint, ["--tint-ink" as string]: tintInk }}>
        <div className="section-container py-12 grid gap-6 md:grid-cols-2">
          {steps.map((step, i) => (
            <div
              key={i}
              className="relative overflow-hidden shadow-[0_2px_6px_rgba(20,35,26,0.05),0_16px_32px_rgba(20,35,26,0.09)]"
              style={{ borderRadius: `${radius}px`, minHeight: "380px" }}
            >
              {step.content}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={section}
      className={`relative ${className}`}
      style={{ height: `calc(${segCount === SEG_MOBILE ? Math.min(length, 3.1) : length} * 100svh)` }}
    >
      <style>{`
        @keyframes stepstack-marquee {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(-50%, 0, 0); }
        }
      `}</style>

      <div
        ref={panel}
        className="sticky top-0 h-svh overflow-hidden pt-16"
        style={
          {
            "--tint": tint,
            "--tint-ink": tintInk,
            "--radius": `${radius}px`,
          } as CSSProperties
        }
      >
        {children}

        {/* Pure GPU-composited CSS marquee — pauses automatically when offscreen or hidden */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden select-none"
        >
          <div
            className={`flex w-max whitespace-nowrap ${marqueeClassName}`}
            style={{
              animation: "stepstack-marquee 26s linear infinite",
              animationPlayState: marqueeActive ? "running" : "paused",
            }}
          >
            {[0, 1, 2, 3].map((u) => (
              <span key={u} className="flex items-center">
                {marquee}
                <span
                  className="mx-[0.35em] inline-block h-[0.16em] w-[0.16em] rounded-full"
                  style={{ background: "color-mix(in srgb, #189660 45%, #F4F2ED)" }}
                />
              </span>
            ))}
          </div>
        </div>

        {/* Stacked 3D curling cards */}
        <div
          data-deck
          className="pointer-events-none absolute top-[54%] left-1/2 h-0 w-0"
          style={{ perspectiveOrigin: "0 0" }}
          aria-hidden="true"
        >
          {steps.map((step, i) => (
            <div
              key={i}
              data-step
              className="pointer-events-auto absolute top-0 left-0 [transform-style:preserve-3d]"
              style={{ visibility: "hidden", transformOrigin: "50% 0%" }}
            >
              <div className="pointer-events-none absolute inset-0 [transform-style:preserve-3d]">
                <Strip step={step} k={0} seg={segCount} />
              </div>
              <div
                className="pointer-events-none absolute inset-0 overflow-hidden"
                style={{
                  borderRadius: "var(--radius)",
                  visibility: "hidden",
                  boxShadow:
                    "0 2px 6px rgba(20, 35, 26, 0.05), 0 16px 32px rgba(20, 35, 26, 0.09), 0 30px 65px -25px rgba(20, 35, 26, 0.20)",
                }}
              >
                <Face step={step} />
              </div>
            </div>
          ))}
        </div>

        <ol className="sr-only">
          {steps.map((s, i) => (
            <li key={i}>{s.label}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default StepStack;
