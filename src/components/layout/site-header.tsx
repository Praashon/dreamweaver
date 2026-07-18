"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { gsap } from "gsap";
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
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const mobileRef = useRef<HTMLDivElement>(null);
  const user = session?.user ?? null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // GSAP drop-in for the mobile menu
  useEffect(() => {
    const el = mobileRef.current;
    if (!el) return;
    if (open) {
      gsap.fromTo(
        el,
        { opacity: 0, y: -12 },
        { opacity: 1, y: 0, duration: 0.25, ease: "power2.out", overwrite: true }
      );
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  async function signOut() {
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
        "fixed inset-x-0 top-0 z-50 border-b border-border bg-background/95 backdrop-blur transition-shadow",
        scrolled && "shadow-sm"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
            <BookOpen className="size-5" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            Dreamweaver
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-4 py-2 text-sm transition-colors hover:text-primary",
                pathname === link.href
                  ? "font-medium text-primary"
                  : "text-muted-foreground"
              )}
            >
              {t(link.label)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />

          {isPending ? (
            <div className="h-10 w-24 animate-pulse rounded-lg bg-muted" />
          ) : user ? (
            <div className="relative">
              <button
                className="grid size-10 place-items-center rounded-lg bg-primary-soft text-sm font-semibold text-primary"
                onClick={() => setOpen((v) => !v)}
                aria-label={t("nav.accountMenu")}
              >
                {initial}
              </button>
              {open && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-border bg-popover p-2 shadow-lg">
                  <div className="truncate px-3 py-2 text-xs text-muted-foreground">
                    {user.email}
                  </div>
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"
                  >
                    <BookOpen className="size-4" /> {t("nav.journal")}
                  </Link>
                  <Link
                    href="/settings"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"
                  >
                    <Settings className="size-4" /> {t("nav.settings")}
                  </Link>
                  <button
                    onClick={signOut}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-destructive hover:bg-muted"
                  >
                    <LogOut className="size-4" /> {t("nav.signOut")}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/sign-in"
              className={cn(buttonVariants({ size: "sm" }), "hidden sm:inline-flex")}
            >
              {t("nav.signIn")}
            </Link>
          )}

          <button
            className="grid size-10 place-items-center rounded-lg hover:bg-muted md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={t("nav.toggleMenu")}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {open && (
        <div
          ref={mobileRef}
          className="absolute inset-x-4 top-[4.5rem] rounded-xl border border-border bg-popover p-2 shadow-lg md:hidden"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={cn(
                "block rounded-lg px-4 py-3 text-sm hover:bg-muted",
                pathname === link.href ? "font-medium text-primary" : ""
              )}
            >
              {t(link.label)}
            </Link>
          ))}
          {!user && !isPending && (
            <Link href="/sign-in" className={cn(buttonVariants(), "mt-2 w-full")}>
              {t("nav.signIn")}
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
