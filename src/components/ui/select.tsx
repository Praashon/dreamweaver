"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";

export type SelectOption = { value: string; label: string };

type MenuPosition = {
  left: number;
  width: number;
  maxHeight: number;
  top?: number;
  bottom?: number;
};

const MENU_MAX_HEIGHT = 288;
const MENU_GAP = 6;
const VIEWPORT_MARGIN = 8;
const HEADER_CLEARANCE = 72;

/**
 * Custom dropdown styled to match the flat theme. The list renders in a portal
 * with fixed positioning so it is never clipped by an `overflow-hidden`
 * ancestor or painted over by a neighbouring card's stacking context. It
 * flips upward when there is not enough room below. Keyboard accessible,
 * closes on outside click, Escape, or Tab.
 */
export function Select({
  options,
  value,
  onValueChange,
  id,
  placeholder,
  className,
}: {
  options: SelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  id?: string;
  placeholder?: string;
  className?: string;
}) {
  const t = useT();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [position, setPosition] = useState<MenuPosition | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const shouldScrollIntoViewRef = useRef(false);

  const selected = options.find((o) => o.value === value);

  const computePosition = useCallback((): MenuPosition | null => {
    const button = buttonRef.current;
    if (!button) return null;
    const rect = button.getBoundingClientRect();
    // Close if the trigger has scrolled completely out of the viewport.
    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      return null;
    }
    const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_MARGIN;
    const spaceAbove = rect.top - HEADER_CLEARANCE;
    const openUp = spaceBelow < 200 && spaceAbove > spaceBelow;
    const available =
      (openUp ? Math.max(spaceAbove, rect.top - VIEWPORT_MARGIN) : spaceBelow) -
      MENU_GAP;
    const maxHeight = Math.max(120, Math.min(MENU_MAX_HEIGHT, available));
    return openUp
      ? {
          left: rect.left,
          width: rect.width,
          maxHeight,
          bottom: window.innerHeight - rect.top + MENU_GAP,
        }
      : {
          left: rect.left,
          width: rect.width,
          maxHeight,
          top: rect.bottom + MENU_GAP,
        };
  }, []);

  const updatePosition = useCallback(() => {
    const next = computePosition();
    if (!next) {
      setOpen(false);
      return;
    }
    setPosition(next);
  }, [computePosition]);

  function openMenu() {
    const index = options.findIndex((o) => o.value === value);
    setHighlight(index >= 0 ? index : 0);
    shouldScrollIntoViewRef.current = true;
    const next = computePosition();
    if (!next) return;
    setPosition(next);
    setOpen(true);
  }

  function closeMenu() {
    setOpen(false);
  }

  // Keep the portaled menu attached while the page scrolls or resizes,
  // ignoring scroll events originating from inside the dropdown list itself.
  useEffect(() => {
    if (!open) return;
    const onScroll = (e: Event) => {
      if (listRef.current && listRef.current.contains(e.target as Node)) {
        return;
      }
      updatePosition();
    };
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open, updatePosition]);

  // Close on any press outside the button and the (portaled) list.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        rootRef.current?.contains(target) ||
        listRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const safeHighlight =
    options.length > 0 ? Math.min(highlight, options.length - 1) : -1;

  // Scroll the highlighted option into view on initial open or keyboard
  // navigation (never during mouse hover or page scroll).
  useEffect(() => {
    if (!open || !shouldScrollIntoViewRef.current || !listRef.current) return;
    shouldScrollIntoViewRef.current = false;
    if (safeHighlight < 0) return;
    const el = listRef.current.children[safeHighlight] as
      | HTMLElement
      | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [open, safeHighlight]);

  function choose(v: string) {
    onValueChange(v);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
      }
      return;
    }
    if (e.key === "Tab") {
      setOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      if (options.length === 0) return;
      shouldScrollIntoViewRef.current = true;
      setHighlight((h) => Math.min(h + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      if (options.length === 0) return;
      shouldScrollIntoViewRef.current = true;
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Home" && open) {
      e.preventDefault();
      if (options.length === 0) return;
      shouldScrollIntoViewRef.current = true;
      setHighlight(0);
    } else if (e.key === "End" && open) {
      e.preventDefault();
      if (options.length === 0) return;
      shouldScrollIntoViewRef.current = true;
      setHighlight(options.length - 1);
    } else if ((e.key === "Enter" || e.key === " ") && open) {
      e.preventDefault();
      const opt = safeHighlight >= 0 ? options[safeHighlight] : undefined;
      if (opt) choose(opt.value);
    }
  }

  return (
    <div
      ref={rootRef}
      className={cn("relative", className)}
      onKeyDown={onKeyDown}
    >
      <button
        ref={buttonRef}
        id={id}
        type="button"
        onClick={() => (open ? closeMenu() : openMenu())}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        className="flex h-11 w-full items-center justify-between rounded-lg border border-input bg-background px-3 text-sm shadow-sm transition-colors hover:border-primary focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <span className={cn("truncate", !selected && "text-muted-foreground")}>
          {selected ? selected.label : (placeholder ?? t("select.placeholder"))}
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180 text-primary",
          )}
        />
      </button>

      {open &&
        position &&
        createPortal(
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            style={{
              position: "fixed",
              left: position.left,
              width: position.width,
              top: position.top,
              bottom: position.bottom,
              maxHeight: position.maxHeight,
            }}
            className="z-[100] overflow-auto overscroll-contain rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg"
          >
            {options.map((opt, i) => {
              const isSelected = opt.value === value;
              return (
                <li
                  key={opt.value}
                  id={`${listId}-opt-${i}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setHighlight(i)}
                  onClick={() => choose(opt.value)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-2 text-sm",
                    i === safeHighlight ? "bg-primary-soft text-primary" : "",
                    isSelected && "font-medium",
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check className="size-4 shrink-0 text-primary" />
                  )}
                </li>
              );
            })}
            {options.length === 0 && (
              <li className="px-3 py-2 text-sm text-muted-foreground">
                {t("select.empty")}
              </li>
            )}
          </ul>,
          document.body,
        )}
    </div>
  );
}
