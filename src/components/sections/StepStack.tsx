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

const SEG_DESKTOP = 10;
const SEG_MOBILE = 6;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

function Face({ step }: { step: Step }) {
  const mask =
    "radial-gradient(circle at 50% 0%, #000 calc(var(--fill) * 130% - 22%), transparent calc(var(--fill) * 130% - 4%))";

  return (
    <>
      <div className="absolute inset-0">{step.content}</div>
      <div
        className="absolute inset-0"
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
      {/* Restrained curl shade so text stays crisp during entrance */}
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          background: "linear-gradient(0deg, transparent 40%, rgba(20, 35, 26, 0.30))",
          opacity: "var(--sh)",
        }}
      />
      {/* Subtle stack dimming for earlier cards underneath */}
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
    const band = pane.querySelector<HTMLDivElement>("[data-band]");
    const unit = pane.querySelector<HTMLSpanElement>("[data-unit]");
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
    }));

    let raf = 0;
    let active = true;
    let running = false;
    let visible = true;
    let hidden = document.hidden;
    let then = performance.now();
    let clock = 0;
    let P = -1;
    let lastP = 0;
    let lastPWrite = "";
    let lastBandTf = "";
    let W = 0;
    let H = 0;
    let size = { w: 0, h: 0 };
    let unitW = 1;

    const layout = () => {
      if (!active) return;
      W = pane.clientWidth;
      H = pane.clientHeight;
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

      unitW = unit?.offsetWidth || 1;
      if (deck) deck.style.perspective = `${Math.max(900, W * 0.95)}px`;
    };

    const frame = (now: number) => {
      if (!active || !visible || hidden) {
        running = false;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - then) / 1000));
      then = now;
      clock += dt;
      const { curl: currentCurl, bounce: currentBounce, seg: currentSeg } = settings.current;

      const rect = sec.getBoundingClientRect();
      const target = clamp(-rect.top / Math.max(1, rect.height - H));
      P = P < 0 ? target : P + (target - P) * (1 - Math.exp(-dt * 6));

      const pStr = P.toFixed(4);
      if (pStr !== lastPWrite) {
        pane.style.setProperty("--p", pStr);
        lastPWrite = pStr;
      }

      const speed = (P - lastP) / Math.max(dt, 1e-3);
      lastP = P;

      // 4-card sequence: first card starts rising early (0.04) and fourth card settles cleanly before 0.90
      const FIRST = 0.04;
      const LAST = 0.90;
      const GAP = n > 1 ? (LAST - FIRST) / n : LAST - FIRST;
      const RISE = Math.min(0.11, GAP * 0.72);

      const k = 110;
      const c = 2 * Math.sqrt(k) * (1 - currentBounce * 0.55);
      const sub = Math.ceil(dt / 0.008);

      for (let i = 0; i < n; i++) {
        const goal = clamp((P - FIRST - i * GAP) / RISE);
        const s = spring[i];
        for (let q = 0; q < sub; q++) {
          const h = dt / sub;
          s.v += (k * (goal - s.x) - c * s.v) * h;
          s.x += s.v * h;
        }
      }

      const leanGoal = clamp(speed * 24, -1, 1);
      for (let q = 0; q < sub; q++) {
        const h = dt / sub;
        lean.v += (40 * (leanGoal - lean.x) - 2 * Math.sqrt(40) * 0.7 * lean.v) * h;
        lean.x += lean.v * h;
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
          continue;
        }

        if (cache.vis !== "visible") {
          el.style.visibility = "visible";
          cache.vis = "visible";
        }

        let over = 0;
        for (let j = i + 1; j < n; j++) over += clamp(spring[j].x);
        const back = over;
        const rest = up * (1 - Math.min(1, back));

        const sway = Math.sin(clock * 0.8 + i * 1.7);
        const y = (1 - x) * (H / 2 + size.h * 0.95) - back * size.h * 0.055 + sway * 2.5 * rest;
        const z = Math.sin(Math.PI * up) * 52;
        const rx = 12 * (1 - up) + lean.x * 7 * up;
        const rz =
          (i % 2 ? 1 : -1) * 6 * (1 - up) ** 1.5 +
          Math.sin(clock * 0.6 + i * 1.3) * 0.7 * rest;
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

        const flat = bend < 0.3;
        if (flat !== cache.flat) {
          (el.children[0] as HTMLElement).style.visibility = flat ? "hidden" : "";
          (el.children[1] as HTMLElement).style.visibility = flat ? "" : "hidden";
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

      if (band && unitW > 0) {
        const bx = -(((P * W * 2.2 + clock * 22) % unitW) + unitW);
        const bandTf = `translate3d(${bx.toFixed(1)}px, 0, 0)`;
        if (bandTf !== lastBandTf) {
          band.style.transform = bandTf;
          lastBandTf = bandTf;
        }
      }

      raf = requestAnimationFrame(frame);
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

    const handleVisibility = () => {
      hidden = document.hidden;
      if (hidden) stop();
      else wake();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake();
        else stop();
      },
      { rootMargin: "100px" },
    );

    const ro = new ResizeObserver(() => {
      layout();
      wake();
    });

    io.observe(sec);
    ro.observe(pane);
    document.addEventListener("visibilitychange", handleVisibility);

    layout();
    document.fonts.ready.then(() => {
      if (!active) return;
      layout();
      wake();
    });
    wake();

    return () => {
      active = false;
      stop();
      io.disconnect();
      ro.disconnect();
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
      style={{ height: `calc(${length} * 100svh)` }}
    >
      <div
        ref={panel}
        className="sticky top-0 h-svh overflow-hidden pt-16"
        style={
          {
            "--tint": tint,
            "--tint-ink": tintInk,
            "--radius": `${radius}px`,
            "--p": 0,
          } as CSSProperties
        }
      >
        {children}

        {/* Darker, crisp green EXPERIENCE marquee behind cards */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden select-none"
        >
          <div
            data-band
            className={`flex w-max whitespace-nowrap will-change-transform ${marqueeClassName}`}
          >
            {[0, 1, 2, 3, 4].map((u) => (
              <span key={u} data-unit={u === 0 ? "" : undefined} className="flex items-center">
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
              className="pointer-events-auto absolute top-0 left-0 will-change-transform [transform-style:preserve-3d]"
              style={{ visibility: "hidden", transformOrigin: "50% 0%" }}
            >
              <div className="absolute inset-0 [transform-style:preserve-3d]">
                <Strip step={step} k={0} seg={segCount} />
              </div>
              <div
                className="absolute inset-0 overflow-hidden"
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
