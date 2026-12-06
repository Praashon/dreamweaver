"use client";

import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  speed: number;
  phase: number;
  driftX: number;
  driftY: number;
  warm: boolean;
};

const STAR_COUNT = 42;

/**
 * Quiet nocturnal sanctuary atmosphere:
 * 1. Cotton-paper / matte-stone film grain.
 * 2. Architectural celestial astrolabe rings in the upper sky.
 * 3. Subtle drifting starlight motes on canvas (pauses off-tab, respects
 *    prefers-reduced-motion with a single static render).
 */
export function CelestialBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();

    // Deterministic seeded distribution for calm, balanced star placement.
    let seed = 1089;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const stars: Star[] = Array.from({ length: STAR_COUNT }, (_, i) => ({
      x: rand() * width,
      y: rand() * height,
      radius: 0.65 + rand() * 1.15,
      baseAlpha: 0.14 + rand() * 0.28,
      speed: 0.4 + rand() * 0.9,
      phase: rand() * Math.PI * 2,
      driftX: (rand() - 0.5) * 0.04,
      driftY: -0.02 - rand() * 0.05,
      warm: i % 5 === 0,
    }));

    function drawFrame(timeMs: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.classList.contains("dark");
      const t = timeMs * 0.001;

      for (const s of stars) {
        if (!reducedMotion) {
          s.x += s.driftX;
          s.y += s.driftY;
          if (s.y < -8) s.y = height + 8;
          if (s.x < -8) s.x = width + 8;
          if (s.x > width + 8) s.x = -8;
        }

        const twinkle = reducedMotion
          ? 0.85
          : 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
        const alpha = s.baseAlpha * twinkle * (isDark ? 1 : 0.52);

        ctx.fillStyle = s.warm
          ? isDark
            ? `rgba(249, 115, 22, ${alpha})`
            : `rgba(234, 88, 12, ${alpha})`
          : isDark
            ? `rgba(250, 250, 249, ${alpha})`
            : `rgba(120, 113, 108, ${alpha})`;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawFrame(0);

    if (!reducedMotion) {
      const tick = (now: number) => {
        if (!document.hidden) {
          drawFrame(now);
        }
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    const onResize = () => {
      resize();
      if (reducedMotion) drawFrame(0);
    };
    window.addEventListener("resize", onResize, { passive: true });

    // Re-tint immediately when theme toggles while reduced-motion is active.
    const observer = new MutationObserver(() => {
      if (reducedMotion) drawFrame(0);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle cotton-paper / obsidian-stone texture */}
      <div className="paper-grain absolute inset-0 opacity-[0.028] dark:opacity-[0.04]" />

      {/* Nocturnal starlight canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Architectural celestial astrolabe anchored in the upper-right sky */}
      <svg
        viewBox="0 0 640 640"
        fill="none"
        className="absolute -right-44 -top-36 size-[36rem] text-foreground/[0.065] dark:text-foreground/[0.075] sm:-right-32 sm:-top-28 sm:size-[44rem]"
      >
        <g className="origin-center animate-spin-slow">
          <circle
            cx="320"
            cy="320"
            r="290"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeDasharray="3 9"
          />
          <circle
            cx="320"
            cy="320"
            r="240"
            stroke="currentColor"
            strokeWidth="0.75"
          />
          <line
            x1="320"
            y1="16"
            x2="320"
            y2="46"
            stroke="currentColor"
            strokeWidth="0.75"
          />
          <line
            x1="320"
            y1="594"
            x2="320"
            y2="624"
            stroke="currentColor"
            strokeWidth="0.75"
          />
          <line
            x1="16"
            y1="320"
            x2="46"
            y2="320"
            stroke="currentColor"
            strokeWidth="0.75"
          />
          <line
            x1="594"
            y1="320"
            x2="624"
            y2="320"
            stroke="currentColor"
            strokeWidth="0.75"
          />
          <circle
            cx="320"
            cy="80"
            r="3.5"
            className="fill-primary/45"
          />
        </g>

        <g className="origin-center animate-spin-slower-reverse">
          <circle
            cx="320"
            cy="320"
            r="186"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeDasharray="1 7"
          />
          <circle
            cx="320"
            cy="320"
            r="132"
            stroke="currentColor"
            strokeWidth="0.75"
          />
          <path
            d="M352 254a68 68 0 1 0 34 114 54 54 0 1 1-34-114Z"
            stroke="currentColor"
            strokeWidth="0.75"
          />
        </g>
      </svg>
    </div>
  );
}
