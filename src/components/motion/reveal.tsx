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

    const rect = el.getBoundingClientRect();
    const alreadyVisible = rect.top < window.innerHeight * 0.95;
    if (alreadyVisible) {
      gsap.set(el, { opacity: 1, y: 0, filter: "blur(0px)" });
      return;
    }

    gsap.set(el, { opacity: 0.98, y });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            gsap.to(el, {
              opacity: 1,
              y: 0,
              duration: 0.7,
              delay,
              ease: "power3.out",
              overwrite: true,
              clearProps: "transform,opacity",
            });
            if (once) observer.unobserve(el);
          } else if (!once) {
            gsap.to(el, {
              opacity: 0.98,
              y,
              duration: 0.35,
              overwrite: true,
            });
          }
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -16px 0px" },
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
