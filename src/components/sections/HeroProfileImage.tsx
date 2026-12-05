"use client";

import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect, useCallback } from "react";
import { portfolioData } from "@/data/portfolio";
import Bb8Toggle from "@/components/ui/bb8-toggle";

/* ─── Constants ───────────────────────────────────────────────── */
const FRONT_IMAGE_SOURCES = ["/profile.png", "/images/profile.png"] as const;
const REVEAL_IMAGE_SOURCES = [
  "/rider.png",
  "/images/after.png",
  "/images/rider.png",
] as const;

/** Reveal trail lifetime in ms (matches Pink Rider 1100ms reference within 900–1200ms target) */
const STAMP_LIFETIME_MS = 1100;
const MAX_DPR = 2;

/* ─── Types ───────────────────────────────────────────────────── */
interface BrushLobe {
  dx: number;
  dy: number;
  r: number;
}

interface BrushStamp {
  x: number;
  y: number;
  t: number;
  lobes: BrushLobe[];
}

interface Point {
  x: number;
  y: number;
}

/* ─── Image Loader with Fallback & Checkerboard Matting ───────── */
function isCheckerboardCandidate(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max - min <= 16 && min >= 182;
}

/**
 * Converts an HTMLImageElement into an offscreen canvas.
 * If the image already has native transparency, preserves it directly.
 * If the image has a baked-in RGB transparency checkerboard pattern,
 * removes exterior and interior arm/hand gap checkerboard regions cleanly
 * with 1px edge decontamination so no checkerboard pattern is ever rendered.
 */
function preparePortraitSurface(img: HTMLImageElement): HTMLCanvasElement {
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  const surface = document.createElement("canvas");
  surface.width = width;
  surface.height = height;

  const sctx = surface.getContext("2d", { willReadFrequently: true });
  if (!sctx || width === 0 || height === 0) return surface;

  sctx.drawImage(img, 0, 0, width, height);

  let imageData: ImageData;
  try {
    imageData = sctx.getImageData(0, 0, width, height);
  } catch {
    return surface;
  }

  const rgba = imageData.data;
  const total = width * height;

  // Check if top corners already have native alpha transparency
  const topLeftAlpha = rgba[3];
  const topRightAlpha = rgba[(width - 1) * 4 + 3];
  if (topLeftAlpha < 250 || topRightAlpha < 250) {
    return surface;
  }

  // Check if top corners have baked-in checkerboard pixels
  const hasBakedCheckerboard =
    isCheckerboardCandidate(rgba[0], rgba[1], rgba[2]) ||
    isCheckerboardCandidate(
      rgba[(width - 1) * 4],
      rgba[(width - 1) * 4 + 1],
      rgba[(width - 1) * 4 + 2],
    );

  if (!hasBakedCheckerboard) {
    return surface;
  }

  const bg = new Uint8Array(total);
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);

  const runBfs = (startIdx: number, markDirectly: boolean) => {
    let head = 0;
    let tail = 0;
    queue[tail++] = startIdx;
    visited[startIdx] = 1;
    let minY = height;
    let touchesBottom = false;

    while (head < tail) {
      const curr = queue[head++];
      const cx = curr % width;
      const cy = (curr - cx) / width;

      if (cy < minY) minY = cy;
      if (cy === height - 1) touchesBottom = true;

      if (cx > 0) {
        const n = curr - 1;
        if (
          !visited[n] &&
          isCheckerboardCandidate(rgba[n * 4], rgba[n * 4 + 1], rgba[n * 4 + 2])
        ) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
      if (cx < width - 1) {
        const n = curr + 1;
        if (
          !visited[n] &&
          isCheckerboardCandidate(rgba[n * 4], rgba[n * 4 + 1], rgba[n * 4 + 2])
        ) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
      if (cy > 0) {
        const n = curr - width;
        if (
          !visited[n] &&
          isCheckerboardCandidate(rgba[n * 4], rgba[n * 4 + 1], rgba[n * 4 + 2])
        ) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
      if (cy < height - 1) {
        const n = curr + width;
        if (
          !visited[n] &&
          isCheckerboardCandidate(rgba[n * 4], rgba[n * 4 + 1], rgba[n * 4 + 2])
        ) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
    }

    if (
      markDirectly ||
      (tail >= 140 && tail <= 10000 && minY >= 680 && !touchesBottom)
    ) {
      for (let i = 0; i < tail; i++) {
        bg[queue[i]] = 1;
      }
    }
  };

  // Seed flood-fill from top, left, and right borders
  for (let x = 0; x < width; x++) {
    if (
      !visited[x] &&
      isCheckerboardCandidate(rgba[x * 4], rgba[x * 4 + 1], rgba[x * 4 + 2])
    ) {
      runBfs(x, true);
    }
  }
  const safeSideHeight = Math.max(1, height - 40);
  for (let y = 0; y < safeSideHeight; y++) {
    const left = y * width;
    if (
      !visited[left] &&
      isCheckerboardCandidate(
        rgba[left * 4],
        rgba[left * 4 + 1],
        rgba[left * 4 + 2],
      )
    ) {
      runBfs(left, true);
    }
    const right = y * width + (width - 1);
    if (
      !visited[right] &&
      isCheckerboardCandidate(
        rgba[right * 4],
        rgba[right * 4 + 1],
        rgba[right * 4 + 2],
      )
    ) {
      runBfs(right, true);
    }
  }

  // Also clear enclosed arm-torso and hand checkerboard gaps
  const gapStartY = Math.floor(height * 0.65);
  const gapEndY = Math.floor(height * 0.99);
  const gapMarginX = Math.floor(width * 0.12);
  for (let y = gapStartY; y < gapEndY; y += 3) {
    for (let x = gapMarginX; x < width - gapMarginX; x += 3) {
      const idx = y * width + x;
      if (
        !visited[idx] &&
        isCheckerboardCandidate(
          rgba[idx * 4],
          rgba[idx * 4 + 1],
          rgba[idx * 4 + 2],
        )
      ) {
        runBfs(idx, false);
      }
    }
  }

  // Apply transparency and 1px edge decontamination / anti-aliasing
  for (let i = 0; i < total; i++) {
    if (bg[i]) {
      rgba[i * 4 + 3] = 0;
    }
  }

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      if (bg[i]) continue;

      const touchesBg =
        bg[i - 1] === 1 ||
        bg[i + 1] === 1 ||
        bg[i - width] === 1 ||
        bg[i + width] === 1;

      if (!touchesBg) continue;

      const idx = i * 4;
      const r = rgba[idx];
      const g = rgba[idx + 1];
      const b = rgba[idx + 2];
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      // Decontaminate light neutral checkerboard fringe along hair/helmet/suit edges
      if (sat <= 32 && lum >= 135) {
        const factor = Math.max(0, Math.min(1, (215 - lum) / 80));
        rgba[idx] = Math.round(r * 0.55);
        rgba[idx + 1] = Math.round(g * 0.58);
        rgba[idx + 2] = Math.round(b * 0.55);
        rgba[idx + 3] = Math.round(factor * 175);
      } else {
        rgba[idx + 3] = 225;
      }
    }
  }

  sctx.putImageData(imageData, 0, 0);
  return surface;
}

function loadImageWithFallback(sources: readonly string[]): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    let index = 0;

    const tryNext = () => {
      if (index >= sources.length) {
        reject(new Error(`Failed to load image from sources: ${sources.join(", ")}`));
        return;
      }
      const src = sources[index++];
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => {
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          resolve(img);
        } else {
          tryNext();
        }
      };
      img.onerror = () => {
        tryNext();
      };
      img.src = src;
    };

    tryNext();
  });
}

/**
 * Draws the full-height editorial portrait into the target canvas.
 * Both `/profile.png` and `/rider.png` are 479x1024 cutouts where:
 * - Top 27.5% (y = 0..281) is empty headroom above the helmet (y=308) and hair (y=336)
 * - Visible subject spans y = 308..1023 and x = 30..475 (subject center x ≈ 51.8% width)
 * Cropping the empty top headroom (`sy = ih * 0.275`, `sh = ih * 0.725`) and anchoring
 * the subject flush to the bottom edge (`dy = targetH - dh`) makes the figure fill the
 * vertical height of the right-side hero column while keeping both layers 100% aligned.
 */
function drawEditorialPortrait(
  targetCtx: CanvasRenderingContext2D,
  surface: HTMLCanvasElement,
  targetW: number,
  targetH: number,
) {
  const iw = surface.width;
  const ih = surface.height;
  if (!iw || !ih || !targetW || !targetH) return;

  const sy = ih * 0.275;
  const sh = ih - sy;
  const sx = 0;
  const sw = iw;

  const scale = Math.min(targetW / sw, targetH / sh);
  const dw = sw * scale;
  const dh = sh * scale;

  // Center the visible subject horizontally and anchor to the bottom edge
  const subjectCenterRatioX = 0.518;
  const dx = targetW * 0.5 - dw * subjectCenterRatioX;
  const dy = targetH - dh;

  targetCtx.drawImage(surface, sx, sy, sw, sh, dx, dy, dw, dh);
}

/* ─── Main component ───────────────────────────────────────────── */
export function HeroProfileImage() {
  const { person } = portfolioData;
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Default to true so `/profile.png` with interactive brush reveal is displayed initially,
  // while preserving the Graphic Mode toggle to switch to Pixel Art.
  const [isRealPhoto, setIsRealPhoto] = useState(true);
  const [imagesReady, setImagesReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  // Offscreen surfaces and interaction state stored in refs to avoid React re-renders on pointer move
  const frontSurfaceRef = useRef<HTMLCanvasElement | null>(null);
  const revealSurfaceRef = useRef<HTMLCanvasElement | null>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bufCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const stampsRef = useRef<BrushStamp[]>([]);
  const lastPointRef = useRef<Point | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const isCoarsePointerRef = useRef<boolean>(false);
  const isTouchDraggingRef = useRef<boolean>(false);
  const dimensionsRef = useRef<{ w: number; h: number; dpr: number }>({
    w: 0,
    h: 0,
    dpr: 1,
  });

  /* ── Render current frame to the visible canvas ────────────── */
  const renderFrame = useCallback((now: number) => {
    const canvas = canvasRef.current;
    const frontSurface = frontSurfaceRef.current;
    if (!canvas || !frontSurface) {
      rafIdRef.current = null;
      return;
    }

    const { w: W, h: H, dpr } = dimensionsRef.current;
    if (W <= 0 || H <= 0) {
      rafIdRef.current = null;
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      rafIdRef.current = null;
      return;
    }

    // Prune expired brush stamps
    const activeStamps = stampsRef.current.filter(
      (stamp) => now - stamp.t < STAMP_LIFETIME_MS,
    );
    stampsRef.current = activeStamps;

    // 1. Clear and draw full-height front portrait (`profile.png`) with no circular clipping
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, W, H);

    drawEditorialPortrait(ctx, frontSurface, W, H);

    // 2. If active brush stamps exist and reveal image is ready, composite reveal across full canvas
    const revealSurface = revealSurfaceRef.current;
    const maskCanvas = maskCanvasRef.current;
    const bufCanvas = bufCanvasRef.current;

    if (activeStamps.length > 0 && revealSurface && maskCanvas && bufCanvas) {
      const mctx = maskCanvas.getContext("2d");
      const bctx = bufCanvas.getContext("2d");

      if (mctx && bctx) {
        // Draw organic multi-lobe stamps onto mask canvas
        mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        mctx.clearRect(0, 0, W, H);
        mctx.fillStyle = "#000000";

        for (let i = 0; i < activeStamps.length; i++) {
          const stamp = activeStamps[i];
          const age = now - stamp.t;
          const k = Math.max(0, 1 - age / STAMP_LIFETIME_MS);
          const scale = k < 0.75 ? k / 0.75 : 1;

          for (let j = 0; j < stamp.lobes.length; j++) {
            const lobe = stamp.lobes[j];
            const lobeRadius = lobe.r * Math.pow(scale, 0.8);
            if (lobeRadius <= 0.25) continue;
            mctx.beginPath();
            mctx.arc(
              stamp.x + lobe.dx * scale,
              stamp.y + lobe.dy * scale,
              lobeRadius,
              0,
              Math.PI * 2,
            );
            mctx.fill();
          }
        }

        // Completely erase front portrait inside the brush mask (`destination-out`)
        // so the front image never shows through transparent areas of the racing image.
        ctx.globalCompositeOperation = "destination-out";
        ctx.drawImage(maskCanvas, 0, 0, W, H);

        // Composite the racing portrait strictly inside the mask on the offscreen buffer
        bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        bctx.globalCompositeOperation = "source-over";
        bctx.clearRect(0, 0, W, H);
        bctx.drawImage(maskCanvas, 0, 0, W, H);
        bctx.globalCompositeOperation = "source-in";
        drawEditorialPortrait(bctx, revealSurface, W, H);
        bctx.globalCompositeOperation = "source-over";

        // Draw masked racing portrait onto main canvas
        ctx.globalCompositeOperation = "source-over";
        ctx.drawImage(bufCanvas, 0, 0, W, H);
      }
    }

    // Continue animation loop while stamps are still alive and shrinking
    if (stampsRef.current.length > 0) {
      rafIdRef.current = window.requestAnimationFrame(renderFrame);
    } else {
      rafIdRef.current = null;
    }
  }, []);

  const ensureAnimationLoop = useCallback(() => {
    if (rafIdRef.current === null) {
      rafIdRef.current = window.requestAnimationFrame(renderFrame);
    }
  }, [renderFrame]);

  /* ── Resize & DPR synchronization ─────────────────────────── */
  const syncCanvasDimensions = useCallback(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const rect = container.getBoundingClientRect();
    const W = rect.width;
    const H = rect.height;
    if (W <= 0 || H <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    const pixelW = Math.max(1, Math.round(W * dpr));
    const pixelH = Math.max(1, Math.round(H * dpr));

    dimensionsRef.current = { w: W, h: H, dpr };

    if (!maskCanvasRef.current) {
      maskCanvasRef.current = document.createElement("canvas");
    }
    if (!bufCanvasRef.current) {
      bufCanvasRef.current = document.createElement("canvas");
    }

    const surfaces = [canvas, maskCanvasRef.current, bufCanvasRef.current];
    for (const surface of surfaces) {
      if (surface.width !== pixelW || surface.height !== pixelH) {
        surface.width = pixelW;
        surface.height = pixelH;
      }
    }

    lastPointRef.current = null;
    renderFrame(performance.now());
  }, [renderFrame]);

  /* ── Preload both images and prepare offscreen surfaces ────── */
  useEffect(() => {
    let cancelled = false;

    Promise.all([
      loadImageWithFallback(FRONT_IMAGE_SOURCES),
      loadImageWithFallback(REVEAL_IMAGE_SOURCES),
    ])
      .then(([frontImg, revealImg]) => {
        if (cancelled) return;
        frontSurfaceRef.current = preparePortraitSurface(frontImg);
        revealSurfaceRef.current = preparePortraitSurface(revealImg);
        setImagesReady(true);
        syncCanvasDimensions();
      })
      .catch(() => {
        if (!cancelled) {
          setLoadFailed(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [syncCanvasDimensions]);

  /* ── Pointer capability detection & resize observer ────────── */
  useEffect(() => {
    const touchMQ = window.matchMedia("(hover: none), (pointer: coarse)");
    const updatePointerType = () => {
      isCoarsePointerRef.current = touchMQ.matches;
    };
    updatePointerType();

    if (typeof touchMQ.addEventListener === "function") {
      touchMQ.addEventListener("change", updatePointerType);
    }

    const handleWindowResize = () => {
      syncCanvasDimensions();
    };
    window.addEventListener("resize", handleWindowResize, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && containerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        syncCanvasDimensions();
      });
      resizeObserver.observe(containerRef.current);
    }

    syncCanvasDimensions();

    return () => {
      if (typeof touchMQ.removeEventListener === "function") {
        touchMQ.removeEventListener("change", updatePointerType);
      }
      window.removeEventListener("resize", handleWindowResize);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [syncCanvasDimensions]);

  // Re-sync canvas when toggling back to Real Photo mode
  useEffect(() => {
    if (isRealPhoto && imagesReady) {
      const id = window.requestAnimationFrame(() => {
        syncCanvasDimensions();
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [isRealPhoto, imagesReady, syncCanvasDimensions]);

  /* ── Brush Stamp Generation & Stroke Interpolation ─────────── */
  const addStamp = useCallback((x: number, y: number, now: number) => {
    const { w: W, h: H } = dimensionsRef.current;
    const coarse = isCoarsePointerRef.current;
    const refSpan = Math.max(Math.min(W, H), 300);
    const base = refSpan * (coarse ? 0.14 : 0.115);
    const lobeCount = 3 + Math.floor(Math.random() * 3);
    const lobes: BrushLobe[] = [];

    for (let i = 0; i < lobeCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * base * 0.45;
      lobes.push({
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance,
        r: base * (0.45 + Math.random() * 0.55),
      });
    }

    stampsRef.current.push({ x, y, t: now, lobes });
  }, []);

  const recordPointerStroke = useCallback(
    (clientX: number, clientY: number) => {
      if (!imagesReady || !isRealPhoto) return;
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      if (W <= 0 || H <= 0) return;

      const x = clientX - rect.left;
      const y = clientY - rect.top;

      // Allow brush strokes across the entire portrait stage without circular bounds
      if (x < 0 || x > W || y < 0 || y > H) {
        lastPointRef.current = null;
        return;
      }

      const now = performance.now();
      const point: Point = { x, y };
      const prev = lastPointRef.current;

      if (prev) {
        const dx = point.x - prev.x;
        const dy = point.y - prev.y;
        const distance = Math.hypot(dx, dy);
        const step = Math.max(Math.min(W, H), 300) * 0.032;
        const count = Math.min(40, Math.max(1, Math.ceil(distance / step)));

        for (let i = 1; i <= count; i++) {
          const progress = i / count;
          addStamp(prev.x + dx * progress, prev.y + dy * progress, now);
        }
      } else {
        addStamp(point.x, point.y, now);
      }

      lastPointRef.current = point;
      ensureAnimationLoop();
    },
    [addStamp, ensureAnimationLoop, imagesReady, isRealPhoto],
  );

  /* ── Pointer Event Handlers ────────────────────────────────── */
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      // On touch/coarse pointers, only paint while actively touching/dragging
      if (e.pointerType === "touch" && !isTouchDraggingRef.current) {
        return;
      }

      const coalesced =
        typeof e.nativeEvent.getCoalescedEvents === "function"
          ? e.nativeEvent.getCoalescedEvents()
          : null;

      if (coalesced && coalesced.length > 0) {
        for (let i = 0; i < coalesced.length; i++) {
          recordPointerStroke(coalesced[i].clientX, coalesced[i].clientY);
        }
      } else {
        recordPointerStroke(e.clientX, e.clientY);
      }
    },
    [recordPointerStroke],
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === "touch") {
        isTouchDraggingRef.current = true;
      }
      lastPointRef.current = null;
      recordPointerStroke(e.clientX, e.clientY);
    },
    [recordPointerStroke],
  );

  const handlePointerEnd = useCallback(() => {
    isTouchDraggingRef.current = false;
    lastPointRef.current = null;
  }, []);

  return (
    <div className="relative flex w-full flex-col items-center lg:items-end justify-end">
      {/* Full-height editorial portrait stage — no circular frame, border, or rectangular box */}
      <div
        ref={containerRef}
        className="relative w-full max-w-[460px] sm:max-w-[520px] lg:max-w-[640px] h-[460px] sm:h-[560px] md:h-[620px] lg:h-[calc(100svh-5rem)] lg:min-h-[640px] lg:max-h-[880px] select-none touch-pan-y"
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
      >
        {/* Subtle, restrained ambient forest-emerald backlight behind the subject */}
        <div
          className="pointer-events-none absolute inset-x-[12%] top-[14%] bottom-[12%] rounded-full bg-accent/[0.08] blur-[100px]"
          aria-hidden
        />

        {/* Crossfade between Interactive Editorial Portrait Reveal and Pixel Art */}
        <AnimatePresence mode="sync">
          {isRealPhoto ? (
            <motion.div
              key="interactive-editorial-reveal"
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            >
              {/* Full-area interactive canvas brush reveal */}
              <canvas
                ref={canvasRef}
                aria-label={`${person.fullName} — ${person.title} interactive portrait`}
                role="img"
                className={`block h-full w-full transition-opacity duration-500 ${
                  imagesReady ? "opacity-100" : "opacity-0"
                }`}
              />

              {/* Graceful fallback only if canvas image loading fails */}
              {loadFailed && (
                <Image
                  src="/profile.png"
                  alt={`${person.fullName} — ${person.title}`}
                  fill
                  priority
                  sizes="(max-width: 768px) 460px, 640px"
                  className="object-contain object-bottom"
                />
              )}
            </motion.div>
          ) : (
            <motion.div
              key="pixel-art-editorial"
              className="absolute inset-0"
              style={{
                WebkitMaskImage:
                  "radial-gradient(ellipse 80% 88% at 50% 52%, black 55%, transparent 100%)",
                maskImage:
                  "radial-gradient(ellipse 80% 88% at 50% 52%, black 55%, transparent 100%)",
              }}
              initial={{ opacity: 0, filter: "blur(6px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(6px)" }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            >
              <Image
                src="/images/pixel.png"
                alt={`${person.fullName} — pixel art`}
                fill
                priority
                sizes="(max-width: 768px) 460px, 640px"
                className="object-cover object-[50%_24%]"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Seamless bottom fade into the dark forest-green hero background */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background via-background/65 to-transparent"
          aria-hidden
        />

        {/* GRAPHIC MODE Toggle — anchored cleanly near the bottom of the portrait stage */}
        <motion.div
          className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
        >
          <div className="inline-flex items-center gap-3 rounded-full border border-border/60 bg-surface/85 px-4 py-2 backdrop-blur-md shadow-[0_0_24px_rgba(0,0,0,0.45)]">
            <span className="text-[11px] font-medium uppercase tracking-widest text-muted select-none whitespace-nowrap leading-none">
              Graphic Mode
            </span>
            <div style={{ fontSize: "5.5px" }} className="flex items-center">
              <Bb8Toggle checked={isRealPhoto} onChange={setIsRealPhoto} />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
