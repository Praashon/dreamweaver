"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookOpen, LogOut, Menu, Settings, X } from "lucide-react";
import { gsap } from "gsap";
import { BrandMark } from "@/components/layout/brand-mark";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { useT } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/translate";
import { authClient, useSession } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

const NAV_LINKS: { href: string; label: MessageKey }[] = [
  { href: "/", label: "nav.home" },
  { href: "/dream", label: "nav.interpret" },
  { href: "/dashboard", label: "nav.journal" },
  { href: "/settings", label: "nav.settings" },
];

export function SiteHeader() {
  const t = useT();
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const user = session?.user ?? null;

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      setScrolled(window.scrollY > 8);
      if (progressRef.current) {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        const ratio = max > 40 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  // GSAP drop-in for the mobile menu
  useEffect(() => {
    const el = mobileRef.current;
    if (!el || !mobileOpen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      el,
      { opacity: 0, y: -10, scale: 0.985 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.28,
        ease: "power3.out",
        overwrite: true,
      },
    );
  }, [mobileOpen]);

  // GSAP entrance for the account popover
  useEffect(() => {
    const el = accountMenuRef.current;
    if (!el || !accountOpen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      el,
      { opacity: 0, y: -6, scale: 0.97 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.22,
        ease: "power2.out",
        overwrite: true,
      },
    );
  }, [accountOpen]);

  // Close menus on Escape or outside click
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAccountOpen(false);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (accountRef.current && !accountRef.current.contains(target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  async function signOut() {
    setAccountOpen(false);
    setMobileOpen(false);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  const initial =
    user?.name?.trim()?.[0]?.toUpperCase() ??
    user?.email?.[0]?.toUpperCase() ??
    "D";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur-md transition-shadow duration-300",
        scrolled && "shadow-[0_6px_24px_-16px_var(--shadow-soft)]",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <BrandMark />
          <span className="font-display text-xl font-medium tracking-tight">
            Dreamweaver
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative rounded-lg px-4 py-2 text-sm transition-colors hover:text-primary",
                  active ? "font-medium text-primary" : "text-muted-foreground",
                )}
              >
                {t(link.label)}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-4 bottom-0.5 h-[1.5px] rounded-full bg-primary"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <LanguageToggle />
          <ThemeToggle />

          {isPending ? (
            <div className="h-10 w-24 animate-pulse rounded-lg bg-muted" />
          ) : user ? (
            <div ref={accountRef} className="relative">
              <button
                type="button"
                className="grid size-10 cursor-pointer place-items-center rounded-lg bg-primary-soft text-sm font-semibold text-primary transition-colors hover:bg-primary/15"
                onClick={() => setAccountOpen((v) => !v)}
                aria-label={t("nav.accountMenu")}
                aria-expanded={accountOpen}
              >
                {initial}
              </button>
              {accountOpen && (
                <div
                  ref={accountMenuRef}
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-popover p-2 shadow-lg"
                >
                  <div className="truncate border-b border-border px-3 py-2 text-xs text-muted-foreground">
                    {user.email}
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setAccountOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted"
                  >
                    <BookOpen className="size-4" /> {t("nav.journal")}
                  </Link>
                  <Link
                    href="/settings"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted"
                  >
                    <Settings className="size-4" /> {t("nav.settings")}
                  </Link>
                  <button
                    type="button"
                    onClick={signOut}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-destructive transition-colors hover:bg-muted"
                  >
                    <LogOut className="size-4" /> {t("nav.signOut")}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/sign-in"
              className={cn(
                buttonVariants({ size: "sm" }),
                "hidden sm:inline-flex",
              )}
            >
              {t("nav.signIn")}
            </Link>
          )}

          <button
            type="button"
            className="grid size-10 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-muted md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={t("nav.toggleMenu")}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Whisper-thin reading scroll progress hairline */}
      <div
        ref={progressRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-primary/70 transition-opacity duration-200"
        style={{ transform: "scaleX(0)" }}
      />

      {/* Mobile nav */}
      {mobileOpen && (
        <div
          ref={mobileRef}
          className="absolute inset-x-4 top-[4.5rem] rounded-xl border border-border bg-popover p-2 shadow-lg md:hidden"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "block rounded-lg px-4 py-3 text-sm transition-colors hover:bg-muted",
                pathname === link.href ? "font-medium text-primary" : "",
              )}
            >
              {t(link.label)}
            </Link>
          ))}
          {!user && !isPending && (
            <Link
              href="/sign-in"
              onClick={() => setMobileOpen(false)}
              className={cn(buttonVariants(), "mt-2 w-full")}
            >
              {t("nav.signIn")}
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
