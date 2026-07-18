"use client";

import { useRef } from "react";
import { Moon, Sun } from "lucide-react";
import { gsap } from "gsap";
import { useTheme } from "@/components/layout/theme-provider";
import { useT } from "@/lib/i18n/client";

/**
 * Both icons are always rendered; CSS (`dark:` variants) decides which one is
 * visible, so there is no hydration-sensitive mounted state. GSAP adds the
 * sparkle on click.
 */
export function ThemeToggle() {
  const t = useT();
  const { theme, toggle } = useTheme();
  const iconRef = useRef<HTMLSpanElement>(null);

  function onClick() {
    toggle();
    if (
      iconRef.current &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      gsap.fromTo(
        iconRef.current,
        { rotate: -120, scale: 0.5, opacity: 0.3 },
        { rotate: 0, scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2)" }
      );
    }
  }

  return (
    <button
      onClick={onClick}
      className="grid size-10 place-items-center rounded-lg transition-colors hover:bg-muted"
      aria-label={theme === "dark" ? t("theme.toLight") : t("theme.toDark")}
    >
      <span ref={iconRef} className="grid place-items-center">
        <Sun className="hidden size-5 dark:block" />
        <Moon className="block size-5 dark:hidden" />
      </span>
    </button>
  );
}
