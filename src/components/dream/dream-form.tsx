"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, PenLine, SendHorizonal } from "lucide-react";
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

const EXAMPLES: MessageKey[] = [
  "form.example.1",
  "form.example.2",
  "form.example.3",
  "form.example.4",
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
                    "text-xs",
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
            </div>

            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((exampleKey) => (
                <button
                  key={exampleKey}
                  type="button"
                  onClick={() => setDescription(t(exampleKey))}
                  disabled={submitting}
                  className="rounded-full border border-border px-3.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
                >
                  {truncate(t(exampleKey), 42)}...
                </button>
              ))}
            </div>

            <LensChooser
              open={chooserOpen}
              onChoose={(lens) => void runInterpretation(lens)}
              onCancel={() => setChooserOpen(false)}
              providerLabel={providerLabel}
            />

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
            {submitting && elapsed >= 20 && (
              <p role="status" className="text-sm text-muted-foreground">
                {providerLabel === "OpenRouter"
                  ? t("form.slowOpenRouter")
                  : t("form.slowOther")}
              </p>
            )}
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
