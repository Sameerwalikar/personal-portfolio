"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export type DealCard = {
  /** Card face content styled via --deal-bg, --deal-ink, --deal-mute, --deal-accent, --deal-track. */
  content: ReactNode;
  /** Accessible description for screen readers. */
  label: string;
};

type Props = {
  cards: DealCard[];
  /** Height of the pinned scroll section in viewports (desktop). */
  length?: number;
  /** Card height as a share of its width. */
  aspect?: number;
  /** Corner radius in pixels. */
  radius?: number;
  /** Green tint color during card entrance flight. */
  tint?: string;
  /** Text color while filled with tint. */
  tintInk?: string;
  /** Paper-curl angle in degrees. */
  curl?: number;
  /** Background layer inside the pinned screen (can read --p and --form). */
  children?: ReactNode;
  className?: string;
};

const SEG_DESKTOP = 12;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

function Face({ card }: { card: DealCard }) {
  const mask =
    "radial-gradient(circle at 50% 0%, #000 calc(var(--fill) * 130% - 22%), transparent calc(var(--fill) * 130% - 4%))";

  return (
    <>
      <div className="absolute inset-0">{card.content}</div>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          ["--deal-bg" as string]: "var(--tint)",
          ["--deal-ink" as string]: "var(--tint-ink)",
          ["--deal-mute" as string]: "color-mix(in srgb, var(--tint-ink) 80%, transparent)",
          ["--deal-accent" as string]: "var(--tint-ink)",
          ["--deal-track" as string]: "color-mix(in srgb, var(--tint-ink) 28%, transparent)",
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      >
        {card.content}
      </div>
      {/* Subtle curl shade using warm near-black ink */}
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          background: "linear-gradient(0deg, transparent 42%, rgba(20, 35, 26, 0.28))",
          opacity: "var(--sh)",
        }}
      />
    </>
  );
}

function Strip({ card, k, seg }: { card: DealCard; k: number; seg: number }) {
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
        <Face card={card} />
      </div>
      {k + 1 < seg && <Strip card={card} k={k + 1} seg={seg} />}
    </div>
  );
}

export function CardDeal({
  cards,
  length = 2.4,
  aspect = 0.78,
  radius = 16,
  tint = "#2BD78E",
  tintInk = "#17382B",
  curl = 88,
  children,
  className = "",
}: Props) {
  const section = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [isStaticLayout, setIsStaticLayout] = useState(false);

  const settings = useRef({ aspect, curl });
  useEffect(() => {
    settings.current = { aspect, curl };
  }, [aspect, curl]);

  useEffect(() => {
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileMq = window.matchMedia("(max-width: 767px)");

    const syncMode = () => {
      setIsStaticLayout(reducedMq.matches || mobileMq.matches);
    };

    syncMode();
    reducedMq.addEventListener("change", syncMode);
    mobileMq.addEventListener("change", syncMode);

    return () => {
      reducedMq.removeEventListener("change", syncMode);
      mobileMq.removeEventListener("change", syncMode);
    };
  }, []);

  useEffect(() => {
    if (isStaticLayout) return;

    const sec = section.current;
    const pane = panel.current;
    if (!sec || !pane) return;

    const els = [...pane.querySelectorAll<HTMLDivElement>("[data-deal-card]")];
    const light = pane.querySelector<HTMLDivElement>("[data-deal-light]");
    const n = els.length;
    if (n === 0) return;

    const spring = els.map(() => ({ x: 0, v: 0 }));
    const lastState = els.map(() => ({
      vis: "",
      tf: "",
      c: "",
      sh: "",
      fill: "",
      flat: null as boolean | null,
    }));

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const pointer = { tx: 50, ty: 50, x: 50, y: 50 };

    let raf = 0;
    let active = true;
    let running = false;
    let visible = true;
    let hidden = document.hidden;
    let then = performance.now();
    let P = -1;
    let lastPWrite = "";
    let lastFormWrite = "";
    let lastLightBg = "";
    let W = 0;
    let H = 0;
    let cardW = 460;
    let cardH = 360;
    let gap = 24;

    const layout = () => {
      if (!active) return;
      W = pane.clientWidth;
      H = pane.clientHeight;
      const { aspect: currentAspect } = settings.current;

      // Balanced 2-card desktop sizing: 440–520px wide, clearing fixed navbar & leaving room for EDUCATION
      gap = clamp(W * 0.02, 20, 28);
      const maxByWidth = (Math.min(W - 64, 1080) - gap) / 2;
      const maxByHeight = (H * 0.62) / currentAspect;
      cardW = Math.min(510, Math.max(320, maxByWidth), maxByHeight);
      cardH = cardW * currentAspect;

      els.forEach((el) => {
        el.style.width = `${cardW}px`;
        el.style.height = `${cardH}px`;
        el.style.margin = `${-cardH / 2}px 0 0 ${-cardW / 2}px`;
      });

      pane.style.perspective = `${Math.max(960, W * 0.9)}px`;
    };

    const frame = (now: number) => {
      if (!active || !visible || hidden) {
        running = false;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - then) / 1000));
      then = now;
      const { curl: currentCurl } = settings.current;

      const rect = sec.getBoundingClientRect();
      const targetP = clamp(-rect.top / Math.max(1, rect.height - H));
      P = P < 0 ? targetP : P + (targetP - P) * (1 - Math.exp(-dt * 8));

      const pStr = P.toFixed(4);
      if (pStr !== lastPWrite) {
        pane.style.setProperty("--p", pStr);
        lastPWrite = pStr;
      }

      // Cards enter shortly after section appears and settle cleanly so both remain readable
      const FIRST = 0.06;
      const STAGGER = 0.14;
      const RISE = 0.34;

      const k = 125;
      const c = 2 * Math.sqrt(k) * 0.82;
      const sub = Math.ceil(dt / 0.008);
      let settled = Math.abs(targetP - P) < 0.0008;

      for (let i = 0; i < n; i++) {
        const goal = clamp((P - FIRST - i * STAGGER) / RISE);
        const s = spring[i];
        for (let q = 0; q < sub; q++) {
          const h = dt / sub;
          s.v += (k * (goal - s.x) - c * s.v) * h;
          s.x += s.v * h;
        }
        if (Math.abs(goal - s.x) > 0.0015 || Math.abs(s.v) > 0.0015) {
          settled = false;
        }
      }

      // --form tracks combined formation progress (0 -> 1)
      const formVal = clamp(spring.reduce((acc, s) => acc + clamp(s.x), 0) / n);
      const formStr = formVal.toFixed(4);
      if (formStr !== lastFormWrite) {
        pane.style.setProperty("--form", formStr);
        lastFormWrite = formStr;
      }

      for (let i = 0; i < n; i++) {
        const el = els[i];
        const cache = lastState[i];
        const x = clamp(spring[i].x, -0.05, 1.06);
        const up = clamp(x);

        if (x <= 0.002) {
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

        // Card 0 (Presidency University) enters from lower-left to left column;
        // Card 1 (RJ PU College of Science) enters from lower-right to right column.
        const dir = i === 0 ? -1 : 1;
        const targetX = dir * (cardW / 2 + gap / 2);
        const startX = dir * Math.min(W * 0.42, 460);
        const curX = targetX + (startX - targetX) * (1 - x);
        const curY = (1 - x) * (H * 0.46 + cardH * 0.4);
        const curZ = Math.sin(Math.PI * up) * 48;
        const rx = 18 * (1 - up);
        const ry = dir * -14 * (1 - up);
        const rz = dir * 10 * (1 - up) ** 1.3;

        const tf = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, ${curZ.toFixed(
          1,
        )}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;

        if (tf !== cache.tf) {
          el.style.transform = tf;
          cache.tf = tf;
        }

        const bend = currentCurl * (1 - up) ** 1.45;
        const cStr = (bend / (SEG_DESKTOP - 1)).toFixed(3);
        if (cStr !== cache.c) {
          el.style.setProperty("--c", cStr);
          cache.c = cStr;
        }

        const flat = bend < 0.35;
        if (flat !== cache.flat) {
          const curlLayer = el.children[0] as HTMLElement;
          const flatLayer = el.children[1] as HTMLElement;
          curlLayer.style.visibility = flat ? "hidden" : "visible";
          flatLayer.style.visibility = flat ? "visible" : "hidden";
          // Enable hover interaction strictly on settled flat cards
          flatLayer.style.pointerEvents = flat ? "auto" : "none";
          cache.flat = flat;
        }

        const shStr = Math.min(0.28, bend / 220).toFixed(3);
        if (shStr !== cache.sh) {
          el.style.setProperty("--sh", shStr);
          cache.sh = shStr;
        }

        const fillStr = (1 - smooth(clamp((x - 0.42) / 0.5))).toFixed(3);
        if (fillStr !== cache.fill) {
          el.style.setProperty("--fill", fillStr);
          cache.fill = fillStr;
        }
      }

      if (finePointer && light) {
        pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 8));
        pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 8));
        if (Math.abs(pointer.tx - pointer.x) > 0.1 || Math.abs(pointer.ty - pointer.y) > 0.1) {
          settled = false;
        }
        const lightBg = `radial-gradient(520px circle at ${pointer.x.toFixed(1)}% ${pointer.y.toFixed(
          1,
        )}%, rgba(43, 215, 142, 0.085), transparent 70%)`;
        if (lightBg !== lastLightBg) {
          light.style.background = lightBg;
          lastLightBg = lightBg;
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

    const handlePointerMove = (e: PointerEvent) => {
      if (!finePointer) return;
      const rect = pane.getBoundingClientRect();
      pointer.tx = clamp(((e.clientX - rect.left) / Math.max(1, rect.width)) * 100, 0, 100);
      pointer.ty = clamp(((e.clientY - rect.top) / Math.max(1, rect.height)) * 100, 0, 100);
      wake();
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
    if (finePointer) {
      pane.addEventListener("pointermove", handlePointerMove, { passive: true });
    }

    layout();
    wake();

    return () => {
      active = false;
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (finePointer) {
        pane.removeEventListener("pointermove", handlePointerMove);
      }
    };
  }, [cards.length, isStaticLayout]);

  /* Mobile (< 768px) and reduced-motion static layout: vertical stack, fully readable */
  if (isStaticLayout) {
    return (
      <div className={className} style={{ ["--tint" as string]: tint, ["--tint-ink" as string]: tintInk }}>
        <div className="section-container relative py-14 sm:py-20">
          {children}
          <div className="relative z-10 grid gap-6 md:grid-cols-2">
            {cards.map((card, i) => (
              <div
                key={i}
                className="relative overflow-hidden shadow-[0_2px_6px_rgba(20,35,26,0.05),0_16px_32px_rgba(20,35,26,0.09)]"
                style={{ borderRadius: `${radius}px` }}
              >
                {card.content}
              </div>
            ))}
          </div>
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
            "--form": 0,
          } as CSSProperties
        }
      >
        {/* Subtle restrained pointer-responsive light */}
        <div
          data-deal-light
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        />

        {/* Background layer (EDUCATION typography) */}
        {children}

        {/* Dealt 3D cards */}
        <div
          className="pointer-events-none absolute top-[54%] left-1/2 h-0 w-0"
          style={{ perspectiveOrigin: "0 0" }}
          aria-hidden="true"
        >
          {cards.map((card, i) => (
            <div
              key={i}
              data-deal-card
              className="absolute top-0 left-0 will-change-transform [transform-style:preserve-3d]"
              style={{ visibility: "hidden", transformOrigin: "50% 0%" }}
            >
              <div className="pointer-events-none absolute inset-0 [transform-style:preserve-3d]">
                <Strip card={card} k={0} seg={SEG_DESKTOP} />
              </div>
              <div
                className="pointer-events-none absolute inset-0 overflow-hidden"
                style={{
                  borderRadius: "var(--radius)",
                  visibility: "hidden",
                  boxShadow:
                    "0 2px 6px rgba(20, 35, 26, 0.05), 0 16px 32px rgba(20, 35, 26, 0.09), 0 30px 65px -25px rgba(20, 35, 26, 0.18)",
                }}
              >
                <Face card={card} />
              </div>
            </div>
          ))}
        </div>

        <ol className="sr-only">
          {cards.map((c, i) => (
            <li key={i}>{c.label}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default CardDeal;
