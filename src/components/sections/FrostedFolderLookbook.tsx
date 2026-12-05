"use client";

import * as React from "react";
import { ScrapbookDoodles } from "@/components/sections/ScrapbookDoodles";

export type FolderSheet = {
  image: string;
  alt?: string;
  /** Achievement highlight (e.g. "1st Runner-Up · 118 Teams"). */
  code?: string;
  title: string;
  /** Short description shown on the print / expanded view. */
  detail?: string;
  category?: string;
  organizer?: string;
  objectPosition?: string;
};

export type FrostedFolderLookbookProps = {
  title?: string;
  subtitle?: string;
  line?: string;
  footer?: string;
  wordmark?: string;
  sheets: FolderSheet[];
  openLabel?: string;
  closeLabel?: string;
  tint?: string;
  paper?: string;
  background?: string;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

const ASPECT = 0.75;
const SPINE = 0.07;
const HINT_H = 34;
const PRINT_RATIO = 1.38;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

const PAPER = [
  { dx: 0.05, dy: -0.04, w: 0.9, h: 0.955, r: -1.6 },
  { dx: 0.062, dy: 0.004, w: 0.94, h: 0.93, r: 1.1 },
  { dx: 0.055, dy: 0.036, w: 0.86, h: 0.96, r: -0.5 },
];

const STACK = [
  { dx: -0.024, r: -2.4 },
  { dx: 0.022, r: 1.6 },
  { dx: -0.014, r: -1.0 },
  { dx: 0.018, r: 0.9 },
  { dx: -0.018, r: -1.8 },
  { dx: 0.012, r: 1.2 },
  { dx: -0.006, r: -0.5 },
];

const SPREAD_R = [-2.4, 1.4, -1.2, 2.2, -1.6, 1.1, -2.0];

function layoutFor(W: number, H: number, n: number) {
  const compact = W < 768;
  const tablet = W >= 768 && W < 1024;
  const g = compact ? 16 : tablet ? 32 : 48;
  const vp = compact ? 14 : 20;
  const cy = (H - vp - HINT_H) / 2;
  const areaH = Math.max(260, cy * 2 - vp * 2);

  const fh = Math.max(
    210,
    Math.round(
      compact
        ? Math.min(areaH * 0.84, (W - g * 2) / 1.02 / ASPECT, 380)
        : Math.min(areaH * 0.84, H * 0.70, (W / 2 - g) / 1.05 / ASPECT, 430),
    ),
  );
  const fw = Math.round(fh * ASPECT);
  const closed = { x: W / 2 - fw / 2, y: cy - fh / 2 };

  // Desktop: 4 in row 1, 3 in row 2 (centered). Tablet: 4+3 or 3+3+1.
  const cols = compact ? 2 : tablet ? 3 : 4;
  const rows = Math.ceil(Math.max(1, n) / cols);
  const gapX = compact ? 12 : Math.max(16, Math.round(W * 0.016));
  const gapY = compact ? 14 : Math.max(18, Math.round(H * 0.024));

  const maxCardWByWidth = Math.floor((W - g * 2 - gapX * (cols - 1)) / cols);
  const maxCardWByHeight = Math.floor((areaH - gapY * (rows - 1)) / rows / PRINT_RATIO);
  const pw = Math.max(130, Math.min(maxCardWByWidth, maxCardWByHeight, compact ? 210 : 248));
  const ph = Math.round(pw * PRINT_RATIO);

  const cards = [];
  for (let i = 0; i < n; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const inRow = Math.min(cols, n - r * cols);
    cards.push({
      x: W / 2 + (c - (inRow - 1) / 2) * (pw + gapX),
      y: cy + (r - (rows - 1) / 2) * (ph + gapY),
      r: compact ? SPREAD_R[i % SPREAD_R.length] * 0.45 : SPREAD_R[i % SPREAD_R.length],
    });
  }

  const bcW = fw * (compact ? 0.24 : 0.27);
  const jaw = { x: closed.x + fw - (bcW * 8) / 120, y: closed.y + fh * 0.415 };
  const hintTop = H - vp - HINT_H;
  const rest = compact
    ? { x: W / 2 + fw * 0.28, y: closed.y + fh + (hintTop - closed.y - fh) * 0.48, r: -16 }
    : { x: jaw.x + fw * 0.43 + bcW * 0.92, y: closed.y + fh * 0.96, r: 18 };
  const via = compact
    ? { x: jaw.x + bcW * 0.55, y: jaw.y + (rest.y - jaw.y) * 0.35 }
    : { x: jaw.x + (rest.x - jaw.x) * 0.85, y: jaw.y };

  return {
    W,
    H,
    compact,
    g,
    vp,
    cy,
    fw,
    fh,
    closed,
    pw,
    ph,
    cards,
    n,
    bcW,
    jaw,
    rest,
    via,
  };
}

type Layout = ReturnType<typeof layoutFor>;
type Motion = {
  cover: number;
  vc: number;
  clip: number;
  vk: number;
  prints: number[];
  vp: number[];
};

function restState(n: number, open: boolean): Motion {
  const v = open ? 1 : 0;
  return {
    cover: v,
    vc: 0,
    clip: v,
    vk: 0,
    prints: Array.from({ length: n }, () => v),
    vp: Array.from({ length: n }, () => 0),
  };
}

function step(S: Motion, open: boolean, ms: number) {
  const n = S.prints.length;
  let left = Math.min(ms, 80) / 1000;
  while (left > 1e-6) {
    const dt = Math.min(left, 0.008);
    left -= dt;

    const clipTo = open || S.cover > 0.02 ? 1 : 0;
    S.vk += ((clipTo - S.clip) * 120 - S.vk * 20) * dt;
    S.clip += S.vk * dt;

    let home = true;
    for (let i = 0; i < n; i++) if (S.prints[i] > 0.06) home = false;
    const coverTo = open
      ? S.clip > 0.38 || S.cover > 0.001
        ? 1.07
        : -0.07
      : home
        ? -0.07
        : 1.07;
    S.vc += ((coverTo - S.cover) * 26 - S.vc * 6.0) * dt;
    S.cover += S.vc * dt;
    if (S.cover > 1) {
      S.cover = 1;
      S.vc = S.vc > 0.3 ? -S.vc * 0.28 : 0;
    } else if (S.cover < 0) {
      S.cover = 0;
      S.vc = S.vc < -0.3 ? -S.vc * 0.22 : 0;
    }

    for (let i = 0; i < n; i++) {
      const p = S.prints[i];
      const to = open
        ? (S.cover > 0.54 && (i === n - 1 || S.prints[i + 1] > 0.18)) || p > 0.02
          ? 1
          : 0
        : i === 0 || S.prints[i - 1] < 0.82 || p < 0.98
          ? 0
          : 1;
      S.vp[i] += ((to - p) * 98 - S.vp[i] * 16.5) * dt;
      S.prints[i] = p + S.vp[i] * dt;
    }
  }

  const goal = open ? 1 : 0;
  let still =
    Math.abs(S.clip - goal) < 0.002 &&
    Math.abs(S.vk) < 0.02 &&
    S.cover === goal &&
    S.vc === 0;
  for (let i = 0; i < n; i++) {
    if (Math.abs(S.prints[i] - goal) > 0.002 || Math.abs(S.vp[i]) > 0.02) {
      still = false;
    }
  }
  if (still) {
    S.clip = goal;
    S.vk = 0;
    for (let i = 0; i < n; i++) {
      S.prints[i] = goal;
      S.vp[i] = 0;
    }
  }
  return still;
}

function pose(L: Layout, S: Motion, lift: number) {
  const angle = clamp01(S.cover) * 180;
  const cos = Math.cos((angle * Math.PI) / 180);
  const leftEdge = L.compact ? 0 : Math.min(0, SPINE * L.fw + (1 - SPINE) * L.fw * cos);
  const bx = L.W / 2 - (leftEdge + L.fw) / 2;
  const by = L.closed.y;

  const prints = [];
  for (let i = 0; i < L.n; i++) {
    const k = STACK[i % STACK.length];
    const p = S.prints[i];
    const pc = clamp01(p);
    const hx = bx + L.fw * (0.535 + k.dx);
    const hy =
      by +
      L.fh * (0.04 + (i % 4) * 0.012) +
      L.ph / 2 -
      lift * (1 - clamp01(S.cover * 6)) * (0.055 + 0.01 * (i % 4)) * L.fh;
    const c = L.cards[i];
    const swing = Math.max(-5, Math.min(5, S.vp[i] * 1.4)) * (c.x < hx ? 1 : -1);
    prints.push({
      x: hx + (c.x - hx) * p,
      y: hy + (c.y - hy) * p,
      r: k.r + (c.r - k.r) * p + swing * Math.sin(pc * Math.PI),
      p,
    });
  }

  const u = Math.max(0, Math.min(1.02, S.clip));
  const jx = (1 - u) * (1 - u) * L.jaw.x + 2 * (1 - u) * u * L.via.x + u * u * L.rest.x;
  const jy = (1 - u) * (1 - u) * L.jaw.y + 2 * (1 - u) * u * L.via.y + u * u * L.rest.y;

  return {
    bx,
    by,
    angle,
    front: angle < 90,
    flash: Math.sin((angle * Math.PI) / 180) * 0.16,
    clip: { x: jx, y: jy, r: L.rest.r * u },
    prints,
  };
}

const STYLE = `
.ffl-root {
  position: relative;
  overflow: hidden;
  width: 100%;
  background: var(--ffl-bg);
  color: #171412;
  -webkit-font-smoothing: antialiased;
  isolation: isolate;
}
.ffl-root img { max-width: none; }
.ffl-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(50% 44% at 50% 48%, rgba(43, 215, 142, 0.07), transparent 72%);
}
.ffl-rig {
  position: absolute;
  inset: 0;
  perspective: 1900px;
}
.ffl-shell {
  position: absolute;
  left: 0;
  top: 0;
  perspective: 2600px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.ffl-back {
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: 3px 12px 12px 3px;
  background: linear-gradient(180deg, #1E4434, #17382B 42%, #132D23 76%, #1B3E30);
  box-shadow:
    inset 0 0 0 1px rgba(43, 215, 142, 0.28),
    0 24px 48px -22px rgba(20, 35, 26, 0.36);
}
.ffl-tab {
  position: absolute;
  z-index: 1;
  left: 100%;
  top: 52%;
  width: 3.6%;
  height: 25%;
  margin-left: -1px;
  border-radius: 0 7px 7px 0;
  background: linear-gradient(180deg, #275843, #1B4232);
  box-shadow: inset -1px 0 0 rgba(43, 215, 142, 0.35);
}
.ffl-paper {
  position: absolute;
  z-index: 1;
  border-radius: 2px;
  background: linear-gradient(180deg, #FBF9F5, #EFE9DF);
  box-shadow: 0 0 0 1px rgba(23, 20, 18, 0.09), 0 6px 14px -8px rgba(20, 35, 26, 0.25);
}
.ffl-ruled:after {
  content: '';
  position: absolute;
  inset: 9% 11% 12%;
  background: repeating-linear-gradient(180deg, transparent 0 3.2%, rgba(23, 56, 43, 0.1) 3.2% 3.5%);
}
.ffl-sheet {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 2;
}
.ffl-in {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  padding: var(--ffl-m);
  background: var(--ffl-paper);
  border-radius: 4px;
  box-shadow:
    0 0 0 1px #D2D8D0,
    0 10px 24px -10px rgba(20, 35, 26, 0.24);
  transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 280ms ease;
}
.ffl-photo {
  position: relative;
  flex: 1 1 0;
  min-height: 0;
  overflow: hidden;
  border-radius: 2px;
  background: #E8E5DE;
}
.ffl-photo img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.ffl-cap {
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding-top: calc(var(--ffl-m) * 0.9);
  color: #171412;
  font-size: var(--ffl-c);
  line-height: 1.28;
}
.ffl-name {
  font-weight: 700;
  letter-spacing: -0.01em;
  color: #171412;
  transition: color 320ms cubic-bezier(0.22, 1, 0.36, 1);
}
.ffl-code {
  font-size: 0.8em;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: #167F53;
}
.ffl-det {
  font-size: 0.8em;
  line-height: 1.38;
  color: #59635B;
}
.ffl-open .ffl-sheet:hover .ffl-in {
  transform: translateY(-6px);
  box-shadow:
    0 0 0 1px #189660,
    0 20px 36px -14px rgba(20, 35, 26, 0.28);
}
.ffl-open .ffl-sheet:hover .ffl-name {
  color: #167F53;
}
.ffl-cover {
  position: absolute;
  z-index: 3;
  top: 0;
  bottom: 0;
  right: 0;
  border-radius: 2px 12px 12px 2px;
  background:
    linear-gradient(90deg, rgba(43, 215, 142, 0.16), transparent 10%, transparent 92%, rgba(43, 215, 142, 0.14)),
    linear-gradient(180deg, rgba(28, 66, 51, 0.86), rgba(20, 50, 38, 0.92) 22%, rgba(16, 40, 31, 0.95) 60%, rgba(22, 54, 41, 0.90));
  box-shadow:
    inset 0 0 0 1px rgba(43, 215, 142, 0.32),
    inset 0 0 32px rgba(43, 215, 142, 0.08);
}
.ffl-sheen {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background:
    linear-gradient(100deg, transparent 24%, rgba(251, 249, 245, var(--ffl-fl)) 50%, transparent 76%),
    radial-gradient(58% 44% at var(--ffl-lx) var(--ffl-ly), rgba(251, 249, 245, 0.14), rgba(251, 249, 245, 0.03) 48%, transparent 72%);
}
.ffl-face {
  position: absolute;
  inset: 0;
}
.ffl-head {
  position: absolute;
  left: 13.5%;
  right: 10%;
  top: 29%;
  display: grid;
  row-gap: 0.75em;
  font-family: var(--font-crayon), ui-sans-serif, sans-serif;
  font-size: var(--ffl-s);
  letter-spacing: 0.04em;
  line-height: 1.25;
  color: rgba(244, 242, 237, 0.86);
}
.ffl-title {
  margin: 0 0 0.1em;
  font-family: var(--font-crayon), ui-sans-serif, sans-serif;
  font-size: var(--ffl-t);
  font-weight: 400;
  letter-spacing: 0.02em;
  color: #FBF9F5;
}
.ffl-head p { margin: 0; }
.ffl-foot {
  position: absolute;
  left: 13.5%;
  right: 8%;
  bottom: 5%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6%;
}
.ffl-foot p {
  margin: 0;
  flex: none;
  text-transform: uppercase;
  font-size: var(--ffl-s);
  letter-spacing: 0.24em;
  line-height: 1;
  color: rgba(244, 242, 237, 0.78);
}
.ffl-mark {
  flex: 0 1 36%;
  min-width: 0;
  height: auto;
  display: block;
  overflow: visible;
}
.ffl-spine {
  position: absolute;
  z-index: 4;
  left: 0;
  top: 0;
  bottom: 0;
  border-radius: 3px 0 0 3px;
  pointer-events: none;
  background: linear-gradient(
    90deg,
    rgba(251, 249, 245, 0.92),
    rgba(218, 224, 220, 0.72) 32%,
    rgba(244, 242, 237, 0.82) 38%,
    rgba(186, 196, 190, 0.58) 66%,
    rgba(235, 238, 234, 0.68) 72%,
    rgba(160, 172, 166, 0.45)
  );
  box-shadow: inset 1px 0 0 rgba(255, 255, 255, 0.75);
}
.ffl-pclip {
  position: absolute;
  left: 5.6%;
  overflow: visible;
  pointer-events: none;
  filter: drop-shadow(0 2px 2px rgba(20, 35, 26, 0.32));
}
.ffl-bclip {
  position: absolute;
  z-index: 9;
  left: 0;
  top: 0;
  overflow: visible;
  pointer-events: none;
  filter: drop-shadow(0 5px 7px rgba(20, 35, 26, 0.32));
}
.ffl-hint {
  position: absolute;
  left: 0;
  right: 0;
  margin: 0 auto;
  width: max-content;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 18px;
  border: 1px solid #DDDCD5;
  background: #FBF9F5;
  cursor: pointer;
  color: #171412;
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  border-radius: 999px;
  transition: color 250ms ease, border-color 250ms ease, background-color 250ms ease;
}
.ffl-hint:hover {
  color: #167F53;
  border-color: #189660;
  background: #E1F3E9;
}
.ffl-hint:focus-visible {
  outline: 2px solid #189660;
  outline-offset: 3px;
}
@media (prefers-reduced-motion: reduce) {
  .ffl-in, .ffl-hint, .ffl-name { transition: none; }
  .ffl-open .ffl-sheet:hover .ffl-in { transform: none; }
}
`;

export function FrostedFolderLookbook({
  title = "Handle with care.",
  subtitle = "Little pieces of my journey.",
  line,
  footer = "07 Entries",
  wordmark = "SW",
  sheets,
  openLabel = "Open the memories",
  closeLabel = "Close the memories",
  tint = "#2BD78E",
  paper = "#FBF9F5",
  background = "#F4F2ED",
  defaultOpen = false,
  onOpenChange,
  className,
}: FrostedFolderLookbookProps) {
  const list = React.useMemo(() => sheets, [sheets]);
  const n = list.length;
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");

  const [open, setOpen] = React.useState(defaultOpen);
  const [selectedIdx, setSelectedIdx] = React.useState<number | null>(null);
  const [L, setL] = React.useState<Layout | null>(null);
  const [isStaticCompact, setIsStaticCompact] = React.useState(false);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const shellRef = React.useRef<HTMLDivElement | null>(null);
  const coverRef = React.useRef<HTMLDivElement | null>(null);
  const faceRef = React.useRef<HTMLDivElement | null>(null);
  const bclipRef = React.useRef<SVGSVGElement | null>(null);
  const sheetRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const gradRef = React.useRef<SVGLinearGradientElement | null>(null);

  const m = React.useRef({
    L: null as Layout | null,
    S: restState(n, defaultOpen),
    open: defaultOpen,
    raf: 0,
    last: 0,
    reduced: false,
    visible: true,
    mx: 0,
    my: 0,
    tx: 0,
    ty: 0,
    vx: 0,
    vy: 0,
    hover: 0,
    lift: 0,
    vl: 0,
  });

  const paint = React.useCallback(() => {
    const s = m.current;
    const lay = s.L;
    const shell = shellRef.current;
    const cover = coverRef.current;
    if (!lay || !shell || !cover) return;

    const P = pose(lay, s.S, s.lift);
    const amp = 9 - 7 * (P.angle / 180);
    shell.style.transformOrigin = `${(lay.W / 2 - P.bx).toFixed(1)}px ${(lay.cy - P.by).toFixed(1)}px`;
    shell.style.transform = `translate3d(${P.bx.toFixed(1)}px, ${P.by.toFixed(1)}px, 0) rotateX(${(-s.ty * amp).toFixed(2)}deg) rotateY(${(s.tx * amp).toFixed(2)}deg)`;
    shell.style.setProperty("--ffl-lx", `${(50 + s.tx * 38).toFixed(1)}%`);
    shell.style.setProperty("--ffl-ly", `${(38 + s.ty * 32).toFixed(1)}%`);
    shell.style.setProperty("--ffl-fl", P.flash.toFixed(3));
    cover.style.transform = `rotateY(${(-P.angle).toFixed(2)}deg)`;
    if (faceRef.current) faceRef.current.style.opacity = P.front ? "1" : "0";

    for (let i = 0; i < P.prints.length; i++) {
      const el = sheetRefs.current[i];
      if (!el) continue;
      const q = P.prints[i];
      const deep = (1 - clamp01(q.p)) * lay.fw * 0.007 * (1 + (i % 4) * 0.2);
      el.style.transform = `translate3d(${(q.x - lay.pw / 2 - P.bx - s.tx * deep).toFixed(1)}px, ${(q.y - lay.ph / 2 - P.by - s.ty * deep).toFixed(1)}px, 0) rotate(${q.r.toFixed(2)}deg)`;
      el.style.zIndex = P.front ? "2" : "6";
    }

    const bc = bclipRef.current;
    if (bc) {
      bc.style.transform = `translate3d(${(P.clip.x - lay.jaw.x - (P.bx - lay.closed.x)).toFixed(1)}px, ${(P.clip.y - lay.jaw.y).toFixed(1)}px, 0) rotate(${P.clip.r.toFixed(2)}deg)`;
    }
    if (gradRef.current) {
      gradRef.current.setAttribute(
        "gradientTransform",
        `rotate(${(18 + s.tx * 45 + s.ty * 20).toFixed(1)} .5 .5)`,
      );
    }
  }, []);

  const kick = React.useCallback(() => {
    const s = m.current;
    if (s.raf || !s.visible || document.hidden) return;
    s.last = 0;

    const tick = () => {
      if (!s.visible || document.hidden) {
        s.raf = 0;
        return;
      }
      const now = performance.now();
      const dt = s.last ? Math.min(80, now - s.last) : 16;
      s.last = now;
      let still = true;

      if (s.reduced) {
        s.S = restState(s.S.prints.length, s.open);
        s.tx = s.ty = s.vx = s.vy = s.lift = s.vl = 0;
      } else {
        still = step(s.S, s.open, dt);
        let left = dt / 1000;
        while (left > 1e-6) {
          const h = Math.min(left, 0.008);
          left -= h;
          s.vx += ((s.mx - s.tx) * 70 - s.vx * 11.5) * h;
          s.tx += s.vx * h;
          s.vy += ((s.my - s.ty) * 70 - s.vy * 11.5) * h;
          s.ty += s.vy * h;
          s.vl += ((s.hover - s.lift) * 150 - s.vl * 14) * h;
          s.lift += s.vl * h;
        }
        if (
          Math.abs(s.mx - s.tx) > 0.002 ||
          Math.abs(s.my - s.ty) > 0.002 ||
          Math.abs(s.vx) > 0.01 ||
          Math.abs(s.vy) > 0.01
        ) {
          still = false;
        }
        if (Math.abs(s.hover - s.lift) > 0.003 || Math.abs(s.vl) > 0.01) {
          still = false;
        }
      }

      paint();
      s.raf = still ? 0 : requestAnimationFrame(tick);
    };

    s.raf = requestAnimationFrame(tick);
  }, [paint]);

  React.useEffect(() => {
    const el = rootRef.current;
    const motionState = m.current;
    if (!el) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileMq = window.matchMedia("(max-width: 767px)");

    const syncMode = () => {
      motionState.reduced = mq.matches;
      setIsStaticCompact(mq.matches || mobileMq.matches);
      kick();
    };
    syncMode();

    const io = new IntersectionObserver(
      ([entry]) => {
        motionState.visible = entry.isIntersecting;
        if (entry.isIntersecting) kick();
        else if (motionState.raf) {
          cancelAnimationFrame(motionState.raf);
          motionState.raf = 0;
        }
      },
      { rootMargin: "150px" },
    );

    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      if (r.width < 10 || r.height < 10) return;
      const lay = layoutFor(r.width, r.height, n);
      motionState.L = lay;
      if (motionState.S.prints.length !== n) motionState.S = restState(n, motionState.open);
      setL(lay);
    });

    const onVisibility = () => {
      if (document.hidden && motionState.raf) {
        cancelAnimationFrame(motionState.raf);
        motionState.raf = 0;
      } else if (!document.hidden && motionState.visible) {
        kick();
      }
    };

    mq.addEventListener("change", syncMode);
    mobileMq.addEventListener("change", syncMode);
    document.addEventListener("visibilitychange", onVisibility);
    io.observe(el);
    ro.observe(el);

    return () => {
      io.disconnect();
      ro.disconnect();
      mq.removeEventListener("change", syncMode);
      mobileMq.removeEventListener("change", syncMode);
      document.removeEventListener("visibilitychange", onVisibility);
      cancelAnimationFrame(motionState.raf);
      motionState.raf = 0;
    };
  }, [n, kick]);

  React.useLayoutEffect(() => {
    paint();
  }, [L, paint]);

  const toggle = React.useCallback(
    (next?: boolean) => {
      const s = m.current;
      const to = next === undefined ? !s.open : next;
      if (to === s.open) return;
      s.open = to;
      if (to) s.hover = 0;
      else setSelectedIdx(null);
      setOpen(to);
      if (onOpenChange) onOpenChange(to);
      kick();
    },
    [kick, onOpenChange],
  );

  React.useEffect(() => {
    if (!open && selectedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedIdx !== null) setSelectedIdx(null);
        else toggle(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, selectedIdx, toggle]);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = m.current;
    if (e.pointerType !== "mouse" || s.reduced || isStaticCompact) return;
    const r = e.currentTarget.getBoundingClientRect();
    s.mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    s.my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    kick();
  };

  const onPointerLeave = () => {
    const s = m.current;
    s.mx = s.my = 0;
    s.hover = 0;
    kick();
  };

  const onHover = (v: number) => (e: React.PointerEvent) => {
    const s = m.current;
    if (e.pointerType !== "mouse" || s.reduced || isStaticCompact) return;
    s.hover = s.open ? 0 : v;
    kick();
  };

  const activeSheet = selectedIdx !== null ? list[selectedIdx] : null;

  /* Mobile (< 768px) or Reduced Motion: clean accessible folder trigger + full 7-card grid */
  if (isStaticCompact) {
    return (
      <div className={className} style={{ background }}>
        <div className="relative flex flex-col items-center gap-6 py-8">
          <ScrapbookDoodles open={open} />
          <button
            type="button"
            onClick={() => toggle()}
            aria-expanded={open}
            className="relative z-10 w-full max-w-[340px] rounded-xl border border-[#2BD78E]/35 bg-[#17382B] p-7 text-left text-[#FBF9F5] shadow-md transition-colors hover:border-[#2BD78E]"
          >
            <h3
              className="text-[28px] font-normal tracking-wide leading-tight"
              style={{ fontFamily: "var(--font-crayon), ui-sans-serif, sans-serif" }}
            >
              {title}
            </h3>
            {subtitle && (
              <p
                className="mt-2 text-[15px] text-[#F4F2ED]/85"
                style={{ fontFamily: "var(--font-crayon), ui-sans-serif, sans-serif" }}
              >
                {subtitle}
              </p>
            )}
            <div className="mt-7 flex items-center justify-between border-t border-[#F4F2ED]/15 pt-3 text-[11px] font-semibold uppercase tracking-[0.16em]">
              <span>{footer}</span>
              <span className="text-[#2BD78E]">{open ? closeLabel : openLabel}</span>
            </div>
          </button>

          {open && (
            <div className="grid w-full gap-5 sm:grid-cols-2">
              {list.map((sh, i) => (
                <article
                  key={i}
                  className="group flex flex-col overflow-hidden rounded-lg border border-[#D2D8D0] bg-[#FBF9F5] p-3.5 shadow-sm"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded bg-[#E8E5DE]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sh.image}
                      alt={sh.alt || sh.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                      style={{ objectPosition: sh.objectPosition ?? "center" }}
                    />
                  </div>
                  <div className="mt-3 flex flex-col gap-1">
                    {sh.code && (
                      <span className="text-xs font-semibold tracking-wide text-[#167F53]">
                        {sh.code}
                      </span>
                    )}
                    <h4 className="text-lg font-bold text-[#171412] transition-colors duration-300 group-hover:text-[#167F53]">
                      {sh.title}
                    </h4>
                    {sh.detail && (
                      <p className="text-sm leading-relaxed text-[#414A43]">{sh.detail}</p>
                    )}
                    {(sh.category || sh.organizer) && (
                      <p className="mt-1 text-xs font-medium text-[#59635B]">
                        {[sh.category, sh.organizer].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const fw = L ? L.fw : 0;
  const fh = L ? L.fh : 0;
  const pw = L ? L.pw : 0;
  const vars = {
    "--ffl-bg": background,
    "--ffl-tint": tint,
    "--ffl-paper": paper,
    "--ffl-t": `${(L ? Math.max(20, Math.min(34, fw * 0.105)) : 26).toFixed(2)}px`,
    "--ffl-s": `${(L ? Math.max(12, Math.min(17, fw * 0.052)) : 14).toFixed(2)}px`,
    "--ffl-c": `${(L ? Math.max(10.5, Math.min(13.5, pw * 0.056)) : 12).toFixed(2)}px`,
    "--ffl-m": `${L ? Math.max(8, Math.round(pw * 0.052)) : 10}px`,
    "--ffl-lx": "50%",
    "--ffl-ly": "38%",
    "--ffl-fl": "0",
  } as React.CSSProperties;

  const pcH = fh * 0.17;
  const bcW = L ? L.bcW : 0;

  return (
    <div className="relative w-full">
      <div
        ref={rootRef}
        className={`ffl-root${open ? " ffl-open" : ""}${className ? ` ${className}` : ""}`}
        style={{
          ...vars,
          height: open ? "clamp(640px, 82svh, 780px)" : "clamp(500px, 64svh, 560px)",
          transition: "height 320ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <style dangerouslySetInnerHTML={{ __html: STYLE }} />
        <div className="ffl-glow" aria-hidden="true" />
        <ScrapbookDoodles open={open} />
        <div className="ffl-rig" style={{ visibility: L ? "visible" : "hidden" }}>
          <div
            ref={shellRef}
            className="ffl-shell"
            style={{ width: fw, height: fh }}
            onClick={() => toggle()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggle();
              }
            }}
            role="button"
            tabIndex={0}
            aria-expanded={open}
            aria-label={open ? closeLabel : openLabel}
            onPointerEnter={onHover(1)}
            onPointerLeave={onHover(0)}
          >
            <div className="ffl-back" aria-hidden="true" />
            {L && !L.compact ? <div className="ffl-tab" aria-hidden="true" /> : null}
            {PAPER.map((k, i) => (
              <div
                key={i}
                className={`ffl-paper${i === PAPER.length - 1 ? " ffl-ruled" : ""}`}
                aria-hidden="true"
                style={{
                  left: `${((0.5 + k.dx - k.w / 2) * 100).toFixed(2)}%`,
                  top: `${((0.5 + k.dy - k.h / 2) * 100).toFixed(2)}%`,
                  width: `${(k.w * 100).toFixed(2)}%`,
                  height: `${(k.h * 100).toFixed(2)}%`,
                  transform: `rotate(${k.r}deg)`,
                }}
              />
            ))}

            {list.map((sh, i) => (
              <div
                key={i}
                ref={(el) => {
                  sheetRefs.current[i] = el;
                }}
                className="ffl-sheet"
                style={{ width: pw, height: L ? L.ph : 0 }}
                role="button"
                tabIndex={open ? 0 : -1}
                aria-label={`${sh.title}${sh.code ? ` — ${sh.code}` : ""}`}
                aria-hidden={!open}
                onClick={(e) => {
                  if (m.current.open) {
                    e.stopPropagation();
                    setSelectedIdx(i);
                  }
                }}
                onKeyDown={(e) => {
                  if (m.current.open && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedIdx(i);
                  }
                }}
              >
                <div className="ffl-in">
                  <div className="ffl-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sh.image}
                      alt={sh.alt || sh.title}
                      width={400}
                      height={300}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      style={{
                        maxWidth: "none",
                        objectPosition: sh.objectPosition ?? "center",
                      }}
                    />
                  </div>
                  <div className="ffl-cap">
                    <span className="ffl-name">{sh.title}</span>
                    {sh.code ? <span className="ffl-code">{sh.code}</span> : null}
                    {sh.detail ? (
                      <span className="ffl-det line-clamp-2">{sh.detail}</span>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}

            <div
              ref={coverRef}
              className="ffl-cover"
              style={{ left: `${SPINE * 100}%`, transformOrigin: "0 50%" }}
            >
              <div className="ffl-sheen" aria-hidden="true" />
              <div ref={faceRef} className="ffl-face">
                <div className="ffl-head">
                  <h3 className="ffl-title">{title}</h3>
                  {subtitle ? <p>{subtitle}</p> : null}
                  {line ? <p>{line}</p> : null}
                </div>
                <div className="ffl-foot">
                  {footer ? <p>{footer}</p> : <span />}
                  {wordmark ? (
                    <svg className="ffl-mark" viewBox="0 0 180 64" role="img" aria-label={wordmark}>
                      <defs>
                        <linearGradient id={`${uid}c`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0" stopColor="#FFFFFF" />
                          <stop offset="0.45" stopColor="#C8D0CC" />
                          <stop offset="0.58" stopColor="#F4F2ED" />
                          <stop offset="1" stopColor="#94A09A" />
                        </linearGradient>
                      </defs>
                      <text
                        x="90"
                        y="48"
                        textAnchor="middle"
                        fontWeight="800"
                        fontStyle="italic"
                        fontSize="44"
                        letterSpacing="2"
                        fill={`url(#${uid}c)`}
                      >
                        {wordmark}
                      </text>
                    </svg>
                  ) : null}
                </div>
                <svg
                  className="ffl-pclip"
                  viewBox="0 0 24 94"
                  width={pcH * (24 / 94)}
                  height={pcH}
                  style={{ top: -pcH * 0.13 }}
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient
                      ref={gradRef}
                      id={`${uid}p`}
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                      gradientTransform="rotate(18 .5 .5)"
                    >
                      <stop offset="0" stopColor="#8fa1a6" />
                      <stop offset=".3" stopColor="#f6fbfc" />
                      <stop offset=".5" stopColor="#7c8d92" />
                      <stop offset=".72" stopColor="#eef6f7" />
                      <stop offset="1" stopColor="#6d7d82" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M9 26V72a4.5 4.5 0 0 0 9 0V12a8 8 0 0 0-16 0V80a10 10 0 0 0 20 0V30"
                    fill="none"
                    stroke={`url(#${uid}p)`}
                    strokeWidth="2.1"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <div className="ffl-spine" style={{ width: `${SPINE * 100}%` }} aria-hidden="true" />

            <svg
              ref={bclipRef}
              className="ffl-bclip"
              viewBox="0 0 120 64"
              width={bcW}
              height={bcW * (64 / 120)}
              style={{
                marginLeft: fw - bcW * (104 / 120),
                marginTop: fh * 0.415 - bcW * (32 / 120),
                transformOrigin: "80% 50%",
              }}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={`${uid}w`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#f3f8f9" />
                  <stop offset=".5" stopColor="#8b9a9f" />
                  <stop offset="1" stopColor="#dfe9eb" />
                </linearGradient>
                <linearGradient id={`${uid}b`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#2c3134" />
                  <stop offset=".35" stopColor="#0c0e0f" />
                  <stop offset="1" stopColor="#1b1f21" />
                </linearGradient>
                <clipPath id={`${uid}k`}>
                  <path d="M76 5h30a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H76z" />
                </clipPath>
              </defs>
              <path
                d="M80 15C60 19 46 27 31 23.5a9 9 0 1 0 0 17C46 37 60 45 80 49"
                fill="none"
                stroke={`url(#${uid}w)`}
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path d="M76 5h30a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H76z" fill={`url(#${uid}b)`} />
              <path d="M76 5v54" stroke="#3b4246" strokeWidth="1.4" />
            </svg>
          </div>
        </div>

        <button
          type="button"
          className="ffl-hint"
          style={{ bottom: L ? L.vp : 18, height: HINT_H }}
          aria-expanded={open}
          onClick={() => toggle()}
        >
          {open ? closeLabel : openLabel}
        </button>
      </div>

      {/* Accessible detail dialog when clicking/tapping an opened photograph */}
      {activeSheet && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeSheet.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171412]/55 p-4"
          onClick={() => setSelectedIdx(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-xl border border-[#D2D8D0] bg-[#FBF9F5] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#E8E5DE]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeSheet.image}
                alt={activeSheet.alt || activeSheet.title}
                className="h-full w-full object-cover"
                style={{ objectPosition: activeSheet.objectPosition ?? "center" }}
              />
            </div>
            <div className="mt-4">
              {activeSheet.code && (
                <p className="text-xs font-semibold uppercase tracking-wider text-[#167F53]">
                  {activeSheet.code}
                </p>
              )}
              <h3 className="mt-1 text-xl font-bold text-[#171412]">{activeSheet.title}</h3>
              {activeSheet.detail && (
                <p className="mt-2 text-sm leading-relaxed text-[#414A43]">
                  {activeSheet.detail}
                </p>
              )}
              {(activeSheet.category || activeSheet.organizer) && (
                <p className="mt-3 text-xs font-medium text-[#59635B]">
                  {[activeSheet.category, activeSheet.organizer].filter(Boolean).join(" · ")}
                </p>
              )}
              <button
                type="button"
                onClick={() => setSelectedIdx(null)}
                className="mt-4 inline-flex items-center rounded-full border border-[#DDDCD5] bg-[#F4F2ED] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#171412] transition-colors hover:border-[#189660] hover:bg-[#E1F3E9] hover:text-[#167F53]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FrostedFolderLookbook;
