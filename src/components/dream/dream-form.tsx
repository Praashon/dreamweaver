"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Compass,
  Droplets,
  Loader2,
  Moon,
  PenLine,
  SendHorizonal,
  Sparkles,
} from "lucide-react";
import { gsap } from "gsap";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import type { InterpretResult } from "@/lib/ai/interpret";
import type { InterpretErrorCode } from "@/lib/ai/errors";
import { ErrorNotice } from "@/components/dream/error-notice";
import { withDeadline } from "@/lib/ai/deadline";
import { LensChooser } from "@/components/dream/lens-chooser";
import type { DreamLens } from "@/lib/types";
import { cn, truncate } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/translate";

const EXAMPLES: { key: MessageKey; icon: typeof Droplets }[] = [
  { key: "form.example.1", icon: Droplets },
  { key: "form.example.2", icon: Moon },
  { key: "form.example.3", icon: Compass },
  { key: "form.example.4", icon: Sparkles },
];

const MAX_CHARS = 4000;

type ReadingFailure = {
  code: InterpretErrorCode;
  message: string;
  detail?: string;
};

class ReadingError extends Error {
  constructor(
    message: string,
    readonly code: InterpretErrorCode,
    readonly detail?: string,
  ) {
    super(message);
    this.name = "ReadingError";
  }
}

export function DreamForm({ providerLabel }: { providerLabel: string }) {
  const t = useT();
  const router = useRouter();
  const [description, setDescription] = useState("");
  const [title, setTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [chooserOpen, setChooserOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [failure, setFailure] = useState<ReadingFailure | null>(null);
  const lensRef = useRef<DreamLens>("general");
  const noticeRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const spinnerRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => requestRef.current?.abort(), []);

  useEffect(() => {
    if (!submitting) return;
    const id = setInterval(() => setElapsed((seconds) => seconds + 1), 1000);
    return () => clearInterval(id);
  }, [submitting]);

  useEffect(() => {
    if (failure)
      noticeRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [failure]);

  // gentle pulse while waiting
  useEffect(() => {
    const el = spinnerRef.current;
    if (!el) return;
    if (submitting) {
      gsap.to(el, {
        scale: 1.1,
        duration: 0.9,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }
    return () => {
      gsap.killTweensOf(el);
    };
  }, [submitting]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (requestRef.current) return;
    if (description.trim().length < 20) {
      toast.error(t("form.tooShort"));
      return;
    }
    // Ask which lens before calling the AI.
    setChooserOpen(true);
  }

  async function runInterpretation(lens: DreamLens) {
    if (requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    lensRef.current = lens;
    setChooserOpen(false);
    setSubmitting(true);
    setElapsed(0);
    setFailure(null);
    try {
      const result = await withDeadline(
        async (signal) => {
          const response = await fetch("/api/dreams/interpret", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal,
            body: JSON.stringify({
              description: description.trim(),
              title: title.trim() || undefined,
              lens,
            }),
          });
          const body = (await response
            .json()
            .catch(() => null)) as InterpretResult | null;
          if (!body)
            throw new ReadingError(
              t("form.badResponse"),
              "unknown",
            );
          if (!response.ok || !body.ok)
            throw new ReadingError(
              !body.ok ? body.error : t("form.incomplete"),
              (!body.ok && body.code) || "unknown",
              !body.ok ? body.detail : undefined,
            );
          return body;
        },
        85_000,
        controller.signal,
      );
      if (result.failoverNotice)
        toast.warning(result.failoverNotice, { duration: 9000 });
      toast.success(t("form.ready"));
      router.push(`/dream/${result.dreamId}`);
      router.refresh();
    } catch (err) {
      if (controller.signal.aborted) return;
      setFailure(
        err instanceof ReadingError
          ? { code: err.code, message: err.message, detail: err.detail }
          : err instanceof Error && err.name === "TimeoutError"
            ? {
                code: "timeout",
                message: t("form.timeout"),
              }
            : err instanceof TypeError
              ? {
                  code: "network",
                  message: t("form.network"),
                }
              : {
                  code: "unknown",
                  message: t("form.generic"),
                },
      );
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { x: -6 },
          { x: 0, duration: 0.5, ease: "elastic.out(1, 0.3)" },
        );
      }
    } finally {
      requestRef.current = null;
      setSubmitting(false);
    }
  }

  return (
    <div ref={cardRef}>
      <Card>
        <CardContent className="p-6 sm:p-8">
          <form onSubmit={onSubmit} className="grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="dream-title">
                {t("form.nameIt")}{" "}
                <span className="text-muted-foreground">
                  {t("form.optional")}
                </span>
              </Label>
              <Input
                id="dream-title"
                placeholder={t("form.titlePlaceholder")}
                maxLength={120}
                value={title}
                disabled={submitting}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="dream-description">{t("form.yourDream")}</Label>
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    description.length > MAX_CHARS - 200
                      ? "text-destructive"
                      : "text-muted-foreground",
                  )}
                >
                  {description.length}/{MAX_CHARS}
                </span>
              </div>
              <Textarea
                id="dream-description"
                placeholder={t("form.placeholder")}
                value={description}
                disabled={submitting}
                maxLength={MAX_CHARS}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-44 text-[15px]"
                required
              />
              {/* Delicate threshold hairline toward the 20-character minimum */}
              <div
                aria-hidden="true"
                className="h-[2px] w-full overflow-hidden rounded-full bg-muted"
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    description.trim().length >= 20
                      ? "bg-primary"
                      : "bg-muted-foreground/45",
                  )}
                  style={{
                    width: `${Math.min(100, (description.trim().length / 20) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {EXAMPLES.map(({ key: exampleKey, icon: Icon }) => (
                <button
                  key={exampleKey}
                  type="button"
                  onClick={() => setDescription(t(exampleKey))}
                  disabled={submitting}
                  className="group flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-muted/35 px-3 py-2.5 text-left text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:bg-primary-softer hover:text-foreground disabled:opacity-50"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary transition-transform duration-200 group-hover:scale-105">
                    <Icon className="size-3.5" />
                  </span>
                  <span className="truncate">
                    {truncate(t(exampleKey), 44)}...
                  </span>
                </button>
              ))}
            </div>

            <LensChooser
              open={chooserOpen}
              onChoose={(lens) => void runInterpretation(lens)}
              onCancel={() => setChooserOpen(false)}
              providerLabel={providerLabel}
            />

            {submitting && (
              <div
                role="status"
                className="flex flex-col items-center gap-3 rounded-xl border border-border bg-muted/40 px-5 py-6 text-center"
              >
                <div className="relative grid size-14 place-items-center">
                  <span
                    aria-hidden="true"
                    className="animate-orbit-fast absolute inset-0 rounded-full border border-dashed border-primary/50"
                  />
                  <span
                    aria-hidden="true"
                    className="animate-orbit-reverse absolute inset-2 rounded-full border border-primary/30"
                  />
                  <span
                    aria-hidden="true"
                    className="animate-breathe-soft size-2.5 rotate-45 bg-primary"
                  />
                </div>
                <p className="sr-only">{t("form.preparingStatus")}</p>
                {/* Hidden so the ticking seconds are not announced */}
                <p
                  aria-hidden="true"
                  className="font-display text-lg font-medium tabular-nums"
                >
                  {t("form.preparing", { s: elapsed })}
                </p>
                {elapsed >= 20 && (
                  <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
                    {providerLabel === "OpenRouter"
                      ? t("form.slowOpenRouter")
                      : t("form.slowOther")}
                  </p>
                )}
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={submitting || description.trim().length < 20}
              className="mt-1 w-full sm:w-auto sm:justify-self-end"
            >
              {submitting ? (
                <>
                  <span ref={spinnerRef} className="grid place-items-center">
                    <Loader2 className="size-4 animate-spin" />
                  </span>
                  {t("form.preparing", { s: elapsed })}
                </>
              ) : (
                <>
                  <PenLine className="size-4" />
                  {t("form.submit")}
                  <SendHorizonal className="size-4" />
                </>
              )}
            </Button>
            {failure && (
              <div ref={noticeRef}>
                <ErrorNotice
                  code={failure.code}
                  message={failure.message}
                  detail={failure.detail}
                  providerLabel={providerLabel}
                  onRetry={() => void runInterpretation(lensRef.current)}
                />
              </div>
            )}
            <p className="text-center text-xs text-muted-foreground sm:text-right">
              {t("form.readingBy", { provider: providerLabel })}
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
