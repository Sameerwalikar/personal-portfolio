/**
 * Receipt Printer. Designed & built by Aakash Mehra.
 * Adapted for Sameer Walikar's personal portfolio.
 *
 * A thermal printer seen from above, its paper slot facing up the screen. Press the green PRINT
 * button and the feed motor whirs while a personalized thank-you receipt rises smoothly out of
 * the slot, header first. Pull the strip (up or sideways) — or use the accessible Tear off
 * action — and it tears along a zigzag edge and flies away.
 */
"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  MotionConfig,
  animate,
  motion,
  motionValue,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

export type SouvenirRow = { label: string; value: string };

export type SouvenirReceiptData = {
  eyebrow: string;
  title: string;
  attribution: string;
  messageLines: string[];
  rows: SouvenirRow[];
  totalLabel: string;
  totalValue: string;
  closingLine: string;
  closingHighlight: string;
};

export type ReceiptPrinterProps = {
  receiptData?: SouvenirReceiptData;
  brandMark?: string;
  annotation?: string;
  onPrint?: (count: number) => void;
  className?: string;
};

const DEFAULT_RECEIPT: SouvenirReceiptData = {
  eyebrow: "A LITTLE SOUVENIR",
  title: "THANK YOU!",
  attribution: "FROM SAMEER, WITH GRATITUDE",
  messageLines: [
    "Out of all the corners of the internet, you ended up in mine.",
    "Thanks for taking the time to explore what I build.",
  ],
  rows: [
    { label: "Your time", value: "Priceless" },
    { label: "A little curiosity", value: "Included" },
    { label: "My gratitude", value: "Unlimited" },
  ],
  totalLabel: "TOTAL",
  totalValue: "₹0.00",
  closingLine: "Keep this little moment.",
  closingHighlight: "See you around!",
};

/** One design unit. Stage is 440 x 670 units for balanced inline portfolio framing. */
const u = (n: number) => `calc(var(--u) * ${n})`;
const W = 440;
const H = 670;
const SLOT_Y = 446;
const PAPER_W = 304;
const PAPER_X = (W - PAPER_W) / 2;
const MAX_RECEIPTS = 2;

type ReceiptStripItem = {
  id: number;
  seq: number;
  frac: MotionValue<number>;
};
type Phase = "idle" | "printing" | "stopped";

export function ReceiptPrinter({
  receiptData = DEFAULT_RECEIPT,
  brandMark = "SW.",
  annotation = "Go on, it's for you!",
  onPrint,
  className,
}: ReceiptPrinterProps) {
  const reducedMotion = useReducedMotion();
  const [strip, setStrip] = useState<ReceiptStripItem[]>([]);
  const [flying, setFlying] = useState<null | {
    strip: ReceiptStripItem[];
    x: number;
    y: number;
    vx: number;
    vy: number;
  }>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [pressed, setPressed] = useState(false);
  const [soundOff, setSoundOff] = useState(true);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const seqRef = useRef(0);
  const nextIdRef = useRef(0);
  const mountedRef = useRef(true);
  const printLockRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const feedingRef = useRef<null | { stop: () => void }>(null);

  const pullX = useMotionValue(0);
  const pullY = useMotionValue(0);
  const pullR = useTransform(pullX, (x) => x * 0.04);
  const dragRef = useRef<null | {
    x0: number;
    y0: number;
    lx: number;
    ly: number;
    lt: number;
    vx: number;
    vy: number;
  }>(null);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      if (mountedRef.current) fn();
    }, ms);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    setMuted(true);

    const handleVisibility = () => {
      if (document.hidden && feedingRef.current) {
        feedingRef.current.stop();
        feedingRef.current = null;
        if (mountedRef.current) setPhase("stopped");
      }
    };

    const el = stageRef.current;
    const io = el
      ? new IntersectionObserver(
          ([entry]) => {
            if (!entry.isIntersecting && feedingRef.current) {
              feedingRef.current.stop();
              feedingRef.current = null;
              if (mountedRef.current) setPhase("stopped");
            }
          },
          { threshold: 0.02 },
        )
      : null;

    if (el && io) io.observe(el);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      mountedRef.current = false;
      clearAllTimers();
      feedingRef.current?.stop();
      feedingRef.current = null;
      io?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      suspendAudio();
    };
  }, [clearAllTimers]);

  const printOne = useCallback(() => {
    if (!mountedRef.current) return;
    seqRef.current += 1;
    const initialFrac = reducedMotion ? 1 : 0;
    const r: ReceiptStripItem = {
      id: nextIdRef.current++,
      seq: seqRef.current,
      frac: motionValue(initialFrac),
    };

    setStrip((s) => (s.length >= MAX_RECEIPTS ? s : [...s, r]));
    onPrint?.(seqRef.current);

    if (reducedMotion) {
      setPhase("stopped");
      printLockRef.current = false;
      return;
    }

    setPhase("printing");
    const dur = 2.05;
    const stopSound = !soundOff ? sfx.feed(dur) : () => {};
    const anim = animate(r.frac, 1, { duration: dur, ease: [0.35, 0, 0.85, 1] });

    feedingRef.current = {
      stop: () => {
        anim.stop();
        stopSound();
      },
    };

    anim.then(() => {
      if (!mountedRef.current) return;
      if (r.frac.get() < 0.999) return;
      feedingRef.current = null;
      printLockRef.current = false;
      setPhase("stopped");
      if (!soundOff) sfx.done();
    });
  }, [onPrint, reducedMotion, soundOff]);

  const stopFeed = useCallback(() => {
    feedingRef.current?.stop();
    feedingRef.current = null;
    printLockRef.current = false;
    setPhase("stopped");
  }, []);

  const tear = useCallback(
    (vx: number, vy: number) => {
      if (!strip.length) return;
      clearAllTimers();
      feedingRef.current?.stop();
      feedingRef.current = null;
      printLockRef.current = false;
      if (!soundOff) sfx.rip();

      if (reducedMotion) {
        setStrip([]);
        setPhase("idle");
        pullX.set(0);
        pullY.set(0);
        return;
      }

      setFlying({ strip, x: pullX.get(), y: pullY.get(), vx, vy });
      setStrip([]);
      setPhase("idle");
      pullX.set(0);
      pullY.set(0);
    },
    [clearAllTimers, pullX, pullY, reducedMotion, soundOff, strip],
  );

  const print = () => {
    if (strip.length >= MAX_RECEIPTS && phase !== "printing") {
      // Prompt user gently by shaking paper slightly instead of overflowing
      animate(pullY, [-6, 0], { type: "spring", stiffness: 500, damping: 20 });
      return;
    }

    if (!soundOff) {
      sfx.unlock();
      sfx.button();
    }

    setPressed(true);
    scheduleTimer(() => setPressed(false), 140);

    if (phase === "printing") {
      stopFeed();
      return;
    }

    if (printLockRef.current) return;
    printLockRef.current = true;
    scheduleTimer(() => {
      printLockRef.current = false;
      printOne();
    }, 150);
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!soundOff) sfx.unlock();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      x0: e.clientX,
      y0: e.clientY,
      lx: e.clientX,
      ly: e.clientY,
      lt: e.timeStamp,
      vx: 0,
      vy: 0,
    };
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dt = Math.max(1, e.timeStamp - d.lt);
    d.vx = ((e.clientX - d.lx) / dt) * 1000;
    d.vy = ((e.clientY - d.ly) / dt) * 1000;
    d.lx = e.clientX;
    d.ly = e.clientY;
    d.lt = e.timeStamp;
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    pullX.set(dx * 0.3);
    pullY.set(Math.min(0, dy) * 0.3);
    if (Math.hypot(dx, Math.min(0, dy)) > 72) {
      dragRef.current = null;
      tear(d.vx || dx * 8, Math.min(d.vy, -320));
    }
  };

  const onUp = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    animate(pullX, 0, { type: "spring", stiffness: 500, damping: 22 });
    animate(pullY, 0, { type: "spring", stiffness: 500, damping: 22 });
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      tear(0, -850);
    }
  };

  const hint =
    phase === "printing"
      ? "A little something is on its way..."
      : strip.length >= MAX_RECEIPTS
        ? "Pull the paper to tear it off — it's yours!"
        : strip.length > 0
          ? "Pull the paper — it's yours!"
          : "Press print. I made you something.";

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={stageRef}
        className={cn(
          "relative mx-auto flex w-full flex-col items-center justify-center select-none",
          className,
        )}
        style={
          {
            "--u": "min((100vw - 32px) / 440, 1px)",
          } as CSSProperties
        }
      >
        {/* Main Printer + Receipt Stage */}
        <div className="relative" style={{ width: u(W), height: u(H) }}>
          {/* Sound toggle in cream & green */}
          <button
            type="button"
            onClick={() => {
              const next = !soundOff;
              setSoundOff(next);
              setMuted(next);
              if (!next) {
                sfx.unlock();
                sfx.button();
              } else {
                suspendAudio();
              }
            }}
            aria-label={soundOff ? "Turn printer sound on" : "Turn printer sound off"}
            aria-pressed={!soundOff}
            title={soundOff ? "Sound muted (click to enable)" : "Sound on (click to mute)"}
            className="absolute right-1 bottom-1 z-40 grid size-9 cursor-pointer place-items-center rounded-full border border-[#DDDCD5] bg-[#FBF9F5] text-[#171412] shadow-sm transition-[transform,border-color,background-color] duration-200 hover:border-[#189660] hover:bg-[#E1F3E9] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#189660]"
          >
            {soundOff ? (
              <VolumeX className="size-4 text-[#77736C]" strokeWidth={2} />
            ) : (
              <Volume2 className="size-4 text-[#189660]" strokeWidth={2} />
            )}
          </button>

          {/* Handwritten annotation placed cleanly on lower-left below printer lid */}
          {annotation && (
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:flex items-center absolute z-20"
              style={{ left: u(34), top: u(562) }}
            >
              <span
                className="-rotate-2 whitespace-nowrap text-[#59635B]"
                style={{
                  fontFamily: "var(--font-crayon), ui-sans-serif, sans-serif",
                  fontSize: u(14),
                }}
              >
                {annotation}
              </span>
            </div>
          )}

          {/* Strip rising out of the slot; clipped inside stage so it never overlaps previous section */}
          <div
            className="pointer-events-none absolute z-10 overflow-hidden"
            style={{
              left: u(PAPER_X - 40),
              width: u(PAPER_W + 80),
              top: 0,
              height: u(SLOT_Y),
            }}
          >
            {strip.length > 0 && (
              <motion.div
                role="button"
                tabIndex={0}
                aria-label="Printed thank-you receipt. Pull upward or press Enter to tear it off."
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                onKeyDown={onKey}
                className="pointer-events-auto absolute bottom-0 cursor-grab touch-none outline-none focus-visible:ring-2 focus-visible:ring-[#189660] active:cursor-grabbing"
                style={{
                  left: u(40),
                  width: u(PAPER_W),
                  x: pullX,
                  y: pullY,
                  rotate: pullR,
                  transformOrigin: "50% 100%",
                }}
              >
                <Strip strip={strip} data={receiptData} />
              </motion.div>
            )}
          </div>

          {/* Tearing fly-away strip */}
          {flying && (
            <motion.div
              className="pointer-events-none absolute z-30"
              style={{
                left: u(PAPER_X),
                width: u(PAPER_W),
                bottom: u(H - SLOT_Y),
                transformOrigin: "50% 100%",
                WebkitMask: ZIGZAG_BOTTOM,
                mask: ZIGZAG_BOTTOM,
              }}
              initial={{
                x: flying.x,
                y: flying.y,
                rotate: flying.x * 0.04,
                opacity: 1,
              }}
              animate={{
                x: flying.x + flying.vx * 0.55,
                y: flying.y + flying.vy * 0.55 - 120,
                rotate:
                  flying.x * 0.04 +
                  flying.vx * 0.03 +
                  (flying.vx >= 0 ? 14 : -14),
                opacity: 0,
              }}
              transition={{
                duration: 0.8,
                ease: [0.2, 0.7, 0.3, 1],
                opacity: { duration: 0.8, ease: "easeIn" },
              }}
              onAnimationComplete={() => setFlying(null)}
            >
              <Strip strip={flying.strip} data={receiptData} />
            </motion.div>
          )}

          {/* ── Printer Body (Cream & Green) ── */}
          <div
            className="absolute"
            style={{ left: u(20), top: u(396), width: u(400), height: u(232) }}
          >
            {/* Body */}
            <div
              className="absolute inset-0"
              style={{
                borderRadius: u(36),
                background:
                  "linear-gradient(180deg, #FBF9F5 0%, #F4F2ED 58%, #E5E0D5 100%)",
                boxShadow: `inset 0 ${u(2)} ${u(1)} rgb(255 255 255 / 0.9), inset 0 ${u(-6)} ${u(10)} rgb(119 115 108 / 0.18), 0 ${u(2)} ${u(3)} rgb(23 20 18 / 0.12), ${u(8)} ${u(22)} ${u(34)} ${u(-10)} rgb(23 20 18 / 0.28)`,
              }}
            />
            {/* Lid seam */}
            <div
              className="absolute"
              style={{
                left: u(24),
                right: u(24),
                top: u(90),
                height: u(2),
                borderRadius: u(2),
                background: "rgb(119 115 108 / 0.22)",
                boxShadow: `0 ${u(1)} 0 rgb(255 255 255 / 0.85)`,
              }}
            />
            {/* Paper slot */}
            <div
              className="absolute"
              style={{
                left: u(PAPER_X - 20 - 18),
                width: u(PAPER_W + 36),
                top: u(SLOT_Y - 396 - 7),
                height: u(14),
                borderRadius: u(7),
                background: "linear-gradient(180deg, #171412, #322F2B)",
                boxShadow: `inset 0 ${u(2)} ${u(3)} rgb(0 0 0 / 0.78), 0 ${u(1)} 0 rgb(255 255 255 / 0.85)`,
              }}
            />
            {/* Small visible paper lip waiting in the slot */}
            {!strip.length && (
              <div
                className="absolute bg-[#FBF9F5]"
                style={{
                  left: u(PAPER_X - 20),
                  width: u(PAPER_W),
                  top: u(SLOT_Y - 396 - 9),
                  height: u(9),
                  WebkitMask: ZIGZAG_TOP,
                  mask: ZIGZAG_TOP,
                }}
              />
            )}

            {/* Tactile Green PRINT button */}
            <button
              type="button"
              onClick={print}
              aria-label={phase === "printing" ? "Stop printing receipt" : "Print thank-you receipt"}
              className="absolute grid cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#189660]"
              style={{
                left: u(300),
                top: u(104),
                width: u(72),
                height: u(72),
                background: "radial-gradient(circle at 50% 45%, #2C2A27, #171412)",
                boxShadow: `inset 0 ${u(2)} ${u(3)} rgb(0 0 0 / 0.55), 0 ${u(1)} 0 rgb(255 255 255 / 0.9)`,
              }}
            >
              <span
                className="grid place-items-center rounded-full font-bold tracking-[0.14em] text-[#FBF9F5] transition-[transform,box-shadow,filter] duration-100"
                style={{
                  width: u(60),
                  height: u(60),
                  fontSize: u(11),
                  background:
                    "radial-gradient(circle at 38% 30%, #2BD78E 0%, #189660 44%, #147A4E 78%, #0E5938 100%)",
                  boxShadow: pressed
                    ? `inset 0 ${u(3)} ${u(6)} rgb(10 45 30 / 0.55)`
                    : `inset 0 ${u(-3)} ${u(5)} rgb(10 45 30 / 0.42), inset 0 ${u(2)} ${u(2)} rgb(225 243 233 / 0.6), 0 ${u(4)} ${u(6)} rgb(0 0 0 / 0.4)`,
                  transform: pressed ? `translateY(${u(2)}) scale(0.96)` : "none",
                  filter: pressed ? "brightness(0.94)" : "none",
                  textShadow: `0 ${u(1)} ${u(1)} rgb(10 45 30 / 0.55)`,
                }}
              >
                PRINT
              </span>
            </button>

            {/* Personalized embossed SW. maker's mark */}
            <span
              aria-hidden="true"
              className="absolute font-bold tracking-[-0.03em]"
              style={{
                left: u(34),
                top: u(176),
                fontSize: u(18),
                color: "#43403B",
                textShadow: `0 ${u(1)} 0 rgb(255 255 255 / 0.85)`,
              }}
            >
              {brandMark}
            </span>
          </div>

          {/* Serrated metallic tear bar */}
          <div
            className="absolute z-20"
            style={{
              left: u(PAPER_X - 22),
              width: u(PAPER_W + 44),
              top: u(SLOT_Y - 12),
              height: u(7),
              background: "linear-gradient(180deg, #F4F5F7, #A9ADB5 60%, #7C8089)",
              WebkitMask: ZIGZAG_TOP_SMALL,
              mask: ZIGZAG_TOP_SMALL,
              filter: `drop-shadow(0 ${u(1)} ${u(1)} rgb(0 0 0 / 0.28))`,
            }}
          />

          {/* Hint + Accessible Tear-Off Button */}
          <div
            className="absolute inset-x-0 flex flex-col items-center gap-2"
            style={{ top: u(636) }}
          >
            <p
              aria-live="polite"
              className="text-center font-medium text-[#77736C]"
              style={{ fontSize: "clamp(12px, calc(var(--u) * 13), 13.5px)" }}
            >
              {hint}
            </p>
            {strip.length > 0 && (
              <button
                type="button"
                onClick={() => tear(0, -850)}
                className="rounded-full border border-[#DDDCD5] bg-[#FBF9F5] px-3.5 py-1 text-xs font-semibold text-[#189660] shadow-xs transition-colors hover:border-[#189660] hover:bg-[#E1F3E9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#189660]"
              >
                Tear off
              </button>
            )}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

/* ---------------------------------------------------------------------------
 * The thermal souvenir paper
 * ------------------------------------------------------------------------- */

const ZIGZAG_TOP =
  "conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) 50% / calc(var(--u) * 12) 100%";
const ZIGZAG_TOP_SMALL =
  "conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) 50% / calc(var(--u) * 6) 100%";
const ZIGZAG_BOTTOM =
  "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / calc(var(--u) * 12) 100%";

function Row({ l, r, strong }: { l: string; r: string; strong?: boolean }) {
  return (
    <div
      className={cn("flex items-baseline justify-between gap-2", strong && "font-bold")}
      style={{ fontSize: u(strong ? 13 : 11.2) }}
    >
      <span>{l}</span>
      <span
        aria-hidden="true"
        className="flex-1 border-b border-dotted border-[#262624]/35"
      />
      <span className="shrink-0 tabular-nums">{r}</span>
    </div>
  );
}

function Rule() {
  return (
    <div
      className="border-t border-dashed border-[#262624]/45"
      style={{ margin: `${u(9)} 0` }}
    />
  );
}

function Strip({ strip, data }: { strip: ReceiptStripItem[]; data: SouvenirReceiptData }) {
  return (
    <div
      style={{ boxShadow: `0 ${u(10)} ${u(24)} ${u(-6)} rgb(23 20 18 / 0.25)` }}
    >
      {strip.map((r, i) => (
        <Segment key={r.id} receipt={r} first={i === 0} data={data} />
      ))}
    </div>
  );
}

function Segment({
  receipt,
  first,
  data,
}: {
  receipt: ReceiptStripItem;
  first: boolean;
  data: SouvenirReceiptData;
}) {
  const inner = useRef<HTMLDivElement | null>(null);
  const full = useMotionValue(0);

  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    full.set(el.offsetHeight);
    const ro = new ResizeObserver(() => full.set(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [full]);

  const height = useTransform(() => receipt.frac.get() * full.get());
  return (
    <motion.div className="relative overflow-hidden" style={{ height }}>
      <div ref={inner}>
        <Paper first={first} data={data} />
      </div>
    </motion.div>
  );
}

function Paper({ first, data }: { first?: boolean; data: SouvenirReceiptData }) {
  return (
    <div
      className="relative text-[#262624]"
      style={{
        fontFamily: "var(--font-mono), ui-monospace, SFMono-Regular, Menlo, monospace",
        padding: `${u(20)} ${u(20)} ${u(24)}`,
        lineHeight: 1.5,
        background:
          "linear-gradient(90deg, #F1EFEA 0%, #FDFCFA 6%, #FDFCFA 94%, #EDEBE5 100%)",
      }}
    >
      <div style={{ opacity: 0.92 }}>
        {/* Header with tiny hand-drawn heart */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-1.5">
            <span
              className="font-semibold tracking-[0.12em] uppercase text-[#59635B]"
              style={{ fontSize: u(9.5) }}
            >
              {data.eyebrow}
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 18 16"
              fill="none"
              style={{ width: u(12), height: u(11) }}
            >
              <path
                d="M9 14 C5 10.5 2 8 2 4.8 C2 2.8 3.6 1.5 5.4 1.5 C6.8 1.5 8.1 2.4 9 3.7 C9.9 2.4 11.2 1.5 12.6 1.5 C14.4 1.5 16 2.8 16 4.8 C16 8 13 10.5 9 14 Z"
                fill="#189660"
                fillOpacity="0.22"
                stroke="#262624"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="mt-1 flex items-center justify-center gap-1.5">
            <span
              className="font-bold tracking-[0.08em] uppercase"
              style={{ fontSize: u(19) }}
            >
              {data.title}
            </span>
            {/* Tiny smiling face doodle */}
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              style={{ width: u(15), height: u(15) }}
            >
              <circle cx="10" cy="10" r="8" stroke="#262624" strokeWidth="1.5" />
              <circle cx="7.4" cy="8.6" r="1" fill="#262624" />
              <circle cx="12.6" cy="8.6" r="1" fill="#262624" />
              <path
                d="M7 11.8 Q10 14.5 13 11.8"
                stroke="#189660"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div
            className="mt-0.5 tracking-[0.06em] uppercase text-[#59635B]"
            style={{ fontSize: u(9.2) }}
          >
            {data.attribution}
          </div>
        </div>

        <Rule />

        {/* Personal message */}
        <div
          className="text-center text-[#262624]"
          style={{ fontSize: u(11.2), lineHeight: 1.55 }}
        >
          {data.messageLines.map((line, i) => (
            <p key={i} className={i > 0 ? "mt-1.5" : undefined}>
              {line}
            </p>
          ))}
        </div>

        <Rule />

        {/* Playful receipt entries */}
        <div className="space-y-1">
          {data.rows.map((row) => (
            <Row key={row.label} l={row.label} r={row.value} />
          ))}
        </div>

        <Rule />

        {/* Playful Total */}
        <Row l={data.totalLabel} r={data.totalValue} strong />

        <Rule />

        {/* Closing note + tiny smiling star doodle */}
        <div className="flex flex-col items-center text-center">
          <span style={{ fontSize: u(10.5) }}>{data.closingLine}</span>
          <div className="mt-1 flex items-center justify-center gap-1.5">
            <span className="font-bold tracking-[0.06em]" style={{ fontSize: u(12.5) }}>
              {data.closingHighlight}
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              style={{ width: u(17), height: u(17) }}
            >
              <path
                d="M12 2 L14.8 8.3 L21.5 9.1 L16.5 13.7 L17.9 20.5 L12 17 L6.1 20.5 L7.5 13.7 L2.5 9.1 L9.2 8.3 Z"
                fill="#E9C46A"
                fillOpacity="0.65"
                stroke="#262624"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <circle cx="9.8" cy="11.5" r="0.9" fill="#262624" />
              <circle cx="14.2" cy="11.5" r="0.9" fill="#262624" />
              <path
                d="M10.2 13.8 Q12 15.2 13.8 13.8"
                stroke="#262624"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {first && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0"
          style={{
            height: u(22),
            background: "linear-gradient(180deg, rgb(0 0 0 / 0.06), transparent)",
          }}
        />
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Sound: WebAudio synth, muted by default, created only when enabled
 * ------------------------------------------------------------------------- */

let audio: AudioContext | null = null;
let master: GainNode | null = null;
let muted = true;

function getAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audio) {
    try {
      audio = new Ctx();
    } catch {
      return null;
    }
  }
  return audio;
}

function suspendAudio() {
  if (audio && audio.state === "running") {
    void audio.suspend().catch(() => {});
  }
}

const globalOut = (): GainNode | null => {
  const c = getAudio();
  if (!c) return null;
  if (!master) {
    master = c.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(c.destination);
  }
  return master;
};

const setMuted = (m: boolean) => {
  muted = m;
  if (master) master.gain.value = m ? 0 : 1;
};

function tone(
  freq: number,
  dur: number,
  o: { type?: OscillatorType; gain?: number; at?: number; to?: number } = {},
) {
  if (muted) return;
  const c = getAudio();
  const out = globalOut();
  if (!c || !out) return;
  try {
    const t = c.currentTime + (o.at ?? 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = o.type ?? "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.gain ?? 0.12, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch {
    // Ignore audio errors
  }
}

function noise(
  dur: number,
  o: {
    at?: number;
    gain?: number;
    freq?: number;
    type?: BiquadFilterType;
  } = {},
) {
  if (muted) return;
  const c = getAudio();
  const out = globalOut();
  if (!c || !out) return;
  try {
    const t = c.currentTime + (o.at ?? 0);
    const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = o.type ?? "lowpass";
    f.frequency.value = o.freq ?? 800;
    const g = c.createGain();
    g.gain.setValueAtTime(o.gain ?? 0.24, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(out);
    src.start(t);
  } catch {
    // Ignore audio errors
  }
}

const sfx = {
  unlock: () => {
    const c = getAudio();
    if (c && c.state === "suspended") {
      void c.resume().catch(() => {});
    }
  },
  button: () => {
    noise(0.02, { freq: 1300, type: "bandpass", gain: 0.45 });
    tone(230, 0.05, { gain: 0.06, to: 160 });
  },
  feed: (dur: number) => {
    if (muted) return () => {};
    const c = getAudio();
    const gOut = globalOut();
    if (!c || !gOut) return () => {};
    try {
      const t = c.currentTime;
      const out = c.createGain();
      out.gain.setValueAtTime(0.0001, t);
      out.gain.exponentialRampToValueAtTime(0.045, t + 0.06);
      out.gain.setValueAtTime(0.045, t + Math.max(0.07, dur - 0.1));
      out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      out.connect(gOut);

      const chop = c.createGain();
      chop.gain.value = 0.58;
      const lfo = c.createOscillator();
      lfo.type = "square";
      lfo.frequency.value = 34;
      const depth = c.createGain();
      depth.gain.value = 0.42;
      lfo.connect(depth).connect(chop.gain);
      chop.connect(out);

      const motor = c.createOscillator();
      motor.type = "sawtooth";
      motor.frequency.setValueAtTime(290, t);
      motor.frequency.linearRampToValueAtTime(320, t + dur);
      const body = c.createBiquadFilter();
      body.type = "bandpass";
      body.frequency.value = 1300;
      body.Q.value = 1.4;
      motor.connect(body).connect(chop);

      const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const hiss = c.createBufferSource();
      hiss.buffer = buf;
      const air = c.createBiquadFilter();
      air.type = "bandpass";
      air.frequency.value = 5200;
      air.Q.value = 0.8;
      const hissGain = c.createGain();
      hissGain.gain.value = 0.3;
      hiss.connect(air).connect(hissGain).connect(chop);

      for (const n of [lfo, motor, hiss]) {
        n.start(t);
        n.stop(t + dur + 0.05);
      }
      return () => {
        try {
          const now = c.currentTime;
          out.gain.cancelScheduledValues(now);
          out.gain.setValueAtTime(Math.max(out.gain.value, 0.0001), now);
          out.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        } catch {
          // Ignore
        }
      };
    } catch {
      return () => {};
    }
  },
  done: () => {
    tone(1568, 0.09, { gain: 0.025 });
    tone(2093, 0.14, { at: 0.08, gain: 0.02 });
  },
  rip: () => {
    for (let i = 0; i < 10; i++)
      noise(0.018 + Math.random() * 0.02, {
        at: i * 0.02 + Math.random() * 0.01,
        freq: 2200 + Math.random() * 3000,
        type: "highpass",
        gain: 0.2 + Math.random() * 0.22,
      });
  },
};
