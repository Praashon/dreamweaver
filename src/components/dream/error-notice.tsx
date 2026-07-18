"use client";

import Link from "next/link";
import {
  ChevronDown,
  Clock,
  CloudOff,
  Hourglass,
  KeyRound,
  LogIn,
  PenLine,
  RefreshCw,
  Settings2,
  ShieldAlert,
  TriangleAlert,
  Wallet,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import type { InterpretErrorCode } from "@/lib/ai/errors";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";
import type { MessageKey, TFunction } from "@/lib/i18n/translate";

type NoticeAction = { label: MessageKey; href: string; icon?: LucideIcon };

type NoticeCopy = {
  icon: LucideIcon;
  /** "soft" is transient or self-healing; "alert" needs the user to act. */
  tone: "soft" | "alert";
  title: string;
  body: string;
  retry?: boolean;
  actions?: NoticeAction[];
};

const SETTINGS = (label: MessageKey): NoticeAction => ({
  label,
  href: "/settings",
  icon: Settings2,
});

function copyFor(
  code: InterpretErrorCode,
  provider: string,
  message: string,
  t: TFunction,
): NoticeCopy {
  const v = { provider };
  switch (code) {
    case "rate_limited":
      return {
        icon: Hourglass,
        tone: "soft",
        title: t("notice.rate_limited.title", v),
        body: t("notice.rate_limited.body", v),
        retry: true,
        actions: [SETTINGS("notice.switchEngine")],
      };
    case "overloaded":
      return {
        icon: CloudOff,
        tone: "soft",
        title: t("notice.overloaded.title", v),
        body: t("notice.overloaded.body", v),
        retry: true,
        actions: [SETTINGS("notice.switchEngine")],
      };
    case "model_unavailable":
      return {
        icon: Settings2,
        tone: "alert",
        title: t("notice.model_unavailable.title", v),
        body: t("notice.model_unavailable.body", v),
        actions: [SETTINGS("notice.chooseModel")],
      };
    case "invalid_key":
      return {
        icon: KeyRound,
        tone: "alert",
        title: t("notice.invalid_key.title", v),
        body: t("notice.invalid_key.body", v),
        actions: [SETTINGS("notice.updateKey")],
      };
    case "access_denied":
      return {
        icon: ShieldAlert,
        tone: "alert",
        title: t("notice.access_denied.title", v),
        body: t("notice.access_denied.body", v),
        actions: [SETTINGS("notice.openSettings")],
      };
    case "quota":
      return {
        icon: Wallet,
        tone: "alert",
        title: t("notice.quota.title", v),
        body: t("notice.quota.body", v),
        actions: [SETTINGS("notice.switchEngine")],
      };
    case "no_key":
      return {
        icon: KeyRound,
        tone: "soft",
        title: t("notice.no_key.title", v),
        body: t("notice.no_key.body", v),
        actions: [SETTINGS("notice.addKey")],
      };
    case "timeout":
      return {
        icon: Clock,
        tone: "soft",
        title: t("notice.timeout.title", v),
        body: t("notice.timeout.body", v),
        retry: true,
        actions: [{ label: "notice.openJournal", href: "/dashboard" }],
      };
    case "incomplete":
      return {
        icon: RefreshCw,
        tone: "soft",
        title: t("notice.incomplete.title", v),
        body: t("notice.incomplete.body", v),
        retry: true,
        actions: [SETTINGS("notice.switchEngine")],
      };
    case "session":
      return {
        icon: LogIn,
        tone: "soft",
        title: t("notice.session.title", v),
        body: t("notice.session.body", v),
        actions: [{ label: "nav.signIn", href: "/sign-in", icon: LogIn }],
      };
    case "invalid_input":
      return {
        icon: PenLine,
        tone: "soft",
        title: t("notice.invalid_input.title", v),
        body: message,
      };
    case "network":
      return {
        icon: WifiOff,
        tone: "soft",
        title: t("notice.network.title", v),
        body: t("notice.network.body", v),
        retry: true,
      };
    default:
      return {
        icon: TriangleAlert,
        tone: "alert",
        title: t("notice.unknown.title", v),
        body: message || t("notice.unknown.body", v),
        retry: true,
      };
  }
}

export function ErrorNotice({
  code,
  message,
  detail,
  providerLabel,
  onRetry,
  className,
}: {
  code: InterpretErrorCode;
  message: string;
  detail?: string;
  providerLabel: string;
  onRetry?: () => void;
  className?: string;
}) {
  const t = useT();
  const copy = copyFor(code, providerLabel, message, t);
  const Icon = copy.icon;
  const alert = copy.tone === "alert";

  return (
    <div
      role="alert"
      className={cn(
        "notice-in relative overflow-hidden rounded-xl border p-5 pl-6",
        alert
          ? "border-destructive/30 bg-destructive/5"
          : "border-primary/30 bg-primary-softer",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-0 left-0 w-1",
          alert ? "bg-destructive" : "bg-primary",
        )}
      />
      <div className="flex gap-4">
        <span
          aria-hidden
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-full",
            alert
              ? "bg-destructive/10 text-destructive"
              : "bg-primary-soft text-primary",
          )}
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-semibold text-foreground">
            {copy.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {copy.body}
          </p>

          {(copy.retry && onRetry) || copy.actions?.length ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {copy.retry && onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className={buttonVariants({ size: "sm" })}
                >
                  <RefreshCw />
                  {t("notice.retry")}
                </button>
              )}
              {copy.actions?.map((action) => {
                const ActionIcon = action.icon;
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className={buttonVariants({
                      size: "sm",
                      variant:
                        copy.retry && onRetry
                          ? "outline"
                          : alert
                            ? "default"
                            : "outline",
                    })}
                  >
                    {ActionIcon && <ActionIcon />}
                    {t(action.label)}
                  </Link>
                );
              })}
            </div>
          ) : null}

          {detail && (
            <details className="group mt-4 text-xs text-muted-foreground">
              <summary className="inline-flex cursor-pointer list-none items-center gap-1 font-medium hover:text-foreground [&::-webkit-details-marker]:hidden">
                {t("notice.details")}
                <ChevronDown className="size-3.5 transition-transform group-open:rotate-180" />
              </summary>
              <pre className="mt-2 whitespace-pre-wrap break-words rounded-lg border border-border bg-background p-3 font-mono text-[11px] leading-relaxed">
                {detail}
              </pre>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}
