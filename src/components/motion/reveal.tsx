"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { cn } from "@/lib/utils";

/**
 * Wraps children and settles them into place with a calm lift and soft
 * unblur as they enter the viewport (GSAP + IntersectionObserver).
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 20,
  once = true,
}: {
  children: ReactNode;
  className?: string;
  /** seconds */
  delay?: number;
  y?: number;
  once?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(el, { opacity: 1, y: 0, filter: "blur(0px)" });
      return;
    }

    gsap.set(el, { opacity: 0, y, filter: "blur(4px)" });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            gsap.to(el, {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              duration: 0.85,
              delay,
              ease: "power3.out",
              overwrite: true,
              clearProps: "transform,opacity,filter",
            });
            if (once) observer.unobserve(el);
          } else if (!once) {
            gsap.to(el, {
              opacity: 0,
              y,
              filter: "blur(4px)",
              duration: 0.35,
              overwrite: true,
            });
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [delay, once, y]);

  return (
    <div ref={ref} className={cn("will-change-transform", className)}>
      {children}
    </div>
  );
}
