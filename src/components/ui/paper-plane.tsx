"use client";

import * as React from "react";
import { Mail, X } from "lucide-react";
import { cn } from "@/lib/utils";

/* ──────────────────────────────────────────────────────────────────────────
   Paper Plane — a contact form that folds itself into a plane and flies.

   The form is a letter. Write it, hit send, and the sheet — with your
   words on it — folds into a paper plane in real 3D: corners to the
   centre, again, in half, wings down. Every crease is a true fold of the
   mesh, so flaps show the blank back of the paper and the layers stack
   like real paper. Then it banks, winds up, and flies off the page with
   a dotted trail, and a confirmation card appears where the letter was.

   WebGL2 for the plane, 2D canvas for the letter texture and trail.
   Falls back to a simple transition without WebGL or with reduced motion.
   No external dependencies.
   ────────────────────────────────────────────────────────────────────────── */

export type PaperPlaneData = { name: string; email: string; message: string };
export type EmailMethod = "gmail" | "mailto";

export type PaperPlaneProps = {
  /** Who the letter is addressed to */
  to?: string;
  /** Default message shown on the folded paper when the visitor leaves the letter blank */
  defaultMessage?: string;
  /** Synchronous handler called directly on Gmail / Default Mail selection */
  onLaunchEmail?: (method: EmailMethod, data: PaperPlaneData) => void;
  /** Copy recipient email and prepared message to clipboard */
  onCopyFallback?: (data: PaperPlaneData) => Promise<boolean> | boolean;
  /** Headline on the confirmation card */
  sentTitle?: string;
  /** Supporting message on the confirmation card */
  sentDescription?: string;
  placeholder?: string;
  /** Accent colour for the stamp, ruling highlights, and focus rings */
  accent?: string;
  /** Align the letter slot to the left on desktop instead of centering */
  alignLeft?: boolean;
  watermark?: boolean;
  watermarkHref?: string;
  className?: string;
  style?: React.CSSProperties;
};

/* ── watermark (optional, disabled by default in portfolio) ────────────── */

const MOUSE_PX = [
  ".2222......2222.",
  "224422....224422",
  "244442....244442",
  "2244223333224422",
  ".22233333333222.",
  "..333333333333..",
  ".33305333305333.",
  ".33300333300333.",
  "1133333443333311",
  ".33333333333333.",
  "1133331331333311",
  "..333331133333..",
  "...3333333333...",
];
const MOUSE_COL = ["#141320", "#8e88a8", "#cfcbe3", "#ecebf7", "#ff8cc0", "#ffffff"];

function MouseLogo({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={(size * 13) / 16} viewBox="0 0 16 13" shapeRendering="crispEdges" aria-hidden>
      {MOUSE_PX.flatMap((row, y) =>
        row.split("").map((c, x) =>
          c === "." ? null : <rect key={x + "-" + y} x={x} y={y} width="1.02" height="1.02" fill={MOUSE_COL[+c]} />,
        ),
      )}
    </svg>
  );
}

function Watermark({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Made with MouseUI"
      className="pp-wm group flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 no-underline outline-none transition-[padding,box-shadow] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:pr-2 focus-visible:ring-2"
    >
      <span
        className="grid h-7 w-7 place-items-center rounded-full transition-transform duration-500 group-hover:rotate-[-8deg]"
        style={{ background: "linear-gradient(140deg,#3a1f4a,#0d0b16)" }}
      >
        <MouseLogo />
      </span>
      <span className="text-[13px] font-semibold tracking-[-0.02em]">
        Mouse<span style={{ color: "#c86bff" }}>UI</span>
      </span>
    </a>
  );
}

/* ── tiny vector + matrix kit ──────────────────────────────────────────── */

type V3 = number[];
type M4 = Float32Array;

function rotAbout(p: V3, a: V3, u: V3, th: number): V3 {
  const vx = p[0] - a[0],
    vy = p[1] - a[1],
    vz = p[2] - a[2];
  const c = Math.cos(th),
    s = Math.sin(th);
  const cx = u[1] * vz - u[2] * vy,
    cy = u[2] * vx - u[0] * vz,
    cz = u[0] * vy - u[1] * vx;
  const d = (u[0] * vx + u[1] * vy + u[2] * vz) * (1 - c);
  return [a[0] + vx * c + cx * s + u[0] * d, a[1] + vy * c + cy * s + u[1] * d, a[2] + vz * c + cz * s + u[2] * d];
}

function m4(): M4 {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}
function mul(a: M4, b: M4): M4 {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
  return o;
}
function tr(x: number, y: number, z: number): M4 {
  const m = m4();
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
}
function rx(t: number): M4 {
  const m = m4(),
    c = Math.cos(t),
    s = Math.sin(t);
  m[5] = c;
  m[6] = s;
  m[9] = -s;
  m[10] = c;
  return m;
}
function ry(t: number): M4 {
  const m = m4(),
    c = Math.cos(t),
    s = Math.sin(t);
  m[0] = c;
  m[2] = -s;
  m[8] = s;
  m[10] = c;
  return m;
}
function rz(t: number): M4 {
  const m = m4(),
    c = Math.cos(t),
    s = Math.sin(t);
  m[0] = c;
  m[1] = s;
  m[4] = -s;
  m[5] = c;
  return m;
}
function sc(k: number): M4 {
  const m = m4();
  m[0] = m[5] = m[10] = k;
  return m;
}
function persp(fov: number, asp: number, n: number, f: number): M4 {
  const m = new Float32Array(16);
  const t = 1 / Math.tan(fov / 2);
  m[0] = t / asp;
  m[5] = t;
  m[10] = (f + n) / (n - f);
  m[11] = -1;
  m[14] = (2 * f * n) / (n - f);
  return m;
}
function xf(m: M4, p: V3): V3 {
  const x = p[0],
    y = p[1],
    z = p[2];
  const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [
    (m[0] * x + m[4] * y + m[8] * z + m[12]) / w,
    (m[1] * x + m[5] * y + m[9] * z + m[13]) / w,
    (m[2] * x + m[6] * y + m[10] * z + m[14]) / w,
  ];
}

/* ── the fold model ────────────────────────────────────────────────────── */

type Vert = { u: number; v: number; st: V3[] };
type Rot = { side: (p: V3) => boolean; axisA: V3; axisU: V3; th: number; lift: number; dist: (p: V3) => number };
type Stage = { rots: Rot[] };

function buildPlane(W: number, H: number) {
  const hw = W / 2,
    hh = H / 2;
  const verts = [] as Vert[];
  let tris = [] as number[][];
  const GX = 4,
    GY = 5;
  for (let j = 0; j <= GY; j++)
    for (let i = 0; i <= GX; i++) {
      const x = -hw + (W * i) / GX,
        y = -hh + (H * j) / GY;
      verts.push({ u: i / GX, v: j / GY, st: [[x, y, 0]] });
    }
  for (let j = 0; j < GY; j++)
    for (let i = 0; i < GX; i++) {
      const a = j * (GX + 1) + i,
        b = a + 1,
        c = a + GX + 2,
        d = a + GX + 1;
      tris.push([a, b, c], [a, c, d]);
    }

  let edgeCache = {} as Record<string, number>;

  const split = (ls: number, a: number[], d: number[]) => {
    edgeCache = {};
    const sd = (i: number) => {
      const p = verts[i].st[ls];
      return d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0]);
    };
    const mid = (i: number, j: number) => {
      const key = i < j ? i + "-" + j : j + "-" + i;
      const hit = edgeCache[key];
      if (hit !== undefined) return hit;
      const si = sd(i),
        sj = sd(j);
      const t = si / (si - sj);
      const A = verts[i],
        B = verts[j];
      const st = A.st.map((p, k) => [
        p[0] + (B.st[k][0] - p[0]) * t,
        p[1] + (B.st[k][1] - p[1]) * t,
        p[2] + (B.st[k][2] - p[2]) * t,
      ]);
      verts.push({ u: A.u + (B.u - A.u) * t, v: A.v + (B.v - A.v) * t, st });
      edgeCache[key] = verts.length - 1;
      return verts.length - 1;
    };
    const out = [] as number[][];
    const eps = 0.01;
    for (const t of tris) {
      const s = t.map(sd);
      if (s.every((x) => x >= -eps) || s.every((x) => x <= eps)) {
        out.push(t);
        continue;
      }
      const pos = [] as number[],
        neg = [] as number[];
      for (let k = 0; k < 3; k++) {
        const i = t[k],
          j = t[(k + 1) % 3];
        const si = s[k],
          sj = s[(k + 1) % 3];
        if (si >= -eps) pos.push(i);
        if (si <= eps) neg.push(i);
        if ((si > eps && sj < -eps) || (si < -eps && sj > eps)) {
          const m = mid(i, j);
          pos.push(m);
          neg.push(m);
        }
      }
      for (const poly of [pos, neg])
        for (let k = 1; k < poly.length - 1; k++) out.push([poly[0], poly[k], poly[k + 1]]);
    }
    tris = out;
  };

  const sideFn = (ls: number, a: number[], d: number[], probe: number[]) => {
    const sgn = Math.sign(d[0] * (probe[1] - a[1]) - d[1] * (probe[0] - a[0]));
    return {
      side: (p: V3) => sgn * (d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0])) > 0.01,
      dist: (p: V3) => Math.abs(d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0])),
      ls,
    };
  };

  const norm = (x: number, y: number) => {
    const l = Math.hypot(x, y);
    return [x / l, y / l];
  };

  const stages = [] as Stage[];
  const sideStage = [] as number[][];

  const signFor = (a: V3, u: V3, probe: V3, wantUp: boolean) => {
    const r = rotAbout(probe, a, u, Math.PI / 2);
    return (r[2] > probe[2]) === wantUp ? 1 : -1;
  };

  const addStage = (
    defs: {
      ls: number;
      a: number[];
      d: number[];
      probe: number[];
      th: number;
      lift: number;
      axis?: (st: number) => { A: V3; U: V3 };
      up: boolean;
    }[],
  ) => {
    const k = stages.length;
    for (const df of defs) split(df.ls, df.a, df.d);
    const rots = [] as Rot[];
    const lsList = [] as number[];
    for (const df of defs) {
      const sf = sideFn(df.ls, df.a, df.d, df.probe);
      const ax = df.axis ? df.axis(k) : { A: [df.a[0], df.a[1], 0], U: [df.d[0], df.d[1], 0] };
      const probe3: V3 = [df.probe[0], df.probe[1], 0];
      const sgn = signFor(ax.A, ax.U, df.axis ? rotAbout(probe3, [0, 0, 0], [0, 1, 0], 0) : probe3, df.up);
      rots.push({ side: sf.side, dist: sf.dist, axisA: ax.A, axisU: ax.U, th: df.th * sgn, lift: df.lift });
      lsList.push(df.ls);
    }
    stages.push({ rots });
    sideStage.push(lsList);
    for (const vt of verts) {
      const prev = vt.st[k];
      let next = prev;
      for (let r = 0; r < rots.length; r++) {
        const R = rots[r];
        const sp = vt.st[lsList[r]];
        if (R.side(sp)) {
          next = rotAbout(prev, R.axisA, R.axisU, R.th);
          if (R.lift) next = [next[0], next[1], next[2] + R.lift * Math.min(1, R.dist(sp) / 18)];
          break;
        }
      }
      vt.st[k + 1] = next;
    }
  };

  const L1 = norm(-hw, -hw);
  const R1 = norm(hw, -hw);
  addStage([
    { ls: 0, a: [0, hh], d: L1, probe: [-hw, hh], th: Math.PI, lift: 1.4, up: true },
    { ls: 0, a: [0, hh], d: R1, probe: [hw, hh], th: Math.PI, lift: 1.4, up: true },
  ]);
  const b = Math.tan(Math.PI / 8);
  addStage([
    { ls: 1, a: [0, hh], d: norm(-b, -1), probe: [-hw, -hh * 0.2], th: Math.PI, lift: 3.2, up: true },
    { ls: 1, a: [0, hh], d: norm(b, -1), probe: [hw, -hh * 0.2], th: Math.PI, lift: 3.2, up: true },
  ]);
  const keel = (80 * Math.PI) / 180;
  addStage([
    { ls: 2, a: [0, 0], d: [0, 1], probe: [-hw, 0], th: keel, lift: 0, up: true },
    { ls: 2, a: [0, 0], d: [0, -1], probe: [hw, 0], th: keel, lift: 0, up: true },
  ]);
  const dk = Math.max(14, W * 0.1);
  const s3 = stages[2];
  const hingeL = rotAbout([-dk, 0, 0], s3.rots[0].axisA, s3.rots[0].axisU, s3.rots[0].th);
  const hingeR = rotAbout([dk, 0, 0], s3.rots[1].axisA, s3.rots[1].axisU, s3.rots[1].th);
  const wingTh = keel;
  addStage([
    { ls: 2, a: [-dk, 0], d: [0, 1], probe: [-hw, 0], th: wingTh, lift: 0, axis: () => ({ A: hingeL, U: [0, 1, 0] }), up: false },
    { ls: 2, a: [dk, 0], d: [0, -1], probe: [hw, 0], th: wingTh, lift: 0, axis: () => ({ A: hingeR, U: [0, 1, 0] }), up: false },
  ]);
  for (let r = 0; r < 2; r++) {
    const R = stages[3].rots[r];
    const tip = rotAbout(r === 0 ? [-hw, 0, 0] : [hw, 0, 0], s3.rots[r].axisA, s3.rots[r].axisU, s3.rots[r].th);
    const a1 = rotAbout(tip, R.axisA, R.axisU, R.th);
    const a2 = rotAbout(tip, R.axisA, R.axisU, -R.th);
    if (Math.abs(a2[2] - R.axisA[2]) < Math.abs(a1[2] - R.axisA[2])) {
      R.th = -R.th;
    }
  }
  for (const vt of verts) {
    const prev = vt.st[3];
    let next = prev;
    for (let r = 0; r < 2; r++) {
      const R = stages[3].rots[r];
      if (R.side(vt.st[2])) {
        next = rotAbout(prev, R.axisA, R.axisU, R.th);
        break;
      }
    }
    vt.st[4] = next;
  }

  const idx = new Uint16Array(tris.flat());
  const uv = new Float32Array(verts.length * 2);
  verts.forEach((v, i) => {
    uv[i * 2] = v.u;
    uv[i * 2 + 1] = v.v;
  });

  const pose = (s: number, t: number, out: Float32Array) => {
    for (let i = 0; i < verts.length; i++) {
      const vt = verts[i];
      let p = vt.st[s];
      if (s < 4 && t > 0) {
        const st = stages[s];
        const ls = sideStage[s];
        for (let r = 0; r < st.rots.length; r++) {
          const R = st.rots[r];
          const sp = vt.st[ls[r]];
          if (R.side(sp)) {
            p = rotAbout(p, R.axisA, R.axisU, R.th * t);
            if (R.lift) p = [p[0], p[1], p[2] + R.lift * t * Math.min(1, R.dist(sp) / 18)];
            break;
          }
        }
      }
      out[i * 3] = p[0];
      out[i * 3 + 1] = p[1];
      out[i * 3 + 2] = p[2];
    }
    return out;
  };

  return { count: verts.length, idx, uv, pose, nose: [0, hh, 0] as V3 };
}

/* ── letter texture ────────────────────────────────────────────────────── */

function wrap(c: CanvasRenderingContext2D, text: string, maxW: number) {
  const out = [] as string[];
  for (const para of text.split("\n")) {
    let line = "";
    for (const w of para.split(/\s+/)) {
      const t = line ? line + " " + w : w;
      if (c.measureText(t).width > maxW && line) {
        out.push(line);
        line = w;
      } else line = t;
    }
    out.push(line);
  }
  return out;
}

function drawLetter(
  cv: HTMLCanvasElement,
  W: number,
  H: number,
  dpr: number,
  d: PaperPlaneData,
  to: string,
  accent: string,
  fonts: { hand: string; sans: string; mono: string },
) {
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  const c = cv.getContext("2d");
  if (!c) return;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);

  /* Warm cream paper surface matching --color-surface (#FBF9F5) */
  c.fillStyle = "#FBF9F5";
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < (W * H) / 22; i++) {
    c.fillStyle = Math.random() < 0.5 ? "rgba(120,100,70,.045)" : "rgba(255,255,255,.55)";
    c.fillRect(Math.random() * W, Math.random() * H, 1, 1);
  }

  /* Portfolio green ruling lines */
  const pad = W * 0.09;
  c.strokeStyle = "rgba(24,150,96,.15)";
  c.lineWidth = 1;
  for (let y = H * 0.3; y < H - pad * 0.8; y += 30) {
    c.beginPath();
    c.moveTo(pad, y);
    c.lineTo(W - pad, y);
    c.stroke();
  }

  /* Air Mail stamp in portfolio green */
  const sw = W * 0.16,
    sh = sw * 1.2,
    sx = W - pad - sw,
    sy = pad * 0.8;
  c.fillStyle = "#FBF9F5";
  c.fillRect(sx - 3, sy - 3, sw + 6, sh + 6);
  c.fillStyle = accent;
  c.fillRect(sx, sy, sw, sh);
  c.fillStyle = "rgba(251,249,245,.94)";
  c.beginPath();
  const cx = sx + sw / 2,
    cy = sy + sh * 0.46,
    k = sw * 0.28;
  c.moveTo(cx - k, cy + k * 0.2);
  c.lineTo(cx + k, cy - k * 0.6);
  c.lineTo(cx - k * 0.1, cy + k * 0.7);
  c.closePath();
  c.fill();
  c.font = `600 ${sw * 0.13}px ${fonts.sans}`;
  c.textAlign = "center";
  c.fillText("AIR MAIL", cx, sy + sh * 0.88);

  /* Recipient & date metadata */
  c.textAlign = "left";
  c.fillStyle = "rgba(23,20,18,.52)";
  c.font = `500 ${Math.max(10, W * 0.025)}px ${fonts.mono}`;
  c.fillText("TO · " + to.toUpperCase(), pad, pad * 1.1);
  c.fillText(
    new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toUpperCase(),
    pad,
    pad * 1.1 + W * 0.04,
  );

  /* Greeting & message in handwritten portfolio crayon font */
  c.fillStyle = "#171412";
  c.font = `400 ${W * 0.062}px ${fonts.hand}`;
  c.fillText("Hi " + to + ",", pad, H * 0.3 - 8);
  c.font = `400 ${W * 0.052}px ${fonts.hand}`;
  const lines = wrap(c, d.message || "…", W - pad * 2);
  lines.slice(0, Math.floor((H * 0.5) / 30)).forEach((l, i) => c.fillText(l, pad, H * 0.3 + 30 * (i + 1) - 8));

  c.font = `400 ${W * 0.055}px ${fonts.hand}`;
  c.textAlign = "right";
  c.fillText("— " + (d.name || "a friend"), W - pad, H - pad * 1.25);
  c.font = `500 ${Math.max(10, W * 0.025)}px ${fonts.mono}`;
  c.fillStyle = "rgba(23,20,18,.52)";
  c.fillText(d.email, W - pad, H - pad * 0.7);
}

/* ── the flight ────────────────────────────────────────────────────────── */

const VS = `#version 300 es
in vec3 p; in vec2 uv; uniform mat4 mv; uniform mat4 pr; out vec2 vUv; out vec3 vP;
void main(){ vUv = uv; vec4 w = mv * vec4(p,1.); vP = w.xyz; gl_Position = pr * w; }`;
const FS = `#version 300 es
precision highp float; in vec2 vUv; in vec3 vP; uniform sampler2D tx; uniform float fade; out vec4 o;
void main(){
  vec3 n = normalize(cross(dFdx(vP), dFdy(vP)));
  vec3 L = normalize(vec3(-.55,.35,.76));
  float d = abs(dot(n, L));
  float sh = .62 + .42 * d + .05 * pow(d, 30.);
  vec3 c = gl_FrontFacing ? texture(tx, vUv).rgb : vec3(.957,.949,.929);
  o = vec4(c * sh, fade);
}`;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

function fly(rect: DOMRect, tex: HTMLCanvasElement, onDone: () => void) {
  const vw = window.innerWidth,
    vh = window.innerHeight;
  const rawDpr = window.devicePixelRatio || 1;
  const dpr = vw < 768 ? Math.min(1.5, rawDpr) : Math.min(2, rawDpr);
  const wrapEl = document.createElement("div");
  wrapEl.style.cssText = "position:fixed;inset:0;z-index:2147483000;pointer-events:none;overflow:hidden";
  const cv = document.createElement("canvas");
  cv.width = Math.round(vw * dpr);
  cv.height = Math.round(vh * dpr);
  cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  const trail = document.createElement("canvas");
  trail.width = cv.width;
  trail.height = cv.height;
  trail.style.cssText = cv.style.cssText;
  wrapEl.appendChild(trail);
  wrapEl.appendChild(cv);
  document.body.appendChild(wrapEl);

  const gl = cv.getContext("webgl2", { antialias: true, premultipliedAlpha: false, alpha: true });
  if (!gl) {
    wrapEl.remove();
    onDone();
    return () => {};
  }

  const compileShader = (type: number, src: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vs = compileShader(gl.VERTEX_SHADER, VS);
  const fs = compileShader(gl.FRAGMENT_SHADER, FS);
  const pg = gl.createProgram();
  if (!vs || !fs || !pg) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    if (pg) gl.deleteProgram(pg);
    wrapEl.remove();
    onDone();
    return () => {};
  }

  gl.attachShader(pg, vs);
  gl.attachShader(pg, fs);
  gl.linkProgram(pg);
  if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.deleteProgram(pg);
    wrapEl.remove();
    onDone();
    return () => {};
  }
  gl.useProgram(pg);

  const W = rect.width,
    H = rect.height;
  const P = buildPlane(W, H);
  const pos = new Float32Array(P.count * 3);
  const pb = gl.createBuffer();
  const ub = gl.createBuffer();
  const ib = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, ub);
  gl.bufferData(gl.ARRAY_BUFFER, P.uv, gl.STATIC_DRAW);
  const aUv = gl.getAttribLocation(pg, "uv");
  gl.enableVertexAttribArray(aUv);
  gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, pb);
  gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
  const aP = gl.getAttribLocation(pg, "p");
  gl.enableVertexAttribArray(aP);
  gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, P.idx, gl.STATIC_DRAW);

  const texObj = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texObj);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tex);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const fov = (30 * Math.PI) / 180;
  const D = vh / 2 / Math.tan(fov / 2);
  const pr = persp(fov, vw / vh, 20, D * 6);
  const view = tr(0, 0, -D);
  const uMv = gl.getUniformLocation(pg, "mv");
  const uPr = gl.getUniformLocation(pg, "pr");
  const uFade = gl.getUniformLocation(pg, "fade");
  gl.uniformMatrix4fv(uPr, false, pr);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.viewport(0, 0, cv.width, cv.height);

  const cx0 = rect.left + W / 2 - vw / 2;
  const cy0 = vh / 2 - (rect.top + H / 2);
  const tc = trail.getContext("2d");
  const pts = [] as number[][];

  const T = {
    f1: [0.15, 0.75],
    f2: [0.8, 1.35],
    f3: [1.4, 1.9],
    f4: [1.95, 2.35],
    tilt: [1.2, 2.3],
    launch: [2.55, 3.75],
  };
  const span = (r: number[], s: number) => clamp01((s - r[0]) / (r[1] - r[0]));
  const t0 = performance.now();
  let raf = 0;
  let done = false;
  let cleaned = false;

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    cancelAnimationFrame(raf);
    gl.deleteBuffer(pb);
    gl.deleteBuffer(ub);
    gl.deleteBuffer(ib);
    gl.deleteTexture(texObj);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.deleteProgram(pg);
    wrapEl.remove();
  };

  const frame = (now: number) => {
    if (cleaned) return;
    const s = (now - t0) / 1000;
    let stage = 0,
      prog = 0;
    if (s >= T.f4[0]) {
      stage = 3;
      prog = ease(span(T.f4, s));
    } else if (s >= T.f3[0]) {
      stage = 2;
      prog = ease(span(T.f3, s));
    } else if (s >= T.f2[0]) {
      stage = 1;
      prog = ease(span(T.f2, s));
    } else {
      stage = 0;
      prog = ease(span(T.f1, s));
    }
    if (prog >= 1 && stage < 3) {
      stage++;
      prog = 0;
    }
    if (stage === 3 && prog >= 1) {
      stage = 4;
      prog = 0;
    }
    P.pose(stage, prog, pos);
    gl.bindBuffer(gl.ARRAY_BUFFER, pb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);

    const tl = ease(span(T.tilt, s));
    const ln = span(T.launch, s);
    const pitch = (-58 * Math.PI) / 180 * tl;
    const yaw = (vw < 640 ? -28 : -38) * (Math.PI / 180) * tl;
    const roll = Math.sin(s * 7) * 0.16 * ln * (1 - ln) * 4 - (6 * Math.PI) / 180 * tl;
    const k = 1 - 0.12 * tl;
    const lift = -H * 0.22 * tl;
    const travel = vw < 640 ? Math.max(vw, vh) * 1.8 : Math.max(vw, vh) * 2.4;
    const dist =
      ln < 0.14
        ? -50 * Math.sin((ln / 0.14) * Math.PI * 0.5)
        : -50 + Math.pow((ln - 0.14) / 0.86, 2.2) * travel;
    const rot = mul(rz(yaw), mul(rx(pitch), ry(roll)));
    const dir = xf(rot, [0, 1, 0]);
    const base = tr(cx0 + dir[0] * dist, cy0 + dir[1] * dist, dir[2] * dist);
    const model = mul(base, mul(rot, mul(sc(k), tr(0, lift / k, 0))));
    const mv = mul(view, model);
    gl.uniformMatrix4fv(uMv, false, mv);
    gl.uniform1f(uFade, 1 - clamp01((ln - 0.85) / 0.15));
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, P.idx.length, gl.UNSIGNED_SHORT, 0);

    if (tc) {
      if (ln > 0.12) {
        const tail = xf(mul(pr, mv), [0, -H * 0.35, 0]);
        pts.push([(tail[0] * 0.5 + 0.5) * trail.width, (0.5 - tail[1] * 0.5) * trail.height]);
      }
      tc.clearRect(0, 0, trail.width, trail.height);
      {
        const c = xf(mul(pr, mv), [0, H * 0.05, 0]);
        const px = (c[0] * 0.5 + 0.5) * trail.width;
        const py = (0.5 - c[1] * 0.5) * trail.height;
        const up = tl * 0.6 + ln * 2;
        const r = (W * 0.32 * (1 - 0.35 * tl) + up * 40) * dpr;
        const a = 0.2 * (1 - clamp01(ln * 1.6)) * clamp01(s / 0.3);
        if (a > 0.003) {
          const ox = (18 + up * 60) * dpr,
            oy = (26 + up * 80) * dpr;
          const g = tc.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, r);
          g.addColorStop(0, `rgba(23,20,18,${a.toFixed(3)})`);
          g.addColorStop(1, "rgba(23,20,18,0)");
          tc.fillStyle = g;
          tc.beginPath();
          tc.ellipse(px + ox, py + oy, r, r * 0.62, -0.5, 0, Math.PI * 2);
          tc.fill();
        }
      }
      if (pts.length > 1) {
        tc.lineWidth = 2.2 * dpr;
        tc.setLineDash([2 * dpr, 9 * dpr]);
        tc.lineCap = "round";
        tc.strokeStyle = `rgba(24,150,96,${(0.62 * (1 - clamp01((s - T.launch[1] + 0.1) / 0.8))).toFixed(3)})`;
        tc.beginPath();
        tc.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) tc.lineTo(pts[i][0], pts[i][1]);
        tc.stroke();
      }
    }

    if (s > T.launch[0] + 0.9 && !done) {
      done = true;
      onDone();
    }
    if (s < T.launch[1] + 0.9) raf = requestAnimationFrame(frame);
    else cleanup();
  };

  raf = requestAnimationFrame(frame);
  return cleanup;
}

/* ── component ─────────────────────────────────────────────────────────── */

type Phase = "write" | "folding" | "sent";

const MAX_NAME_LEN = 100;
const MAX_EMAIL_LEN = 254;
const MAX_MSG_LEN = 3000;

export function PaperPlane({
  to = "Sameer",
  defaultMessage = "I came across your portfolio and would love to connect with you. Looking forward to having a conversation and exploring potential opportunities to collaborate.",
  onLaunchEmail,
  onCopyFallback,
  sentTitle = "Ready for takeoff!",
  sentDescription = "Your letter is ready in your email app. Just hit Send, and it'll find its way to me.",
  placeholder = "A hello, an idea, an opportunity... I'm all ears.",
  accent = "#189660",
  alignLeft = false,
  watermark = false,
  watermarkHref = "https://mouseui.21st.dev",
  className,
  style,
}: PaperPlaneProps) {
  const sc2 = "pp" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const [phase, setPhase] = React.useState<Phase>("write");
  const [chooserOpen, setChooserOpen] = React.useState(false);
  const [lastMethod, setLastMethod] = React.useState<EmailMethod>("gmail");
  const [data, setData] = React.useState<PaperPlaneData>({ name: "", email: "", message: "" });
  const [err, setErr] = React.useState("");
  const [copied, setCopied] = React.useState(false);
  const [shake, setShake] = React.useState(0);
  const [todayLabel, setTodayLabel] = React.useState("");
  const cardRef = React.useRef<HTMLFormElement | null>(null);
  const dearRef = React.useRef<HTMLParagraphElement | null>(null);
  const gmailBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const stop = React.useRef<null | (() => void)>(null);

  React.useEffect(() => {
    setTodayLabel(
      new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toUpperCase(),
    );
    return () => stop.current?.();
  }, []);

  React.useEffect(() => {
    if (!chooserOpen) return;
    const focusTimer = window.setTimeout(() => gmailBtnRef.current?.focus(), 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setChooserOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [chooserOpen]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase === "folding") return;

    const clean: PaperPlaneData = {
      name: data.name.trim().slice(0, MAX_NAME_LEN),
      email: data.email.trim().slice(0, MAX_EMAIL_LEN),
      message: data.message.trim().slice(0, MAX_MSG_LEN),
    };

    if (clean.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean.email)) {
      setErr("Add a valid email so the reply can find you.");
      setShake((s) => s + 1);
      return;
    }

    setErr("");
    setCopied(false);
    setData(clean);
    setChooserOpen(true);
  };

  const launchWithMethod = (method: EmailMethod) => {
    setChooserOpen(false);
    setLastMethod(method);

    // Launch Gmail / default mail app synchronously inside the user's click gesture
    onLaunchEmail?.(method, data);

    const card = cardRef.current;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!card || reduced) {
      setPhase("sent");
      return;
    }

    const rect = card.getBoundingClientRect();
    const tex = document.createElement("canvas");
    const handFont = dearRef.current
      ? getComputedStyle(dearRef.current).fontFamily
      : 'var(--font-crayon), "Segoe Print", cursive';
    const sansFont = getComputedStyle(card).fontFamily || "ui-sans-serif, system-ui, sans-serif";
    const monoFont = "var(--font-mono), ui-monospace, SFMono-Regular, Menlo, monospace";
    const dpr =
      window.innerWidth < 768
        ? Math.min(1.5, window.devicePixelRatio || 1)
        : Math.min(2, window.devicePixelRatio || 1);

    const paperData: PaperPlaneData = {
      ...data,
      message: data.message || defaultMessage,
    };

    drawLetter(tex, rect.width, rect.height, dpr, paperData, to, accent, {
      hand: handFont,
      sans: sansFont,
      mono: monoFont,
    });
    setPhase("folding");
    stop.current = fly(rect, tex, () => setPhase("sent"));
  };

  const reset = () => {
    setCopied(false);
    setErr("");
    setData({ name: data.name, email: data.email, message: "" });
    setPhase("write");
  };

  const handleCopy = async () => {
    if (!onCopyFallback) return;
    const ok = await onCopyFallback(data);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const css = `
.${sc2}{--ac:${accent};font-family:var(--font-manrope),ui-sans-serif,system-ui,sans-serif;container-type:inline-size}
.${sc2} .pp-slot{position:relative;width:100%;max-width:430px;margin:${alignLeft ? "0 auto" : "0 auto"};aspect-ratio:430/548}
@media (min-width:1024px){.${sc2} .pp-slot{margin:${alignLeft ? "0" : "0 auto"}}}
.${sc2} .pp-paper{position:absolute;inset:0;display:flex;flex-direction:column;padding:9% 9% 7%;background:#FBF9F5;color:#171412;border:1px solid #DDDCD5;border-radius:4px;box-shadow:0 1px 0 rgba(23,20,18,.04),0 22px 46px -26px rgba(23,20,18,.32),0 2px 8px rgba(23,20,18,.06);
  background-image:repeating-linear-gradient(transparent 0 29px,rgba(24,150,96,.14) 29px 30px);background-position:0 calc(30% - 9px);background-size:100% 100%}
.${sc2} .pp-paper[data-hide]{visibility:hidden}
.${sc2} .pp-paper[data-shake]{animation:${sc2}sh .45s cubic-bezier(.3,1.6,.5,1)}
@keyframes ${sc2}sh{20%{transform:translateX(-8px) rotate(-.6deg)}50%{transform:translateX(7px) rotate(.5deg)}80%{transform:translateX(-3px)}}
.${sc2} .pp-meta{font-family:var(--font-mono),ui-monospace,monospace;font-size:clamp(9px,2.5cqw,11px);letter-spacing:.06em;color:rgba(23,20,18,.5);line-height:1.6}
.${sc2} .pp-stamp{position:absolute;right:9%;top:6.5%;width:16%;aspect-ratio:1/1.2;background:var(--ac);outline:3px solid #FBF9F5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6%;color:#FBF9F5;font-size:clamp(7px,2cqw,9px);font-weight:600;letter-spacing:.06em;box-shadow:0 2px 6px rgba(23,20,18,.12);transform:rotate(3deg)}
.${sc2} .pp-stamp svg{width:46%}
.${sc2} .pp-dear{margin-top:auto;margin-bottom:0;font-family:var(--font-crayon),"Segoe Print",cursive;font-weight:400;font-size:clamp(22px,6.2cqw,28px);line-height:30px;color:#171412}
.${sc2} .pp-msg{all:unset;display:block;width:100%;flex:1;min-height:0;margin-top:0;font-family:var(--font-crayon),"Segoe Print",cursive;font-weight:400;font-size:clamp(18px,5.1cqw,23px);line-height:30px;color:#171412;resize:none;white-space:pre-wrap;overflow:auto}
.${sc2} .pp-msg::placeholder{color:rgba(23,20,18,.34)}
.${sc2} .pp-row{display:flex;gap:10px;margin-top:10px}
.${sc2} .pp-in{all:unset;box-sizing:border-box;flex:1;min-width:0;height:38px;border-bottom:1.5px dashed rgba(23,20,18,.24);font-size:16px;color:#171412;padding:0 2px;transition:border-color .2s}
@media (min-width:640px){.${sc2} .pp-in{font-size:14px;height:36px}}
.${sc2} .pp-in::placeholder{color:rgba(23,20,18,.4)}
.${sc2} .pp-in:focus{border-bottom-color:var(--ac)}
.${sc2} .pp-msg:focus-visible{outline:none}
.${sc2} .pp-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px}
.${sc2} .pp-err{font-size:12.5px;font-weight:500;color:#B42318;line-height:1.35;min-height:1em}
@container (max-width:360px){.${sc2} .pp-slot{aspect-ratio:auto;min-height:490px}.${sc2} .pp-row{flex-direction:column;gap:8px}}
.${sc2} .pp-send{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 18px 0 16px;border-radius:999px;background:#171412;color:#FBF9F5;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;box-shadow:0 8px 18px -10px rgba(23,20,18,.55);transition:transform .25s cubic-bezier(.3,1.6,.5,1),background-color .2s}
.${sc2} .pp-send:hover:not(:disabled){transform:translateY(-2px);background:var(--ac)}
.${sc2} .pp-send:hover:not(:disabled) svg{transform:translate(3px,-3px) rotate(-6deg)}
.${sc2} .pp-send:disabled{opacity:.65;cursor:not-allowed}
.${sc2} .pp-send svg{width:17px;height:17px;transition:transform .35s cubic-bezier(.3,1.6,.5,1)}
.${sc2} .pp-send:focus-visible{outline:2px solid var(--ac);outline-offset:3px}
.${sc2} .pp-sent{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;padding:10%;border-radius:18px;background:#E1F3E9;color:#171412;border:1.5px solid rgba(24,150,96,.28);box-shadow:0 16px 36px -24px rgba(23,20,18,.22);animation:${sc2}in .55s cubic-bezier(.2,.9,.2,1) both}
@keyframes ${sc2}in{from{opacity:0;transform:scale(.95) translateY(8px)}}
.${sc2} .pp-sent h3{margin:0;font-family:var(--font-crayon),"Segoe Print",cursive;font-weight:400;font-size:clamp(28px,8cqw,38px);line-height:1.05;color:#171412}
.${sc2} .pp-sent p{margin:0;font-size:14px;line-height:1.55;color:rgba(23,20,18,.78);max-width:30ch}
.${sc2} .pp-dots{display:flex;gap:6px}
.${sc2} .pp-dots i{width:6px;height:6px;border-radius:50%;background:var(--ac);opacity:.3;animation:${sc2}dot 1.4s ease-in-out infinite}
.${sc2} .pp-dots i:nth-child(2){animation-delay:.15s}.${sc2} .pp-dots i:nth-child(3){animation-delay:.3s}
@keyframes ${sc2}dot{40%{opacity:1;transform:translateY(-3px)}}
.${sc2} .pp-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;margin-top:6px}
.${sc2} .pp-primary{all:unset;box-sizing:border-box;cursor:pointer;font-size:13.5px;font-weight:600;padding:9px 18px;border-radius:99px;background:#189660;color:#FBF9F5;transition:background-color .2s,transform .2s}
.${sc2} .pp-primary:hover{background:#147A4E;transform:translateY(-1px)}
.${sc2} .pp-again{all:unset;box-sizing:border-box;cursor:pointer;font-size:13.5px;font-weight:600;padding:9px 16px;border-radius:99px;border:1.5px solid rgba(23,20,18,.35);color:#171412;transition:border-color .2s,background-color .2s}
.${sc2} .pp-again:hover{border-color:#189660;background:rgba(251,249,245,.7)}
.${sc2} .pp-copy{all:unset;box-sizing:border-box;cursor:pointer;font-size:12px;font-weight:500;color:#147A4E;text-decoration:underline;text-underline-offset:3px;padding:4px 6px}
.${sc2} .pp-copy:hover{color:#171412}
.${sc2} .pp-primary:focus-visible,.${sc2} .pp-again:focus-visible,.${sc2} .pp-copy:focus-visible{outline:2px solid var(--ac);outline-offset:3px}
.${sc2} .pp-wm{background:rgba(251,249,245,.8);color:#171412;border-color:rgba(23,20,18,.1)}
@media (prefers-reduced-motion:reduce){.${sc2} .pp-paper,.${sc2} .pp-sent,.${sc2} .pp-dots i,.${sc2} .pp-send,.${sc2} .pp-send svg{animation:none;transition:none}}
`;

  return (
    <div className={cn(sc2, "w-full", className)} style={style}>
      <style>{css}</style>
      <div className="pp-slot">
        {phase !== "sent" ? (
          <form
            ref={cardRef}
            key={shake}
            className="pp-paper"
            data-hide={phase === "folding" ? "" : undefined}
            data-shake={shake ? "" : undefined}
            onSubmit={send}
            aria-label={`Letter to ${to}`}
            noValidate
          >
            <div className="pp-meta">
              TO · {to.toUpperCase()}
              <br />
              {todayLabel}
            </div>
            <div className="pp-stamp" aria-hidden>
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M2 12.5L22 4l-6.5 17-4-7.5z" />
              </svg>
              AIR MAIL
            </div>
            <p ref={dearRef} className="pp-dear" style={{ marginTop: "calc(30% - 70px)" }}>
              Hi {to},
            </p>
            <textarea
              className="pp-msg"
              aria-label="Your message"
              placeholder={placeholder}
              maxLength={MAX_MSG_LEN}
              value={data.message}
              onChange={(e) => setData({ ...data, message: e.target.value })}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                  e.preventDefault();
                  cardRef.current?.requestSubmit();
                }
              }}
            />
            <div className="pp-row">
              <input
                className="pp-in"
                aria-label="Your name"
                placeholder="Your name"
                maxLength={MAX_NAME_LEN}
                value={data.name}
                onChange={(e) => setData({ ...data, name: e.target.value })}
                autoComplete="name"
              />
              <input
                className="pp-in"
                type="email"
                aria-label="Your email"
                placeholder="Your email"
                maxLength={MAX_EMAIL_LEN}
                value={data.email}
                onChange={(e) => setData({ ...data, email: e.target.value })}
                autoComplete="email"
              />
            </div>
            <div className="pp-foot">
              <span className="pp-err" role="alert">
                {err}
              </span>
              <button
                type="submit"
                className="pp-send"
                disabled={phase === "folding"}
              >
                Fold &amp; send
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
                  <path d="M2.5 11.5L21 3.5l-6 17-3.6-6.8z" />
                  <path d="M11.4 13.7L21 3.5" />
                </svg>
              </button>
            </div>
          </form>
        ) : (
          <div className="pp-sent" role="status" aria-live="polite">
            <div className="pp-dots" aria-hidden>
              <i />
              <i />
              <i />
            </div>
            <h3>{sentTitle}</h3>
            <p>{sentDescription}</p>
            <div className="pp-actions">
              {onLaunchEmail && (
                <button type="button" className="pp-primary" onClick={() => onLaunchEmail(lastMethod, data)}>
                  Open email again
                </button>
              )}
              <button type="button" className="pp-again" onClick={reset}>
                Write another
              </button>
            </div>
            {onCopyFallback && (
              <button type="button" className="pp-copy" onClick={handleCopy}>
                {copied ? "Copied email & message!" : "Copy email & message"}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Email Application Selection Popup */}
      {chooserOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171412]/40 p-4"
          onClick={() => setChooserOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="email-chooser-title"
            className="w-full max-w-[380px] rounded-2xl border border-[#DDDCD5] bg-[#FBF9F5] p-6 text-[#171412] shadow-[0_20px_50px_-18px_rgba(23,20,18,0.28)] animate-[fadeIn_180ms_ease-out]"
            style={{ fontFamily: "var(--font-manrope), ui-sans-serif, sans-serif" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="email-chooser-title"
                  className="text-lg font-semibold tracking-tight text-[#171412]"
                >
                  How should your little note fly?
                </h3>
                <p className="mt-1 text-sm text-[#77736C]">
                  Choose where you&apos;d like to send your letter from.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChooserOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-[#77736C] transition-colors hover:bg-[#EFE9DF] hover:text-[#171412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#189660]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                ref={gmailBtnRef}
                type="button"
                onClick={() => launchWithMethod("gmail")}
                className="flex w-full items-center gap-3.5 rounded-xl border border-[#DDDCD5] bg-[#F4F2ED]/70 px-4 py-3.5 text-left transition-[border-color,background-color,transform] duration-150 hover:-translate-y-0.5 hover:border-[#189660]/55 hover:bg-[#E1F3E9]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#189660]"
              >
                {/* Recognizable Gmail M logo */}
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DDDCD5] bg-[#FBF9F5]">
                  <svg width="20" height="16" viewBox="0 0 24 18" fill="none" aria-hidden="true">
                    <path d="M2 16V4.5l10 7.2 10-7.2V16H17.5V9.2L12 13.1 6.5 9.2V16H2z" fill="#EA4335" />
                    <path d="M2 4.5C2 3.1 3.6 2.3 4.7 3.1L6.5 4.4V9.2L2 5.9V4.5z" fill="#4285F4" />
                    <path d="M22 4.5C22 3.1 20.4 2.3 19.3 3.1L17.5 4.4V9.2L22 5.9V4.5z" fill="#34A853" />
                    <path d="M2 5.9V16h4.5V9.2L2 5.9z" fill="#4285F4" />
                    <path d="M22 5.9V16h-4.5V9.2L22 5.9z" fill="#34A853" />
                  </svg>
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#171412]">
                    Continue with Gmail
                  </span>
                  <span className="block text-xs text-[#77736C]">
                    Opens Gmail compose in a new tab
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => launchWithMethod("mailto")}
                className="flex w-full items-center gap-3.5 rounded-xl border border-[#DDDCD5] bg-[#F4F2ED]/70 px-4 py-3.5 text-left transition-[border-color,background-color,transform] duration-150 hover:-translate-y-0.5 hover:border-[#189660]/55 hover:bg-[#E1F3E9]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#189660]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DDDCD5] bg-[#FBF9F5] text-[#189660]">
                  <Mail className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#171412]">
                    Open default mail app
                  </span>
                  <span className="block text-xs text-[#77736C]">
                    Uses your device&apos;s mail application
                  </span>
                </div>
              </button>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setChooserOpen(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#77736C] transition-colors hover:bg-[#EFE9DF] hover:text-[#171412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#189660]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {watermark && (
        <div className="mt-6 flex justify-center">
          <Watermark href={watermarkHref} />
        </div>
      )}
    </div>
  );
}

export default PaperPlane;
